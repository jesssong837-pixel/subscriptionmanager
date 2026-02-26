import { useState } from 'react';
import {
  ScrollView, View, Text, TextInput, TouchableOpacity,
  Switch, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptions } from '../src/store/useSubscriptions';
import {
  BillingCycle, Category, BILLING_CYCLES, CATEGORIES,
  CURRENCIES, POPULAR_SERVICES, getServiceInitials, getNextBillingDate,
} from '../src/types';
import DatePickerField from '../src/components/DatePickerField';

const PRIMARY = '#6366F1';

type FormData = {
  name: string;
  amount: string;
  currency: string;
  billingCycle: BillingCycle;
  firstBillingDate: string;
  category: Category;
  color: string;
  website: string;
  notes: string;
  isActive: boolean;
  isTrial: boolean;
  trialEndDate: string;
  reminderDays: number;
};

export default function AddScreen() {
  const router = useRouter();
  const { addSubscription, settings } = useSubscriptions();

  const [form, setForm] = useState<FormData>({
    name: '',
    amount: '',
    currency: settings.defaultCurrency,
    billingCycle: 'monthly',
    firstBillingDate: '',
    category: 'other',
    color: '#6366F1',
    website: '',
    notes: '',
    isActive: true,
    isTrial: false,
    trialEndDate: '',
    reminderDays: undefined,
  });
  const [reminderNum, setReminderNum] = useState(3);
  const [reminderUnit, setReminderUnit] = useState<'days' | 'weeks' | 'months' | 'same_day' | 'never'>('never');

  const [showSuggestions, setShowSuggestions] = useState(false);

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const suggestions = form.name.length >= 2
    ? POPULAR_SERVICES.filter((s) => s.name.toLowerCase().includes(form.name.toLowerCase())).slice(0, 5)
    : [];

  function applySuggestion(svc: typeof POPULAR_SERVICES[0]) {
    setForm((f) => ({ ...f, name: svc.name, color: svc.color, category: svc.category }));
    setShowSuggestions(false);
  }

  function updateReminder(num: number, unit: typeof reminderUnit) {
    if (unit === 'never')    { set('reminderDays', undefined); return; }
    if (unit === 'same_day') { set('reminderDays', 0); return; }
    const mult = unit === 'days' ? 1 : unit === 'weeks' ? 7 : 30;
    set('reminderDays', num * mult);
  }

  function handleSubmit() {
    if (!form.name.trim()) { Alert.alert('Name required'); return; }
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) { Alert.alert('Valid amount required'); return; }

    const base = form.firstBillingDate || new Date().toISOString().split('T')[0];
    const nextBillingDate = getNextBillingDate(base, form.billingCycle);

    addSubscription({
      name: form.name.trim(),
      amount,
      currency: form.currency,
      billingCycle: form.billingCycle,
      nextBillingDate,
      category: form.category,
      color: form.color,
      website: form.website.trim() || undefined,
      notes: form.notes.trim() || undefined,
      firstBillingDate: form.firstBillingDate.trim() || undefined,
      isActive: form.isActive,
      isTrial: form.isTrial,
      trialEndDate: form.isTrial && form.trialEndDate ? form.trialEndDate : undefined,
      reminderDays: form.reminderDays,
    });

    router.back();
  }

  const initials = getServiceInitials(form.name || '?');

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Service name */}
        <View style={styles.section}>
          <Text style={styles.label}>Service name *</Text>
          <View style={styles.nameRow}>
            <View style={[styles.avatar, { backgroundColor: form.color }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <TextInput
              style={[styles.input, styles.nameInput]}
              placeholder="Netflix, Spotify…"
              placeholderTextColor="#9CA3AF"
              value={form.name}
              onChangeText={(v) => { set('name', v); setShowSuggestions(true); }}
              autoFocus
            />
          </View>
          {showSuggestions && suggestions.length > 0 && (
            <View style={styles.suggestions}>
              {suggestions.map((s) => (
                <TouchableOpacity key={s.name} style={styles.suggestionRow} onPress={() => applySuggestion(s)}>
                  <View style={[styles.suggestAvatar, { backgroundColor: s.color }]}>
                    <Text style={styles.avatarText}>{getServiceInitials(s.name)}</Text>
                  </View>
                  <Text style={styles.suggestName}>{s.name}</Text>
                  <Text style={styles.suggestCat}>{CATEGORIES[s.category].emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Amount + Currency */}
        <View style={styles.section}>
          <Text style={styles.label}>Amount *</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 2 }]}
              placeholder="9.99"
              placeholderTextColor="#9CA3AF"
              keyboardType="decimal-pad"
              value={form.amount}
              onChangeText={(v) => set('amount', v)}
            />
            <View style={styles.spacer} />
            <View style={[styles.input, styles.picker, { flex: 1.2 }]}>
              {/* Simple currency selector */}
              <Text style={styles.pickerText}>{form.currency}</Text>
            </View>
          </View>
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
                style={[styles.chip, form.category === key && styles.chipActive, form.category === key ? { backgroundColor: meta.color } : {}]}
                onPress={() => set('category', key)}
              >
                <Text style={[styles.chipText, form.category === key && { color: '#fff' }]}>
                  {meta.emoji} {meta.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Trial toggle */}
        <View style={styles.trialCard}>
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
        <View style={[styles.section, { marginBottom: 32 }]}>
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Any notes…"
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            value={form.notes}
            onChangeText={(v) => set('notes', v)}
          />
        </View>
      </ScrollView>

      {/* Submit */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Add subscription</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1, paddingHorizontal: 20 },

  section: { marginTop: 20 },
  label:   { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },

  input: {
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: '#111827',
  },
  textarea: { height: 80, textAlignVertical: 'top' },

  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: { flex: 1 },
  avatar:   { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  suggestions: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, marginTop: 4, overflow: 'hidden' },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 10 },
  suggestAvatar: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  suggestName:   { flex: 1, fontSize: 14, color: '#111827' },
  suggestCat:    { fontSize: 16 },

  row:     { flexDirection: 'row', alignItems: 'center' },
  spacer:  { width: 8 },
  picker:  { alignItems: 'center', justifyContent: 'center' },
  pickerText: { fontSize: 15, color: '#111827', fontWeight: '500' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:    { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: 'transparent' },
  chipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText:   { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#fff' },

  trialCard:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, backgroundColor: '#FFFBEB', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#FDE68A' },
  trialTitle: { fontSize: 14, fontWeight: '600', color: '#92400E' },
  trialDesc:  { fontSize: 12, color: '#B45309', marginTop: 2 },

  footer:     { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#fff' },
  cancelBtn:  { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: '#6B7280' },
  submitBtn:  { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: PRIMARY, alignItems: 'center' },
  submitBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
