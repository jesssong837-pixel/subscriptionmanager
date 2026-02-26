import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { POPULAR_SERVICES, getServiceInitials, CATEGORIES } from '../../types';

interface Props {
  onSelect: (service: typeof POPULAR_SERVICES[0]) => void;
  onCustom: () => void;
}

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(CATEGORIES).map(([k, v]) => [k, v.label])
);

export default function ServicePicker({ onSelect, onCustom }: Props) {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? POPULAR_SERVICES.filter((s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        CATEGORY_LABELS[s.category]?.toLowerCase().includes(search.toLowerCase())
      )
    : POPULAR_SERVICES;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search services…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoFocus
          className="input-field pl-9"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-2 max-h-[420px] overflow-y-auto pr-1">
        {/* Custom card — always first */}
        <button
          onClick={onCustom}
          className="flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 border-dashed border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors group"
        >
          <div className="w-11 h-11 rounded-xl bg-gray-100 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
            <Plus size={18} className="text-gray-400 group-hover:text-indigo-500" />
          </div>
          <span className="text-xs font-medium text-gray-500 group-hover:text-indigo-600 text-center leading-tight">
            Custom
          </span>
        </button>

        {filtered.map((service) => (
          <button
            key={service.name}
            onClick={() => onSelect(service)}
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-gray-50 active:scale-95 transition-all group"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
              style={{ backgroundColor: service.color }}
            >
              {getServiceInitials(service.name)}
            </div>
            <span className="text-xs font-medium text-gray-600 text-center leading-tight line-clamp-2 w-full">
              {service.name}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-6">
          <p className="text-sm text-gray-400 mb-3">No matching services found.</p>
          <button
            onClick={onCustom}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            <Plus size={14} /> Add "{search}" as custom
          </button>
        </div>
      )}
    </div>
  );
}
