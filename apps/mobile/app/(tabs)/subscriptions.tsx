import { useState, useMemo } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptions } from '../../src/store/useSubscriptions';
import { CATEGORIES, toMonthlyAmount, formatCurrency, daysUntil, getServiceInitials } from '../../src/types';

const PRIMARY = '#6366F1';

export default function SubscriptionsScreen() {
  const router = useRouter();
  const { subscriptions, deleteSubscription, toggleActive } = useSubscriptions();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return [...subscriptions]
      .filter((s) => !q || s.name.toLowerCase().includes(q))
      .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime());
  }, [subscriptions, search]);

  function confirmDelete(id: string, name: string) {
    Alert.alert('Delete subscription', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSubscription(id) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Subscriptions</Text>
          <Text style={styles.subtitle}>{subscriptions.length} total</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add')}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={16} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search…"
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>
              {subscriptions.length === 0 ? 'No subscriptions yet. Tap + to add one.' : 'No results.'}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map((sub) => {
              const category = CATEGORIES[sub.category];
              const days = daysUntil(sub.nextBillingDate);
              const monthly = toMonthlyAmount(sub.amount, sub.billingCycle);
              const urgent = days <= 3;

              return (
                <TouchableOpacity
                  key={sub.id}
                  style={[styles.card, !sub.isActive && styles.cardPaused]}
                  onPress={() => router.push(`/edit/${sub.id}`)}
                  activeOpacity={0.7}
                >
                  {/* Left: avatar + info */}
                  <View style={styles.cardLeft}>
                    <View style={[styles.avatar, { backgroundColor: sub.color }]}>
                      <Text style={styles.avatarText}>{getServiceInitials(sub.name)}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <View style={styles.cardNameRow}>
                        <Text style={styles.cardName}>{sub.name}</Text>
                        {sub.isTrial && (
                          <View style={styles.trialBadge}>
                            <Text style={styles.trialBadgeText}>Trial</Text>
                          </View>
                        )}
                        {!sub.isActive && (
                          <View style={styles.pausedBadge}>
                            <Text style={styles.pausedBadgeText}>Paused</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.cardCat}>{category.emoji} {category.label}</Text>
                    </View>
                  </View>

                  {/* Right: amount + days */}
                  <View style={styles.cardRight}>
                    <Text style={styles.cardAmount}>{formatCurrency(sub.amount, sub.currency)}</Text>
                    <Text style={styles.cardCycle}>/{sub.billingCycle}</Text>
                    {sub.billingCycle !== 'monthly' && (
                      <Text style={styles.cardMonthly}>≈{formatCurrency(monthly, sub.currency)}/mo</Text>
                    )}
                    <View style={[styles.daysBadge, urgent ? styles.daysBadgeUrgent : styles.daysBadgeNormal]}>
                      <Text style={[styles.daysBadgeText, urgent ? styles.daysBadgeTextUrgent : styles.daysBadgeTextNormal]}>
                        {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#F9FAFB' },
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title:      { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle:   { fontSize: 12, color: '#9CA3AF', marginTop: 1 },
  addBtn:     { width: 40, height: 40, borderRadius: 12, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },

  searchRow:  { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 12, height: 44 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },

  scroll:     { flex: 1 },
  list:       { paddingHorizontal: 20, gap: 10, paddingTop: 4 },

  card:       { backgroundColor: '#fff', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  cardPaused: { opacity: 0.5 },
  cardLeft:   { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar:     { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  cardInfo:   { marginLeft: 12, flex: 1 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardName:   { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardCat:    { fontSize: 12, color: '#9CA3AF', marginTop: 2 },

  trialBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  trialBadgeText: { fontSize: 10, fontWeight: '600', color: '#D97706' },
  pausedBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  pausedBadgeText: { fontSize: 10, fontWeight: '600', color: '#9CA3AF' },

  cardRight:  { alignItems: 'flex-end' },
  cardAmount: { fontSize: 16, fontWeight: '700', color: '#111827' },
  cardCycle:  { fontSize: 11, color: '#9CA3AF' },
  cardMonthly: { fontSize: 10, color: '#9CA3AF', marginTop: 1 },
  daysBadge:  { marginTop: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  daysBadgeNormal: { backgroundColor: '#F3F4F6' },
  daysBadgeUrgent: { backgroundColor: '#FEF2F2' },
  daysBadgeText:   { fontSize: 11, fontWeight: '600' },
  daysBadgeTextNormal: { color: '#6B7280' },
  daysBadgeTextUrgent: { color: '#DC2626' },

  emptyWrap:  { alignItems: 'center', paddingTop: 60 },
  emptyText:  { fontSize: 14, color: '#9CA3AF' },
});
