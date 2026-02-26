import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Subscription,
  Settings,
  DEFAULT_SETTINGS,
  SAMPLE_SUBSCRIPTIONS,
  generateId,
  toMonthlyAmount,
  daysUntil,
} from '../types';

interface SubscriptionStore {
  subscriptions: Subscription[];
  settings: Settings;
  hasLoadedSamples: boolean;

  addSubscription: (sub: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSubscription: (id: string, updates: Partial<Omit<Subscription, 'id' | 'createdAt'>>) => void;
  deleteSubscription: (id: string) => void;
  toggleActive: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  loadSampleData: () => void;
  clearAll: () => void;
}

export const useSubscriptions = create<SubscriptionStore>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      settings: DEFAULT_SETTINGS,
      hasLoadedSamples: false,

      addSubscription: (sub) => {
        const now = new Date().toISOString();
        set((state) => ({
          subscriptions: [...state.subscriptions, { ...sub, id: generateId(), createdAt: now, updatedAt: now }],
        }));
      },

      updateSubscription: (id, updates) => {
        set((state) => ({
          subscriptions: state.subscriptions.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
          ),
        }));
      },

      deleteSubscription: (id) => {
        set((state) => ({ subscriptions: state.subscriptions.filter((s) => s.id !== id) }));
      },

      toggleActive: (id) => {
        const sub = get().subscriptions.find((s) => s.id === id);
        if (sub) get().updateSubscription(id, { isActive: !sub.isActive });
      },

      updateSettings: (settings) => {
        set((state) => ({ settings: { ...state.settings, ...settings } }));
      },

      loadSampleData: () => {
        const now = new Date().toISOString();
        const samples: Subscription[] = SAMPLE_SUBSCRIPTIONS.map((s) => ({
          ...s,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        }));
        set({ subscriptions: samples, hasLoadedSamples: true });
      },

      clearAll: () => set({ subscriptions: [], hasLoadedSamples: false }),
    }),
    {
      name: 'subtrack-mobile-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function useStats() {
  const { subscriptions, settings } = useSubscriptions();
  const active = subscriptions.filter((s) => s.isActive);

  const monthlyTotal = active.reduce(
    (sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle),
    0
  );

  const upcoming = active
    .filter((s) => { const d = daysUntil(s.nextBillingDate); return d >= 0 && d <= 30; })
    .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime());

  const trialEnding = active.filter((s) => {
    if (!s.isTrial || !s.trialEndDate) return false;
    return daysUntil(s.trialEndDate) <= 7;
  });

  return {
    total: active.length,
    monthlyTotal,
    yearlyTotal: monthlyTotal * 12,
    upcoming,
    trialEnding,
    currency: settings.defaultCurrency,
  };
}
