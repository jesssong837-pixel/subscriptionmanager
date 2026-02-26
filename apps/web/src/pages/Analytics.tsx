import { useMemo } from 'react';
import { useSubscriptions, useCategories } from '../store/useSubscriptions';
import {
  BILLING_CYCLES,
  BillingCycle,
  formatCurrency,
  toMonthlyAmount,
} from '../types';

export default function Analytics() {
  const { subscriptions, settings } = useSubscriptions();
  const categories = useCategories();
  const active = subscriptions.filter((s) => s.isActive);
  const currency = settings.defaultCurrency;

  const monthlyTotal = active.reduce((sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle), 0);

  // By category
  const byCategory = useMemo(() =>
    Object.entries(categories).map(([key, meta]) => {
      const subs = active.filter((s) => s.category === key);
      const monthly = subs.reduce((sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle), 0);
      return { key, ...meta, monthly, count: subs.length };
    }).filter((c) => c.count > 0).sort((a, b) => b.monthly - a.monthly),
    [active, categories]
  );

  // By billing cycle
  const byCycle = useMemo(() =>
    (Object.keys(BILLING_CYCLES) as BillingCycle[]).map((cycle) => {
      const subs = active.filter((s) => s.billingCycle === cycle);
      const monthly = subs.reduce((sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle), 0);
      return { cycle, label: BILLING_CYCLES[cycle].label, count: subs.length, monthly };
    }).filter((c) => c.count > 0),
    [active]
  );

  // Top subscriptions by cost
  const topSubs = useMemo(() =>
    [...active]
      .sort((a, b) => toMonthlyAmount(b.amount, b.billingCycle) - toMonthlyAmount(a.amount, a.billingCycle))
      .slice(0, 8),
    [active]
  );

  if (active.length === 0) {
    return (
      <div className="p-8 max-w-5xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-gray-400">Add subscriptions to see analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">A breakdown of your subscription spending</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Spending by category</h2>
          <div className="space-y-4">
            {byCategory.map((cat) => {
              const pct = monthlyTotal > 0 ? (cat.monthly / monthlyTotal) * 100 : 0;
              return (
                <div key={cat.key}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cat.emoji}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{cat.label}</p>
                        <p className="text-xs text-gray-400">{cat.count} service{cat.count !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{formatCurrency(cat.monthly, currency)}</p>
                      <p className="text-xs text-gray-400">{pct.toFixed(0)}%</p>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top subscriptions */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Most expensive (monthly)</h2>
          <div className="space-y-3">
            {topSubs.map((sub, i) => {
              const monthly = toMonthlyAmount(sub.amount, sub.billingCycle);
              const pct = monthlyTotal > 0 ? (monthly / monthlyTotal) * 100 : 0;
              return (
                <div key={sub.id} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-4 text-right">{i + 1}</span>
                  <div
                    className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: sub.color }}
                  >
                    {sub.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-800 truncate">{sub.name}</p>
                      <p className="text-sm font-bold text-gray-900 ml-2 flex-shrink-0">{formatCurrency(monthly, currency)}</p>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: sub.color }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Billing cycle distribution */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Billing cycle mix</h2>
          <div className="grid grid-cols-2 gap-4">
            {byCycle.map((c) => (
              <div key={c.cycle} className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{c.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{c.count}</p>
                <p className="text-xs text-gray-400">{formatCurrency(c.monthly, currency)}/mo equiv.</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary card */}
        <div className="card p-6 bg-primary-600 text-white">
          <h2 className="font-semibold text-primary-100 mb-5">Summary</h2>
          <div className="space-y-4">
            {[
              { label: 'Per day',   value: monthlyTotal / 30 },
              { label: 'Per month', value: monthlyTotal },
              { label: 'Per year',  value: monthlyTotal * 12 },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between border-b border-primary-500 pb-3 last:border-0">
                <span className="text-primary-200 text-sm">{label}</span>
                <span className="text-white font-bold text-lg">{formatCurrency(value, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
