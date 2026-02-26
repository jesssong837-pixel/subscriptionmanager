import { useState, useRef, FormEvent } from 'react';
import { ChevronDown, FileText, Tag, Calendar, DollarSign, RefreshCw, Bell, ArrowLeft } from 'lucide-react';
import {
  Subscription,
  BillingCycle,
  BillingCycleMeta,
  BILLING_CYCLES,
  CURRENCIES,
  POPULAR_SERVICES,
  getServiceInitials,
  getNextBillingDate,
} from '../../types';
import { useSubscriptions, useCategories, CustomService } from '../../store/useSubscriptions';
import Button from '../ui/Button';
import DateSelectField from '../ui/DateSelectField';
import ServiceLogo from '../ui/ServiceLogo';

type FormData = Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>;

interface Props {
  initial?: Partial<FormData>;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  submitLabel?: string;
}

const DEFAULT_FORM: FormData = {
  name: '',
  amount: 0,
  currency: 'USD', // overridden at runtime with settings.defaultCurrency
  billingCycle: 'monthly',
  nextBillingDate: '', // computed on submit from firstBillingDate + billingCycle
  firstBillingDate: '',
  category: 'other',
  color: '#6366F1',
  website: '',
  notes: '',
  isActive: true,
  isTrial: false,
  trialEndDate: '',
  reminderDays: undefined,
};

type ReminderUnit = 'days' | 'weeks' | 'months' | 'same_day' | 'never';

function deriveReminder(days: number | undefined, isNew: boolean): { num: number; unit: ReminderUnit } {
  if (isNew) return { num: 3, unit: 'never' };
  if (days === undefined) return { num: 3, unit: 'never' };
  if (days === 0) return { num: 0, unit: 'same_day' };
  if (days >= 30 && days % 30 === 0) return { num: days / 30, unit: 'months' };
  if (days >= 7  && days % 7  === 0) return { num: days / 7,  unit: 'weeks'  };
  return { num: days, unit: 'days' };
}

export default function SubscriptionForm({ initial, onSubmit, onCancel, submitLabel = 'Add Subscription' }: Props) {
  const { settings, customServices, addCustomService, removeCustomService } = useSubscriptions();
  const [form, setForm] = useState<FormData>({
    ...DEFAULT_FORM,
    ...initial,
    currency: initial?.currency ?? settings.defaultCurrency,
  });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [serviceChosen, setServiceChosen] = useState(!!initial?.name);
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customWebsite, setCustomWebsite] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const categories = useCategories();
  const initReminder = deriveReminder(initial?.reminderDays, initial === undefined);
  const [reminderNum, setReminderNum] = useState(initReminder.num);
  const [reminderUnit, setReminderUnit] = useState<ReminderUnit>(initReminder.unit);

  const allServices = [...customServices, ...POPULAR_SERVICES];
  const serviceList = form.name.trim()
    ? allServices.filter((s) => s.name.toLowerCase().includes(form.name.toLowerCase()))
    : allServices;

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function applySuggestion(service: typeof POPULAR_SERVICES[0]) {
    setForm((f) => ({
      ...f,
      name: service.name,
      color: service.color,
      category: service.category,
      website: service.website,
    }));
    setShowSuggestions(false);
    setServiceChosen(true);
    setCustomMode(false);
  }

  function applyCustom() {
    if (!customName.trim()) return;
    const service: CustomService = {
      name: customName.trim(),
      color: form.color,
      website: customWebsite.trim(),
      category: 'other',
    };
    addCustomService(service);
    setForm((f) => ({ ...f, name: service.name, website: service.website }));
    setShowSuggestions(false);
    setServiceChosen(true);
    setCustomMode(false);
  }

  function handleDropdownFocusOut(e: React.FocusEvent<HTMLDivElement>) {
    if (!dropdownRef.current?.contains(e.relatedTarget as Node)) {
      setShowSuggestions(false);
      setCustomMode(false);
    }
  }

  function updateReminder(num: number, unit: ReminderUnit) {
    if (unit === 'never')    { set('reminderDays', undefined); return; }
    if (unit === 'same_day') { set('reminderDays', 0); return; }
    const mult = unit === 'days' ? 1 : unit === 'weeks' ? 7 : 30;
    set('reminderDays', num * mult);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (!form.isTrial && form.amount <= 0) return;
    const base = form.firstBillingDate || new Date().toISOString().split('T')[0];
    const nextBillingDate = form.isTrial
      ? (form.trialEndDate || base)
      : getNextBillingDate(base, form.billingCycle);
    onSubmit({ ...form, nextBillingDate });
  }

  const initials = getServiceInitials(form.name || '?');

  const reminderChips = (
    <div className="flex items-center gap-2 flex-wrap">
      {reminderUnit !== 'same_day' && reminderUnit !== 'never' && (
        <input
          type="number"
          min="1"
          max="365"
          value={reminderNum}
          onChange={(e) => {
            const n = Math.max(1, parseInt(e.target.value) || 1);
            setReminderNum(n);
            updateReminder(n, reminderUnit);
          }}
          className="input-field w-20"
        />
      )}
      {([
        { key: 'never',    label: 'Never'    },
        { key: 'same_day', label: 'Same day' },
        { key: 'days',     label: 'Days'     },
        { key: 'weeks',    label: 'Weeks'    },
        { key: 'months',   label: 'Months'   },
      ] as { key: ReminderUnit; label: string }[]).map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            setReminderUnit(key);
            updateReminder(reminderNum, key);
          }}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            reminderUnit === key
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Service name + service grid */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Service name <span className="text-red-500">*</span>
        </label>
        <div className="flex items-center gap-3">
          {/* Avatar: logo when service chosen, color picker otherwise */}
          {serviceChosen && form.website ? (
            <ServiceLogo name={form.name} color={form.color} website={form.website} size="md" />
          ) : (
            <div
              className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-sm font-bold cursor-pointer relative"
              style={{ backgroundColor: form.color }}
              title="Click to change color"
            >
              {initials}
              <input
                type="color"
                value={form.color}
                onChange={(e) => set('color', e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </div>
          )}
          <input
            type="text"
            value={form.name}
            onChange={(e) => {
              set('name', e.target.value);
              setServiceChosen(false);
              setShowSuggestions(true);
            }}
            onFocus={() => { if (!serviceChosen) setShowSuggestions(true); }}
            placeholder="Click to browse services or type a name…"
            className="input-field"
            required
            autoFocus
          />
        </div>

        {/* Dropdown panel */}
        {showSuggestions && !serviceChosen && (
          <div
            ref={dropdownRef}
            onBlur={handleDropdownFocusOut}
            className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-gray-200 shadow-xl z-50 p-3"
          >
            {customMode ? (
              /* ── Custom entry panel ── */
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => { setCustomMode(false); setCustomWebsite(''); }}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors"
                >
                  <ArrowLeft size={12} /> Back to services
                </button>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Service name
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustom(); } }}
                    placeholder="e.g. My VPN, Company SaaS…"
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Website <span className="text-gray-400 font-normal">(optional — used to load logo)</span>
                  </label>
                  <input
                    type="text"
                    value={customWebsite}
                    onChange={(e) => setCustomWebsite(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustom(); } }}
                    placeholder="e.g. mycompany.com"
                    className="input-field w-full"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyCustom}
                  disabled={!customName.trim()}
                  className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                >
                  Use this name
                </button>
              </div>
            ) : (
              /* ── Service grid ── */
              <div className="grid grid-cols-4 gap-1 max-h-56 overflow-y-auto">
                {/* Custom card — always first */}
                <button
                  type="button"
                  onClick={() => { setCustomMode(true); setCustomName(form.name); }}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 border-dashed border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gray-100 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
                    <span className="text-gray-400 group-hover:text-indigo-500 text-xl font-light leading-none">+</span>
                  </div>
                  <span className="text-xs text-gray-500 group-hover:text-indigo-600 text-center leading-tight w-full">
                    Custom
                  </span>
                </button>

                {/* All services: custom ones first, then popular */}
                {serviceList.map((s) => {
                  const isCustom = customServices.some((c) => c.name === s.name);
                  return (
                    <div key={s.name} className="relative group/item">
                      <button
                        type="button"
                        onClick={() => applySuggestion(s)}
                        className="w-full flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors"
                      >
                        <ServiceLogo name={s.name} color={s.color} website={s.website} size="sm" className="rounded-lg" />
                        <span className="text-xs text-gray-600 text-center leading-tight line-clamp-2 w-full">
                          {s.name}
                        </span>
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeCustomService(s.name); }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gray-400 hover:bg-red-500 text-white text-xs items-center justify-center hidden group-hover/item:flex transition-colors"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}

                {serviceList.length === 0 && (
                  <p className="col-span-4 text-xs text-gray-400 text-center py-3">
                    No matching services — try Custom above.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Free trial toggle */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50 border border-amber-100">
        <div>
          <p className="text-sm font-medium text-amber-800">Free trial</p>
          <p className="text-xs text-amber-600 mt-0.5">
            {form.isTrial ? 'Showing trial settings only' : 'Toggle on if this is a free trial'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => set('isTrial', !form.isTrial)}
          className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
            form.isTrial ? 'bg-amber-500' : 'bg-gray-200'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
              form.isTrial ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {form.isTrial ? (
        /* ── Trial mode: show only trial-related fields ── */
        <>
          {/* Trial end date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar size={13} className="inline mr-1 text-gray-400" />
              Trial ends on
            </label>
            <DateSelectField
              value={form.trialEndDate || ''}
              onChange={(v) => set('trialEndDate', v)}
              yearMin={new Date().getFullYear()}
              yearMax={new Date().getFullYear() + 3}
            />
          </div>

          {/* Remind me before trial ends */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Bell size={13} className="inline mr-1 text-gray-400" />
              Remind me before trial ends
            </label>
            {reminderChips}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <FileText size={13} className="inline mr-1 text-gray-400" />
              Notes (optional)
            </label>
            <textarea
              value={form.notes || ''}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Any notes about this subscription…"
              rows={2}
              className="input-field resize-none"
            />
          </div>
        </>
      ) : (
        /* ── Regular subscription fields ── */
        <>
          {/* Amount + Currency */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <DollarSign size={13} className="inline mr-1 text-gray-400" />
                Amount <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount || ''}
                onChange={(e) => set('amount', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
              <div className="relative">
                <select
                  value={form.currency}
                  onChange={(e) => set('currency', e.target.value)}
                  className="input-field appearance-none pr-8"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Billing cycle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <RefreshCw size={13} className="inline mr-1 text-gray-400" />
              Billing cycle
            </label>
            <div className="flex gap-2 flex-wrap">
              {(Object.entries(BILLING_CYCLES) as [BillingCycle, BillingCycleMeta][]).map(([value, meta]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set('billingCycle', value)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    form.billingCycle === value
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          {/* First billing date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar size={13} className="inline mr-1 text-gray-400" />
              First billing date
            </label>
            <DateSelectField
              value={form.firstBillingDate || ''}
              onChange={(v) => set('firstBillingDate', v)}
              yearMin={new Date().getFullYear() - 5}
              yearMax={new Date().getFullYear() + 3}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Tag size={13} className="inline mr-1 text-gray-400" />
              Category
            </label>
            <div className="relative">
              <select
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className="input-field appearance-none pr-8"
              >
                {Object.entries(categories).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.emoji} {meta.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Remind me before billing */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Bell size={13} className="inline mr-1 text-gray-400" />
              Remind me before billing
            </label>
            {reminderChips}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <FileText size={13} className="inline mr-1 text-gray-400" />
              Notes (optional)
            </label>
            <textarea
              value={form.notes || ''}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Any notes about this subscription…"
              rows={2}
              className="input-field resize-none"
            />
          </div>
        </>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" className="flex-1">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
