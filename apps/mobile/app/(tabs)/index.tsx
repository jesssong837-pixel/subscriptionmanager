import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptions, useStats } from '../../src/store/useSubscriptions';
import { CATEGORIES, formatCurrency, daysUntil } from '../../src/types';

const PRIMARY = '#6366F1';

export default function DashboardScreen() {
  const router = useRouter();
  const { subscriptions, loadSampleData, hasLoadedSamples } = useSubscriptions();
  const stats = useStats();
  const isEmpty = subscriptions.length === 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>SubTrack</Text>
            <Text style={styles.subtitle}>Subscription manager</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add')}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {isEmpty ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="sparkles-outline" size={36} color={PRIMARY} />
            </View>
            <Text style={styles.emptyTitle}>Track your subscriptions</Text>
            <Text style={styles.emptyDesc}>
              No bank account needed. Your data stays on your device.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/add')}>
              <Text style={styles.primaryBtnText}>Add first subscription</Text>
            </TouchableOpacity>
            {!hasLoadedSamples && (
              <TouchableOpacity style={styles.ghostBtn} onPress={loadSampleData}>
                <Text style={styles.ghostBtnText}>Load sample data</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {/* Hero total card */}
            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>Monthly total</Text>
              <Text style={styles.heroAmount}>{formatCurrency(stats.monthlyTotal, stats.currency)}</Text>
              <Text style={styles.heroSub}>{formatCurrency(stats.yearlyTotal, stats.currency)} per year</Text>
              <View style={styles.heroFooter}>
                <Text style={styles.heroCount}>{stats.total} active subscription{stats.total !== 1 ? 's' : ''}</Text>
              </View>
            </View>

            {/* Trial alerts */}
            {stats.trialEnding.length > 0 && (
              <View style={styles.alertCard}>
                <View style={styles.alertRow}>
                  <Ionicons name="warning-outline" size={18} color="#D97706" />
                  <Text style={styles.alertTitle}>Trials ending soon</Text>
                </View>
                {stats.trialEnding.map((sub) => (
                  <Text key={sub.id} style={styles.alertItem}>
                    · {sub.name} — {daysUntil(sub.trialEndDate!) === 0 ? 'today' : `in ${daysUntil(sub.trialEndDate!)} days`}
                  </Text>
                ))}
              </View>
            )}

            {/* Upcoming renewals */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Upcoming renewals</Text>
              {stats.upcoming.slice(0, 6).map((sub) => {
                const days = daysUntil(sub.nextBillingDate);
                const urgent = days <= 3;
                return (
                  <View key={sub.id} style={styles.renewalRow}>
                    <View style={[styles.subAvatar, { backgroundColor: sub.color }]}>
                      <Text style={styles.subAvatarText}>{sub.name.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View style={styles.renewalInfo}>
                      <Text style={styles.renewalName}>{sub.name}</Text>
                      <Text style={styles.renewalCycle}>{formatCurrency(sub.amount, sub.currency)}/{sub.billingCycle}</Text>
                    </View>
                    <View style={[styles.daysChip, urgent ? styles.daysUrgent : styles.daysNormal]}>
                      <Text style={[styles.daysText, urgent ? styles.daysTextUrgent : styles.daysTextNormal]}>
                        {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                      </Text>
                    </View>
                  </View>
                );
              })}
              {stats.upcoming.length === 0 && (
                <Text style={styles.emptySmall}>No renewals in the next 30 days</Text>
              )}
            </View>

            {/* Category breakdown */}
            <View style={[styles.section, { marginBottom: 24 }]}>
              <Text style={styles.sectionTitle}>By category</Text>
              {Object.entries(CATEGORIES).map(([key, meta]) => {
                const subs = subscriptions.filter((s) => s.isActive && s.category === key);
                if (subs.length === 0) return null;
                const monthly = subs.reduce((sum, s) => {
                  const { toMonthlyAmount } = require('../../src/types');
                  return sum + toMonthlyAmount(s.amount, s.billingCycle);
                }, 0);
                const pct = stats.monthlyTotal > 0 ? (monthly / stats.monthlyTotal) * 100 : 0;
                return (
                  <View key={key} style={styles.catRow}>
                    <Text style={styles.catEmoji}>{meta.emoji}</Text>
                    <View style={styles.catInfo}>
                      <View style={styles.catLabelRow}>
                        <Text style={styles.catLabel}>{meta.label}</Text>
                        <Text style={styles.catAmount}>{formatCurrency(monthly, stats.currency)}</Text>
                      </View>
                      <View style={styles.catBarBg}>
                        <View style={[styles.catBar, { width: `${pct}%` as any, backgroundColor: meta.color }]} />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#F9FAFB' },
  scroll:     { flex: 1 },
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  appName:    { fontSize: 22, fontWeight: '700', color: '#111827', letterSpacing: -0.5 },
  subtitle:   { fontSize: 12, color: '#9CA3AF', marginTop: 1 },
  addBtn:     { width: 40, height: 40, borderRadius: 12, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },

  emptyState: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 64 },
  emptyIcon:  { width: 72, height: 72, borderRadius: 20, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#111827', textAlign: 'center' },
  emptyDesc:  { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  primaryBtn: { backgroundColor: PRIMARY, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14, marginTop: 24, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  ghostBtn:   { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14, marginTop: 8, width: '100%', alignItems: 'center' },
  ghostBtnText: { color: '#6B7280', fontSize: 15, fontWeight: '500' },

  heroCard:   { marginHorizontal: 20, marginTop: 12, backgroundColor: PRIMARY, borderRadius: 20, padding: 24 },
  heroLabel:  { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  heroAmount: { color: '#fff', fontSize: 40, fontWeight: '800', marginTop: 4, letterSpacing: -1 },
  heroSub:    { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 },
  heroFooter: { marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 12 },
  heroCount:  { color: 'rgba(255,255,255,0.8)', fontSize: 13 },

  alertCard:  { marginHorizontal: 20, marginTop: 12, backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#FDE68A' },
  alertRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  alertTitle: { fontSize: 14, fontWeight: '600', color: '#92400E' },
  alertItem:  { fontSize: 13, color: '#B45309', marginTop: 2 },

  section:      { marginHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12 },

  renewalRow:   { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  subAvatar:    { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  subAvatarText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  renewalInfo:  { flex: 1, marginLeft: 12 },
  renewalName:  { fontSize: 14, fontWeight: '600', color: '#111827' },
  renewalCycle: { fontSize: 12, color: '#9CA3AF', marginTop: 1 },
  daysChip:     { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  daysUrgent:   { backgroundColor: '#FEF2F2' },
  daysNormal:   { backgroundColor: '#F3F4F6' },
  daysText:     { fontSize: 12, fontWeight: '600' },
  daysTextUrgent: { color: '#DC2626' },
  daysTextNormal: { color: '#6B7280' },

  catRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  catEmoji:  { fontSize: 20, width: 28 },
  catInfo:   { flex: 1, marginLeft: 8 },
  catLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catLabel:  { fontSize: 13, color: '#374151', fontWeight: '500' },
  catAmount: { fontSize: 13, fontWeight: '700', color: '#111827' },
  catBarBg:  { height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, overflow: 'hidden' },
  catBar:    { height: 4, borderRadius: 2 },

  emptySmall: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', paddingVertical: 12 },
});
