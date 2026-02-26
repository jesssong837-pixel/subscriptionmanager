import { useState, useMemo, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

interface Props {
  value: string; // YYYY-MM-DD or ''
  onChange: (v: string) => void;
  yearMin?: number;
  yearMax?: number;
}

type Parts = { y: string; m: string; d: string };

function parse(iso: string): Parts {
  if (!iso) return { y: '', m: '', d: '' };
  const [y, m, d] = iso.split('-');
  return { y: y ?? '', m: m ?? '', d: d ?? '' };
}

export default function DateSelectField({ value, onChange, yearMin, yearMax }: Props) {
  const now = new Date().getFullYear();
  const minYear = yearMin ?? now - 10;
  const maxYear = yearMax ?? now + 5;

  // Local state holds partial selections — only emit to parent when all 3 are filled
  const [parts, setParts] = useState<Parts>(() => parse(value));

  // Sync when the parent resets value externally (e.g. clear button)
  useEffect(() => {
    setParts(parse(value));
  }, [value]);

  const daysInMonth = useMemo(() => {
    const y = parseInt(parts.y);
    const m = parseInt(parts.m);
    if (m) return new Date(y || 2000, m, 0).getDate();
    return 31;
  }, [parts.y, parts.m]);

  const dayOptions = useMemo(
    () =>
      Array.from({ length: daysInMonth }, (_, i) => {
        const d = String(i + 1).padStart(2, '0');
        return { value: d, label: String(i + 1) };
      }),
    [daysInMonth]
  );

  const yearOptions = useMemo(
    () =>
      Array.from({ length: maxYear - minYear + 1 }, (_, i) => {
        const y = String(maxYear - i);
        return { value: y, label: y };
      }),
    [minYear, maxYear]
  );

  function update(field: keyof Parts, val: string) {
    let next: Parts = { ...parts, [field]: val };

    // If month or year changed, clamp day to the new month's max
    if ((field === 'm' || field === 'y') && next.d && next.m) {
      const y = parseInt(next.y) || 2000;
      const maxD = new Date(y, parseInt(next.m), 0).getDate();
      if (parseInt(next.d) > maxD) {
        next = { ...next, d: String(maxD).padStart(2, '0') };
      }
    }

    setParts(next);

    if (next.y && next.m && next.d) {
      // All three filled — emit complete date
      onChange(`${next.y}-${next.m}-${next.d}`);
    } else if (!next.y && !next.m && !next.d) {
      // All cleared
      onChange('');
    }
    // Partial selection → keep in local state, don't emit yet
  }

  return (
    <div className="flex gap-2">
      {/* Day */}
      <div className="relative flex-[0.8]">
        <select
          value={parts.d}
          onChange={(e) => update('d', e.target.value)}
          className="input-field appearance-none pr-7 w-full"
        >
          <option value="">Day</option>
          {dayOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>

      {/* Month */}
      <div className="relative flex-[1.6]">
        <select
          value={parts.m}
          onChange={(e) => update('m', e.target.value)}
          className="input-field appearance-none pr-7 w-full"
        >
          <option value="">Month</option>
          {MONTHS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>

      {/* Year */}
      <div className="relative flex-[1.1]">
        <select
          value={parts.y}
          onChange={(e) => update('y', e.target.value)}
          className="input-field appearance-none pr-7 w-full"
        >
          <option value="">Year</option>
          {yearOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}
