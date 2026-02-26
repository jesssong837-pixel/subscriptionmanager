import { useState } from 'react';
import { Shield, Globe, Trash2, ChevronDown, CheckCircle2, Tag, Plus, RotateCcw, X, MessageSquare } from 'lucide-react';
import { useSubscriptions, useCategories } from '../store/useSubscriptions';
import { CURRENCIES, CategoryMeta, CATEGORIES } from '../types';
import Button from '../components/ui/Button';

const PRESET_COLORS = [
  '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B',
  '#EF4444', '#EC4899', '#06B6D4', '#84CC16',
  '#F97316', '#6B7280', '#0EA5E9', '#14B8A6',
];

function slugify(label: string, existing: string[]): string {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'category';
  if (!existing.includes(base)) return base;
  let i = 2;
  while (existing.includes(`${base}${i}`)) i++;
  return `${base}${i}`;
}

export default function Settings() {
  const { settings, updateSettings, subscriptions, clearAll,
          customCategories, hiddenCategories, addCategory, removeCategory, restoreCategory } = useSubscriptions();
  const categories = useCategories();
  const [saved, setSaved] = useState(false);

  // Category editor state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newEmoji, setNewEmoji] = useState('📦');
  const [newLabel, setNewLabel] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);

  function handleAddCategory() {
    if (!newLabel.trim()) return;
    const allKeys = [...Object.keys(CATEGORIES), ...Object.keys(customCategories)];
    const key = slugify(newLabel.trim(), allKeys);
    const meta: CategoryMeta = { label: newLabel.trim(), color: newColor, emoji: newEmoji || '📦' };
    addCategory(key, meta);
    setNewLabel('');
    setNewEmoji('📦');
    setNewColor(PRESET_COLORS[0]);
    setShowAddCategory(false);
  }

  function handleCurrencyChange(code: string) {
    updateSettings({ defaultCurrency: code });
    flashSaved();
  }

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your SubTrack preferences</p>
      </div>

      <div className="space-y-5">

        {/* Privacy notice */}
        <div className="card p-5 border-primary-100 bg-primary-50">
          <div className="flex items-start gap-3">
            <Shield size={20} className="text-primary-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-primary-900">Privacy-first</h3>
              <p className="text-sm text-primary-700 mt-1">
                All your data is stored locally on this device. No account required, no data sent to any server.
                Zero bank connections.
              </p>
            </div>
          </div>
        </div>

        {/* Currency */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Globe size={18} className="text-gray-500" />
            <h2 className="font-semibold text-gray-900">Default currency</h2>
            {saved && (
              <span className="ml-auto flex items-center gap-1 text-xs text-emerald-600">
                <CheckCircle2 size={13} /> Saved
              </span>
            )}
          </div>
          <div className="relative max-w-xs">
            <select
              value={settings.defaultCurrency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="input-field appearance-none pr-8"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code} — {c.name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Used for totals in the dashboard. Individual subscriptions can use any currency.
          </p>
        </div>

        {/* Categories */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Tag size={18} className="text-gray-500" />
            <h2 className="font-semibold text-gray-900">Categories</h2>
            <button
              onClick={() => setShowAddCategory((v) => !v)}
              className="ml-auto flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <Plus size={15} /> Add
            </button>
          </div>

          {/* Add category form */}
          {showAddCategory && (
            <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={2}
                  value={newEmoji}
                  onChange={(e) => setNewEmoji(e.target.value)}
                  className="input-field w-14 text-center text-lg"
                  placeholder="📦"
                />
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                  placeholder="Category name"
                  className="input-field flex-1"
                  autoFocus
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-500">Color:</span>
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-6 h-6 rounded-full transition-transform ${newColor === c ? 'ring-2 ring-offset-1 ring-indigo-500 scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddCategory} disabled={!newLabel.trim()}>
                  Add category
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowAddCategory(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Category list */}
          <div className="space-y-1">
            {Object.entries(categories).map(([key, meta]) => (
              <div key={key} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 group">
                <span className="text-base w-7 text-center">{meta.emoji}</span>
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="flex-1 text-sm font-medium text-gray-700">{meta.label}</span>
                {customCategories[key] && (
                  <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100">custom</span>
                )}
                <button
                  onClick={() => {
                    if (CATEGORIES[key] && !confirm(`Remove "${meta.label}"? Subscriptions using it will keep the category label.`)) return;
                    removeCategory(key);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Restore hidden built-ins */}
          {hiddenCategories.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2">Removed built-ins</p>
              <div className="flex flex-wrap gap-2">
                {hiddenCategories.map((key) => {
                  const meta = CATEGORIES[key];
                  if (!meta) return null;
                  return (
                    <button
                      key={key}
                      onClick={() => restoreCategory(key)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                      <RotateCcw size={11} />
                      {meta.emoji} {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="card p-5 border-red-100">
          <h2 className="font-semibold text-red-700 mb-1">Danger zone</h2>
          <p className="text-sm text-gray-500 mb-4">This action cannot be undone.</p>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (confirm(`Delete all ${subscriptions.length} subscriptions? This cannot be undone.`)) {
                clearAll();
              }
            }}
          >
            <Trash2 size={14} /> Delete all data
          </Button>
        </div>

        {/* Feedback */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <MessageSquare size={18} className="text-gray-500" />
            <h2 className="font-semibold text-gray-900">Send feedback</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Found a bug or have a suggestion? Drop us an email — we read every message.
          </p>
          <p className="text-sm text-gray-500 mb-3">jesssong837@gmail.com</p>
          <a
            href="mailto:jesssong837@gmail.com?subject=SubTrack Feedback"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            <MessageSquare size={14} /> Send an email
          </a>
        </div>

        {/* About */}
        <div className="card p-5 bg-gray-50">
          <p className="text-xs text-gray-400 text-center">
            SubTrack MVP · v0.1.0 · Privacy-first subscription manager<br />
            No ads · No tracking · No bank access required · Works globally
          </p>
        </div>
      </div>
    </div>
  );
}
