import { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
  Platform, StyleSheet, Pressable,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  label: string;
  value: string;          // YYYY-MM-DD or ''
  onChange: (v: string) => void;
  optional?: boolean;
  minDate?: Date;
}

function toDate(iso: string): Date {
  // Parse as local date to avoid UTC offset shifting the day
  if (!iso) return new Date();
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplay(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d} / ${m} / ${y}`;
}

export default function DatePickerField({ label, value, onChange, optional, minDate }: Props) {
  const [open, setOpen] = useState(false);
  // Track a local temp date while the iOS spinner is open (commit only on Done)
  const [tempDate, setTempDate] = useState<Date>(toDate(value));

  function openPicker() {
    setTempDate(toDate(value));
    setOpen(true);
  }

  // Android: fires on each scroll change, also on dismiss
  function onAndroidChange(event: DateTimePickerEvent, date?: Date) {
    setOpen(false);
    if (event.type === 'set' && date) {
      onChange(toISO(date));
    }
  }

  // iOS: update temp date while spinning, commit on Done
  function onIOSChange(_: DateTimePickerEvent, date?: Date) {
    if (date) setTempDate(date);
  }

  function commitIOS() {
    onChange(toISO(tempDate));
    setOpen(false);
  }

  function clear() {
    onChange('');
    setOpen(false);
  }

  const displayText = value ? formatDisplay(value) : '';

  return (
    <View>
      {/* Label */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {optional && <Text style={styles.optional}>(optional)</Text>}
      </View>

      {/* Tappable field */}
      <TouchableOpacity style={[styles.field, !value && styles.fieldEmpty]} onPress={openPicker} activeOpacity={0.7}>
        <Text style={[styles.fieldText, !value && styles.placeholder]}>
          {displayText || 'DD / MM / YYYY'}
        </Text>
        {value ? (
          optional ? (
            <TouchableOpacity onPress={clear} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ) : (
            <Ionicons name="calendar-outline" size={16} color="#6366F1" />
          )
        ) : (
          <Ionicons name="calendar-outline" size={16} color="#9CA3AF" />
        )}
      </TouchableOpacity>

      {/* ── iOS: bottom-sheet modal with spinner ── */}
      {Platform.OS === 'ios' && (
        <Modal visible={open} transparent animationType="slide">
          <Pressable style={styles.backdrop} onPress={commitIOS} />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              {optional && (
                <TouchableOpacity onPress={clear}>
                  <Text style={styles.clearBtn}>Clear</Text>
                </TouchableOpacity>
              )}
              <View style={{ flex: 1 }} />
              <TouchableOpacity onPress={commitIOS}>
                <Text style={styles.doneBtn}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              onChange={onIOSChange}
              minimumDate={minDate}
              locale="en-AU"
              style={styles.picker}
            />
          </View>
        </Modal>
      )}

      {/* ── Android: native spinner dialog ── */}
      {Platform.OS === 'android' && open && (
        <DateTimePicker
          value={toDate(value)}
          mode="date"
          display="spinner"
          onChange={onAndroidChange}
          minimumDate={minDate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow:    { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 8 },
  label:       { fontSize: 13, fontWeight: '600', color: '#374151' },
  optional:    { fontSize: 12, color: '#9CA3AF' },

  field: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
  },
  fieldEmpty:  { borderColor: '#E5E7EB' },
  fieldText:   { fontSize: 15, color: '#111827', flex: 1 },
  placeholder: { color: '#9CA3AF' },

  // iOS bottom sheet
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  clearBtn: { fontSize: 15, color: '#EF4444', fontWeight: '500' },
  doneBtn:  { fontSize: 15, color: '#6366F1', fontWeight: '700' },
  picker:   { height: 200 },
});
