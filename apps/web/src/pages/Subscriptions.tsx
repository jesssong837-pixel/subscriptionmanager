import { useState, useMemo } from 'react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useSubscriptions, useCategories } from '../store/useSubscriptions';
import { Subscription, toMonthlyAmount } from '../types';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import SubscriptionForm from '../components/subscriptions/SubscriptionForm';
import SubscriptionCard from '../components/subscriptions/SubscriptionCard';

type SortKey = 'nextBilling' | 'price_desc' | 'price_asc' | 'name_asc' | 'name_desc' | 'category';

export default function Subscriptions() {
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription, toggleActive } = useSubscriptions();

  const [search, setSearch] = useState('');
  const categories = useCategories();
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused' | 'trial'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('nextBilling');
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState<Subscription | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...subscriptions];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }

    if (filterCategory !== 'all') {
      list = list.filter((s) => s.category === filterCategory);
    }

    if (filterStatus === 'active')  list = list.filter((s) => s.isActive && !s.isTrial);
    if (filterStatus === 'paused')  list = list.filter((s) => !s.isActive);
    if (filterStatus === 'trial')   list = list.filter((s) => s.isTrial);

    list.sort((a, b) => {
      if (sortBy === 'nextBilling') return new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime();
      if (sortBy === 'price_desc')  return toMonthlyAmount(b.amount, b.billingCycle) - toMonthlyAmount(a.amount, a.billingCycle);
      if (sortBy === 'price_asc')   return toMonthlyAmount(a.amount, a.billingCycle) - toMonthlyAmount(b.amount, b.billingCycle);
      if (sortBy === 'name_asc')    return a.name.localeCompare(b.name);
      if (sortBy === 'name_desc')   return b.name.localeCompare(a.name);
      if (sortBy === 'category')    return a.category.localeCompare(b.category);
      return 0;
    });

    return list;
  }, [subscriptions, search, filterCategory, filterStatus, sortBy]);

  function handleDelete(id: string) {
    if (confirm('Delete this subscription?')) deleteSubscription(id);
  }

  const usedCategories = [...new Set(subscriptions.map((s) => s.category))];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-gray-500 text-sm mt-0.5">{subscriptions.length} total · {subscriptions.filter((s) => s.isActive).length} active</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add subscription
        </Button>
      </div>

      {/* Search + filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search subscriptions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-ghost flex items-center gap-2 border ${showFilters ? 'border-primary-300 text-primary-700 bg-primary-50' : 'border-gray-200'}`}
        >
          <SlidersHorizontal size={15} /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-5 flex flex-wrap gap-4">
          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Status</label>
            <div className="flex gap-1.5">
              {(['all', 'active', 'paused', 'trial'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterStatus === s
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Category</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterCategory === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {usedCategories.map((cat) => {
                const meta = categories[cat] ?? { label: cat, color: '#9CA3AF', emoji: '📦' };
                return (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      filterCategory === cat ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    style={filterCategory === cat ? { backgroundColor: meta.color } : {}}
                  >
                    {meta.emoji} {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Sort by</label>
            <div className="flex flex-wrap gap-1.5">
              {([
                ['nextBilling', 'Payment date'],
                ['price_desc',  'Price: high → low'],
                ['price_asc',   'Price: low → high'],
                ['name_asc',    'A → Z'],
                ['name_desc',   'Z → A'],
                ['category',    'Category'],
              ] as [SortKey, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    sortBy === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 card">
          <p className="text-gray-400 text-sm">
            {subscriptions.length === 0 ? 'No subscriptions yet. Add your first one!' : 'No subscriptions match your filters.'}
          </p>
          {subscriptions.length === 0 && (
            <Button className="mt-4" onClick={() => setShowAdd(true)}>
              <Plus size={16} /> Add subscription
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sub) => (
            <SubscriptionCard
              key={sub.id}
              subscription={sub}
              onEdit={setEditTarget}
              onDelete={handleDelete}
              onToggleActive={toggleActive}
            />
          ))}
        </div>
      )}

      {/* Add modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add subscription">
        <SubscriptionForm
          onSubmit={(data) => { addSubscription(data); setShowAdd(false); }}
          onCancel={() => setShowAdd(false)}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit subscription">
        {editTarget && (
          <SubscriptionForm
            initial={editTarget}
            submitLabel="Save changes"
            onSubmit={(data) => { updateSubscription(editTarget.id, data); setEditTarget(null); }}
            onCancel={() => setEditTarget(null)}
          />
        )}
      </Modal>
    </div>
  );
}
