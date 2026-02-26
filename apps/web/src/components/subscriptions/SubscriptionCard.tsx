import { useState } from 'react';
import { MoreHorizontal, Pencil, Trash2, Power, ExternalLink, Clock } from 'lucide-react';
import { Subscription, BILLING_CYCLES, formatCurrency, toMonthlyAmount, daysUntil, formatDate } from '../../types';
import { useCategories } from '../../store/useSubscriptions';
import Badge from '../ui/Badge';
import ServiceLogo from '../ui/ServiceLogo';

interface Props {
  subscription: Subscription;
  onEdit: (sub: Subscription) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

function normalizeUrl(website: string): string {
  if (!website) return '';
  if (/^https?:\/\//i.test(website)) return website;
  return `https://${website}`;
}

export default function SubscriptionCard({ subscription: sub, onEdit, onDelete, onToggleActive }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const categories = useCategories();
  const category = categories[sub.category] ?? { label: sub.category, color: '#9CA3AF', emoji: '📦' };
  const cycle = BILLING_CYCLES[sub.billingCycle];
  const days = daysUntil(sub.nextBillingDate);
  const monthly = toMonthlyAmount(sub.amount, sub.billingCycle);
  const siteUrl = normalizeUrl(sub.website ?? '');

  const urgency = days <= 3 ? 'text-red-600' : days <= 7 ? 'text-amber-600' : 'text-gray-400';

  return (
    <div className={`card p-5 hover:shadow-md transition-all duration-200 relative ${!sub.isActive ? 'opacity-50' : ''}`}>
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <ServiceLogo name={sub.name} color={sub.color} website={sub.website} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 text-base leading-tight">{sub.name}</h3>
              {sub.isTrial && (
                <Badge color="#F59E0B" size="sm">Trial</Badge>
              )}
              {!sub.isActive && (
                <Badge color="#9CA3AF" size="sm">Paused</Badge>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
              <span>{category.emoji}</span>
              <span>{category.label}</span>
            </p>
          </div>
        </div>

        {/* Three-dot menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <MoreHorizontal size={18} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-9 bg-white rounded-xl border border-gray-100 shadow-lg z-50 min-w-[170px] overflow-hidden">
                <button
                  onClick={() => { onEdit(sub); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={15} /> Edit
                </button>

                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    <ExternalLink size={15} /> Open site
                  </a>
                ) : (
                  <span className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-gray-300 cursor-not-allowed select-none">
                    <ExternalLink size={15} /> Open site
                  </span>
                )}

                <button
                  onClick={() => { onToggleActive(sub.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Power size={15} /> {sub.isActive ? 'Pause' : 'Resume'}
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button
                  onClick={() => { onDelete(sub.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(sub.amount, sub.currency)}
          </p>
          <p className="text-sm text-gray-400">/{cycle.label.toLowerCase()}</p>
          {sub.billingCycle !== 'monthly' && (
            <p className="text-sm text-gray-400 mt-0.5">
              ≈ {formatCurrency(monthly, sub.currency)}/mo
            </p>
          )}
        </div>

        {/* Next billing */}
        <div className="text-right">
          <div className={`flex items-center gap-1 text-sm font-medium ${urgency}`}>
            <Clock size={13} />
            <span>
              {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-0.5">{formatDate(sub.nextBillingDate)}</p>
        </div>
      </div>

      {/* Trial warning bar */}
      {sub.isTrial && sub.trialEndDate && (() => {
        const trialDays = daysUntil(sub.trialEndDate);
        if (trialDays < 0) return null;
        return (
          <div className="mt-3 flex items-center gap-2 bg-amber-50 rounded-lg px-3 py-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
            <p className="text-sm text-amber-700 font-medium">
              Trial ends in {trialDays === 0 ? 'today' : `${trialDays} day${trialDays !== 1 ? 's' : ''}`}
            </p>
          </div>
        );
      })()}
    </div>
  );
}
