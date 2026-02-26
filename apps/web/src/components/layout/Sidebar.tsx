import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  BarChart2,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useStats } from '../../store/useSubscriptions';
import { formatCurrency } from '../../types';

const NAV_ITEMS = [
  { to: '/',              label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/analytics',     label: 'Analytics',     icon: BarChart2 },
  { to: '/settings',      label: 'Settings',      icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();
  const stats = useStats();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white border-r border-gray-100 flex flex-col z-30">
      {/* Logo */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 text-xl tracking-tight">SubTrack</span>
        </div>
        <p className="text-sm text-gray-400 mt-1 ml-11">Privacy-first tracker</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive =
            to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Monthly total pill */}
      <div className="px-4 pb-6">
        <div className="bg-gray-50 rounded-2xl p-4">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Monthly total</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {formatCurrency(stats.monthlyTotal, stats.currency)}
          </p>
          <p className="text-sm text-gray-400 mt-0.5">{stats.total} active subscriptions</p>
        </div>
      </div>
    </aside>
  );
}
