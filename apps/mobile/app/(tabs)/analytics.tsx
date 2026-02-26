import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubscriptions, useStats } from '../../src/store/useSubscriptions';
import { CATEGORIES, toMonthlyAmount, formatCurrency } from '../../src/types';

const PRIMARY = '#6366F1';

export default function AnalyticsScreen() {
  const { subscriptions, settings } = useSubscriptions();
  const stats = useStats();
  const active = subscriptions.filter((s) => s.isActive);
  const currency = settings.defaultCurrency;

  const byCategory = Object.entries(CATEGORIES).map(([key, meta]) => {
    const subs = active.filter((s) => s.category === key);
    const monthly = subs.reduce((sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle), 0);
    return { key, ...meta, monthly, count: subs.length };
  }).filter((c) => c.count > 0).sort((a, b) => b.monthly - a.monthly);

  const topSubs = [...active]
    .sort((a, b) => toMonthlyAmount(b.amount, b.billingCycle) - toMonthlyAmount(a.amount, a.billingCycle))
    .slice(0, 6);

  if (active.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Add subscriptions to see analytics</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <Text style={styles.subtitle}>Your spending breakdown</Text>
        </View>

        {/* Summary card */}
        <View style={styles.summaryCard}>
          {[
            { label: 'Per day',   value: stats.monthlyTotal / 30 },
            { label: 'Per month', value: stats.monthlyTotal },
            { label: 'Per year',  value: stats.yearlyTotal },
          ].map(({ label, value }) => (
            <View key={label} style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{label}</Text>
              <Text style={styles.summaryValue}>{formatCurrency(value, currency)}</Text>
            </View>
          ))}
        </View>

        {/* By category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>By category</Text>
          <View style={styles.card}>
            {byCategory.map((cat) => {
              const pct = stats.monthlyTotal > 0 ? (cat.monthly / stats.monthlyTotal) * 100 : 0;
              return (
                <View key={cat.key} style={styles.catRow}>
                  <Text style={styles.catEmoji}>{cat.emoji}</Text>
                  <View style={styles.catInfo}>
                    <View style={styles.catLabelRow}>
                      <Text style={styles.catLabel}>{cat.label}</Text>
                      <Text style={styles.catAmount}>{formatCurrency(cat.monthly, currency)}</Text>
                    </View>
                    <View style={styles.barBg}>
                      <View style={[styles.bar, { width: `${pct}%` as any, backgroundColor: cat.color }]} />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Top by cost */}
        <View style={[styles.section, { marginBottom: 24 }]}>
          <Text style={styles.sectionTitle}>Most expensive</Text>
          <View style={styles.card}>
            {topSubs.map((sub, i) => {
              const monthly = toMonthlyAmount(sub.amount, sub.billingCycle);
              const pct = stats.monthlyTotal > 0 ? (monthly / stats.monthlyTotal) * 100 : 0;
              return (
                <View key={sub.id} style={styles.topRow}>
                  <Text style={styles.topRank}>{i + 1}</Text>
                  <View style={[styles.topAvatar, { backgroundColor: sub.color }]}>
                    <Text style={styles.topAvatarText}>{sub.name.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={styles.topInfo}>
                    <View style={styles.topLabelRow}>
                      <Text style={styles.topName}>{sub.name}</Text>
                      <Text style={styles.topAmount}>{formatCurrency(monthly, currency)}</Text>
                    </View>
                    <View style={styles.barBg}>
                      <View style={[styles.bar, { width: `${pct}%` as any, backgroundColor: sub.color }]} />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#F9FAFB' },
  scroll:     { flex: 1 },
  header:     { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title:      { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle:   { fontSize: 12, color: '#9CA3AF', marginTop: 1 },

  summaryCard: { marginHorizontal: 20, marginTop: 12, backgroundColor: PRIMARY, borderRadius: 20, padding: 20, gap: 12 },
  summaryRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.15)', paddingBottom: 12, lastChild: { borderBottomWidth: 0 } },
  summaryLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  summaryValue: { fontSize: 18, fontWeight: '700', color: '#fff' },

  section:      { marginHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 10 },
  card:         { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },

  catRow:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  catEmoji:    { fontSize: 20, width: 26 },
  catInfo:     { flex: 1 },
  catLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catLabel:    { fontSize: 13, color: '#374151', fontWeight: '500' },
  catAmount:   { fontSize: 13, fontWeight: '700', color: '#111827' },

  topRow:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topRank:     { fontSize: 12, color: '#9CA3AF', width: 16, textAlign: 'right' },
  topAvatar:   { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  topAvatarText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  topInfo:     { flex: 1 },
  topLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  topName:     { fontSize: 13, color: '#374151', fontWeight: '500' },
  topAmount:   { fontSize: 13, fontWeight: '700', color: '#111827' },

  barBg: { height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, overflow: 'hidden' },
  bar:   { height: 4, borderRadius: 2 },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 14, color: '#9CA3AF' },
});
