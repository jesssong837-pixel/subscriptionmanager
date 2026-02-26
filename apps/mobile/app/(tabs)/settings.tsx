import { ScrollView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptions } from '../../src/store/useSubscriptions';
import { CURRENCIES } from '../../src/types';

const PRIMARY = '#6366F1';

export default function SettingsScreen() {
  const { settings, updateSettings, subscriptions, clearAll } = useSubscriptions();

  function selectCurrency() {
    Alert.alert(
      'Default currency',
      'Choose your default currency',
      CURRENCIES.slice(0, 10).map((c) => ({
        text: `${c.symbol} ${c.code} — ${c.name}`,
        onPress: () => updateSettings({ defaultCurrency: c.code }),
      })).concat([{ text: 'Cancel', style: 'cancel' } as any])
    );
  }

  function confirmClearAll() {
    Alert.alert(
      'Delete all data',
      `This will permanently delete all ${subscriptions.length} subscriptions. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete all', style: 'destructive', onPress: clearAll },
      ]
    );
  }

  const currency = CURRENCIES.find((c) => c.code === settings.defaultCurrency);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Privacy notice */}
        <View style={styles.privacyCard}>
          <Ionicons name="shield-checkmark-outline" size={20} color={PRIMARY} />
          <View style={styles.privacyText}>
            <Text style={styles.privacyTitle}>Privacy-first</Text>
            <Text style={styles.privacyDesc}>
              All data stored on this device. No account, no server, no bank access.
            </Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={styles.sectionHeader}>Preferences</Text>
        <View style={styles.group}>
          <TouchableOpacity style={styles.row} onPress={selectCurrency}>
            <View style={styles.rowLeft}>
              <Ionicons name="globe-outline" size={18} color="#6B7280" />
              <Text style={styles.rowLabel}>Default currency</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{currency?.symbol} {currency?.code}</Text>
              <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={styles.sectionHeader}>Data</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="card-outline" size={18} color="#6B7280" />
              <Text style={styles.rowLabel}>Total subscriptions</Text>
            </View>
            <Text style={styles.rowValue}>{subscriptions.length}</Text>
          </View>
          <View style={[styles.row, styles.rowLast]}>
            <View style={styles.rowLeft}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#6B7280" />
              <Text style={styles.rowLabel}>Active</Text>
            </View>
            <Text style={styles.rowValue}>{subscriptions.filter((s) => s.isActive).length}</Text>
          </View>
        </View>

        {/* Danger zone */}
        <Text style={styles.sectionHeader}>Danger zone</Text>
        <View style={styles.group}>
          <TouchableOpacity style={[styles.row, styles.rowLast, styles.dangerRow]} onPress={confirmClearAll}>
            <View style={styles.rowLeft}>
              <Ionicons name="trash-outline" size={18} color="#DC2626" />
              <Text style={styles.dangerLabel}>Delete all data</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#FCA5A5" />
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.about}>
          <Text style={styles.aboutText}>SubTrack MVP v0.1.0</Text>
          <Text style={styles.aboutSub}>Privacy-first · No ads · No bank required · Global</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title:  { fontSize: 22, fontWeight: '700', color: '#111827' },

  privacyCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginHorizontal: 20, marginTop: 12, backgroundColor: '#EEF2FF', borderRadius: 16, padding: 16 },
  privacyText: { flex: 1 },
  privacyTitle: { fontSize: 14, fontWeight: '600', color: '#3730A3' },
  privacyDesc:  { fontSize: 12, color: '#6366F1', marginTop: 2, lineHeight: 18 },

  sectionHeader: { fontSize: 11, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 24, marginBottom: 8, paddingHorizontal: 20 },
  group: { marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },

  row:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowLast:   { borderBottomWidth: 0 },
  rowLeft:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowRight:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowLabel:  { fontSize: 14, color: '#374151' },
  rowValue:  { fontSize: 14, fontWeight: '500', color: '#6B7280' },
  dangerRow: { },
  dangerLabel: { fontSize: 14, color: '#DC2626' },

  about:    { alignItems: 'center', paddingVertical: 32 },
  aboutText: { fontSize: 13, fontWeight: '500', color: '#9CA3AF' },
  aboutSub:  { fontSize: 11, color: '#D1D5DB', marginTop: 4, textAlign: 'center' },
});
