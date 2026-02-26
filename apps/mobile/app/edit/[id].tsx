import { useState } from 'react';
import {
  ScrollView, View, Text, TextInput, TouchableOpacity,
  Switch, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSubscriptions } from '../../src/store/useSubscriptions';
import {
  BillingCycle, Category, BILLING_CYCLES, CATEGORIES,
  getServiceInitials, getNextBillingDate,
} from '../../src/types';
import DatePickerField from '../../src/components/DatePickerField';

const PRIMARY = '#6366F1';

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subscriptions, updateSubscription, deleteSubscription } = useSubscriptions();
  const sub = subscriptions.find((s) => s.id === id);

  if (!sub) {
    router.back();
    return null;
  }

  type ReminderUnit = 'days' | 'weeks' | 'months' | 'same_day' | 'never';
  function deriveReminder(days: number | undefined): { num: number; unit: ReminderUnit } {
    if (days === undefined) return { num: 3, unit: 'never' };
    if (days === 0) return { num: 0, unit: 'same_day' };
    if (days >= 30 && days % 30 === 0) return { num: days / 30, unit: 'months' };
    if (days >= 7  && days % 7  === 0) return { num: days / 7,  unit: 'weeks'  };
    return { num: days, unit: 'days' };
  }
  const initReminder = deriveReminder(sub.reminderDays);

  const [form, setForm] = useState({
    name:            sub.name,
    amount:          String(sub.amount),
    currency:        sub.currency,
    billingCycle:    sub.billingCycle as BillingCycle,
    firstBillingDate: sub.firstBillingDate ?? '',
    category:         sub.category as Category,
    color:           sub.color,
    website:         sub.website ?? '',
    notes:           sub.notes ?? '',
    isActive:        sub.isActive,
    isTrial:         sub.isTrial,
    trialEndDate:    sub.trialEndDate ?? '',
    reminderDays:    sub.reminderDays ?? 3,
  });
  const [reminderNum, setReminderNum] = useState(initReminder.num);
  const [reminderUnit, setReminderUnit] = useState(initReminder.unit);

  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateReminder(num: number, unit: typeof reminderUnit) {
    if (unit === 'never')    { set('reminderDays', undefined); return; }
    if (unit === 'same_day') { set('reminderDays', 0); return; }
    const mult = unit === 'days' ? 1 : unit === 'weeks' ? 7 : 30;
    set('reminderDays', num * mult);
  }

  function handleSave() {
    const amount = parseFloat(form.amount);
    if (!form.name.trim() || !amount) { Alert.alert('Name and amount required'); return; }

    const base = form.firstBillingDate || new Date().toISOString().split('T')[0];
    const nextBillingDate = getNextBillingDate(base, form.billingCycle);

    updateSubscription(id, {
      name:            form.name.trim(),
      amount,
      currency:        form.currency,
      billingCycle:    form.billingCycle,
      nextBillingDate,
      firstBillingDate: form.firstBillingDate || undefined,
      category:         form.category,
      color:           form.color,
      website:         form.website || undefined,
      notes:           form.notes || undefined,
      isActive:        form.isActive,
      isTrial:         form.isTrial,
      trialEndDate:    form.isTrial && form.trialEndDate ? form.trialEndDate : undefined,
      reminderDays:    form.reminderDays,
    });
    router.back();
  }

  function handleDelete() {
    Alert.alert('Delete subscription', `Remove ${sub.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteSubscription(id); router.back(); } },
    ]);
  }

  const initials = getServiceInitials(form.name || '?');

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Name */}
        <View style={styles.section}>
          <Text style={styles.label}>Service name</Text>
          <View style={styles.nameRow}>
            <View style={[styles.avatar, { backgroundColor: form.color }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={form.name}
              onChangeText={(v) => set('name', v)}
            />
          </View>
        </View>

        {/* Amount */}
        <View style={styles.section}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={form.amount}
            onChangeText={(v) => set('amount', v)}
          />
        </View>

        {/* Billing cycle */}
        <View style={styles.section}>
          <Text style={styles.label}>Billing cycle</Text>
          <View style={styles.chipRow}>
            {(Object.keys(BILLING_CYCLES) as BillingCycle[]).map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, form.billingCycle === c && styles.chipActive]}
                onPress={() => set('billingCycle', c)}
              >
                <Text style={[styles.chipText, form.billingCycle === c && styles.chipTextActive]}>
                  {BILLING_CYCLES[c].label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* First billing date (optional) */}
        <View style={styles.section}>
          <DatePickerField
            label="First billing date"
            value={form.firstBillingDate}
            onChange={(v) => set('firstBillingDate', v)}
            optional
          />
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chipRow}>
            {(Object.entries(CATEGORIES) as [Category, typeof CATEGORIES[Category]][]).map(([key, meta]) => (
              <TouchableOpacity
                key={key}
                style={[styles.chip, form.category === key && { backgroundColor: meta.color, borderColor: meta.color }]}
                onPress={() => set('category', key)}
              >
                <Text style={[styles.chipText, form.category === key && { color: '#fff' }]}>
                  {meta.emoji} {meta.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Active toggle */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Active subscription</Text>
          <Switch
            value={form.isActive}
            onValueChange={(v) => set('isActive', v)}
            trackColor={{ false: '#E5E7EB', true: PRIMARY }}
            thumbColor="#fff"
          />
        </View>

        {/* Trial toggle */}
        <View style={[styles.toggleRow, styles.trialRow]}>
          <View>
            <Text style={styles.trialTitle}>Free trial</Text>
            <Text style={styles.trialDesc}>Get notified before you're charged</Text>
          </View>
          <Switch
            value={form.isTrial}
            onValueChange={(v) => set('isTrial', v)}
            trackColor={{ false: '#E5E7EB', true: '#FCD34D' }}
            thumbColor="#fff"
          />
        </View>

        {form.isTrial && (
          <View style={styles.section}>
            <DatePickerField
              label="Trial ends on"
              value={form.trialEndDate}
              onChange={(v) => set('trialEndDate', v)}
            />
          </View>
        )}

        {/* Remind me */}
        <View style={styles.section}>
          <Text style={styles.label}>Remind me before billing</Text>
          {reminderUnit !== 'same_day' && reminderUnit !== 'never' && (
            <TextInput
              style={[styles.input, { width: 70, textAlign: 'center', marginBottom: 10 }]}
              keyboardType="number-pad"
              value={String(reminderNum)}
              onChangeText={(v) => {
                const n = Math.max(1, parseInt(v) || 1);
                setReminderNum(n);
                updateReminder(n, reminderUnit);
              }}
            />
          )}
          <View style={styles.chipRow}>
            {([
              { key: 'never',    label: 'Never'    },
              { key: 'same_day', label: 'Same day' },
              { key: 'days',     label: 'Days'     },
              { key: 'weeks',    label: 'Weeks'    },
              { key: 'months',   label: 'Months'   },
            ] as { key: typeof reminderUnit; label: string }[]).map(({ key, label }) => (
              <TouchableOpacity
                key={key}
                style={[styles.chip, reminderUnit === key && styles.chipActive]}
                onPress={() => { setReminderUnit(key); updateReminder(reminderNum, key); }}
              >
                <Text style={[styles.chipText, reminderUnit === key && styles.chipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            multiline
            numberOfLines={3}
            value={form.notes}
            onChangeText={(v) => set('notes', v)}
          />
        </View>

        {/* Delete */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete subscription</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: '#fff' },
  scroll:  { flex: 1, paddingHorizontal: 20 },
  section: { marginTop: 20 },
  label:   { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  input:   { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
  textarea:{ height: 80, textAlignVertical: 'top' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar:  { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  row:     { flexDirection: 'row', alignItems: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:    { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: 'transparent' },
  chipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText:   { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, backgroundColor: '#F9FAFB', borderRadius: 14, padding: 16 },
  toggleLabel: { fontSize: 14, fontWeight: '500', color: '#374151' },
  trialRow: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' },
  trialTitle: { fontSize: 14, fontWeight: '600', color: '#92400E' },
  trialDesc:  { fontSize: 12, color: '#B45309', marginTop: 2 },
  deleteBtn:  { marginTop: 24, alignItems: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: '#FEF2F2' },
  deleteBtnText: { fontSize: 15, fontWeight: '600', color: '#DC2626' },
  footer:     { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#fff' },
  cancelBtn:  { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: '#6B7280' },
  saveBtn:    { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: PRIMARY, alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
