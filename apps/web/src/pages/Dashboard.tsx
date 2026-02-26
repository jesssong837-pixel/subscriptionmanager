import { useState } from 'react';
import { Plus, TrendingUp, CreditCard, AlertTriangle, Calendar, Sparkles } from 'lucide-react';
import { useSubscriptions, useStats, useCategories } from '../store/useSubscriptions';
import { formatCurrency, daysUntil, toMonthlyAmount } from '../types';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import SubscriptionForm from '../components/subscriptions/SubscriptionForm';
import ServiceLogo from '../components/ui/ServiceLogo';

export default function Dashboard() {
  const { subscriptions, addSubscription, loadSampleData, hasLoadedSamples } = useSubscriptions();
  const stats = useStats();
  const categories = useCategories();
  const [showAdd, setShowAdd] = useState(false);

  // Category breakdown
  const active = subscriptions.filter((s) => s.isActive);
  const categoryTotals = Object.entries(categories).map(([key, meta]) => {
    const subs = active.filter((s) => s.category === key);
    const monthly = subs.reduce((sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle), 0);
    return { key, ...meta, monthly, count: subs.length };
  }).filter((c) => c.count > 0).sort((a, b) => b.monthly - a.monthly);

  const isEmpty = subscriptions.length === 0;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Track all your subscriptions in one place</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add subscription
        </Button>
      </div>

      {/* Empty state */}
      {isEmpty && (
        <div className="text-center py-16 card">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles size={28} className="text-primary-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Start tracking your subscriptions</h2>
          <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
            Add your subscriptions manually — no bank account required. Your data stays on your device.
          </p>
          <div className="flex items-center gap-3 justify-center mt-6">
            <Button onClick={() => setShowAdd(true)}>
              <Plus size={16} /> Add first subscription
            </Button>
            {!hasLoadedSamples && (
              <Button variant="secondary" onClick={loadSampleData}>
                Load sample data
              </Button>
            )}
          </div>
        </div>
      )}

      {!isEmpty && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-500">Monthly total</p>
                <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center">
                  <TrendingUp size={18} className="text-primary-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(stats.monthlyTotal, stats.currency)}
              </p>
              <p className="text-xs text-gray-400 mt-1">per month</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-500">Yearly total</p>
                <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <Calendar size={18} className="text-emerald-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(stats.yearlyTotal, stats.currency)}
              </p>
              <p className="text-xs text-gray-400 mt-1">per year</p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-500">Active subscriptions</p>
                <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center">
                  <CreditCard size={18} className="text-violet-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-400 mt-1">tracked services</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Upcoming renewals */}
            <div className="lg:col-span-3 card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Upcoming renewals</h2>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">Next 30 days</span>
              </div>

              {stats.upcoming.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">No renewals in the next 30 days</p>
              ) : (
                <div className="space-y-2">
                  {stats.upcoming.map((sub) => {
                    const days = daysUntil(sub.nextBillingDate);
                    const urgency = days <= 3 ? 'text-red-600 bg-red-50' : days <= 7 ? 'text-amber-600 bg-amber-50' : 'text-gray-500 bg-gray-50';
                    return (
                      <div key={sub.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-3">
                          <ServiceLogo name={sub.name} color={sub.color} website={sub.website} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{sub.name}</p>
                            <p className="text-xs text-gray-400">{formatCurrency(sub.amount, sub.currency)}/{sub.billingCycle}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${urgency}`}>
                            {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Category breakdown */}
            <div className="lg:col-span-2 card p-5">
              <h2 className="font-semibold text-gray-900 mb-4">By category</h2>
              {categoryTotals.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">No data yet</p>
              ) : (
                <div className="space-y-3">
                  {categoryTotals.map((cat) => {
                    const pct = stats.monthlyTotal > 0 ? (cat.monthly / stats.monthlyTotal) * 100 : 0;
                    return (
                      <div key={cat.key}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{cat.emoji}</span>
                            <span className="text-sm text-gray-700">{cat.label}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCurrency(cat.monthly, stats.currency)}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Trial alerts */}
          {stats.trialEnding.length > 0 && (
            <div className="mt-6 card p-5 border-amber-200 bg-amber-50">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-amber-900">Free trials ending soon</h3>
                  <p className="text-sm text-amber-700 mt-1">
                    You'll be charged when these trials end:
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {stats.trialEnding.map((sub) => {
                      const d = daysUntil(sub.trialEndDate!);
                      return (
                        <Badge key={sub.id} color="#F59E0B" variant="soft">
                          {sub.name} — {d === 0 ? 'today' : `${d}d`}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add subscription">
        <SubscriptionForm
          onSubmit={(data) => { addSubscription(data); setShowAdd(false); }}
          onCancel={() => setShowAdd(false)}
        />
      </Modal>
    </div>
  );
}
