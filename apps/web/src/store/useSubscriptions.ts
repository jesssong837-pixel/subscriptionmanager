import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Subscription,
  Settings,
  CategoryMeta,
  CATEGORIES,
  DEFAULT_SETTINGS,
  SAMPLE_SUBSCRIPTIONS,
  generateId,
  toMonthlyAmount,
  daysUntil,
} from '../types';

export type CustomService = { name: string; color: string; website: string; category: string };

interface SubscriptionStore {
  subscriptions: Subscription[];
  settings: Settings;
  hasLoadedSamples: boolean;
  customCategories: Record<string, CategoryMeta>;
  hiddenCategories: string[];
  customServices: CustomService[];

  addSubscription: (sub: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSubscription: (id: string, updates: Partial<Omit<Subscription, 'id' | 'createdAt'>>) => void;
  deleteSubscription: (id: string) => void;
  toggleActive: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  loadSampleData: () => void;
  clearAll: () => void;
  addCategory: (key: string, meta: CategoryMeta) => void;
  removeCategory: (key: string) => void;
  restoreCategory: (key: string) => void;
  updateCategory: (key: string, meta: Partial<CategoryMeta>) => void;
  addCustomService: (service: CustomService) => void;
  removeCustomService: (name: string) => void;
}

export const useSubscriptions = create<SubscriptionStore>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      settings: DEFAULT_SETTINGS,
      hasLoadedSamples: false,
      customCategories: {},
      hiddenCategories: [],
      customServices: [],

      addSubscription: (sub) => {
        const now = new Date().toISOString();
        const newSub: Subscription = { ...sub, id: generateId(), createdAt: now, updatedAt: now };
        set((state) => ({ subscriptions: [...state.subscriptions, newSub] }));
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

      addCategory: (key, meta) =>
        set((state) => ({ customCategories: { ...state.customCategories, [key]: meta } })),

      removeCategory: (key) =>
        set((state) => {
          if (CATEGORIES[key] !== undefined) {
            // Built-in: hide it
            return { hiddenCategories: [...state.hiddenCategories, key] };
          }
          // Custom: delete it
          const { [key]: _removed, ...rest } = state.customCategories;
          return { customCategories: rest };
        }),

      restoreCategory: (key) =>
        set((state) => ({ hiddenCategories: state.hiddenCategories.filter((k) => k !== key) })),

      updateCategory: (key, meta) =>
        set((state) => ({
          customCategories: {
            ...state.customCategories,
            [key]: { ...state.customCategories[key], ...meta },
          },
        })),

      addCustomService: (service) =>
        set((state) => {
          const exists = state.customServices.some(
            (s) => s.name.toLowerCase() === service.name.toLowerCase()
          );
          if (exists) return state;
          return { customServices: [...state.customServices, service] };
        }),

      removeCustomService: (name) =>
        set((state) => ({
          customServices: state.customServices.filter((s) => s.name !== name),
        })),
    }),
    { name: 'subtrack-store' }
  )
);

// ── Derived selectors ─────────────────────────────────────────────────────────

export function useCategories(): Record<string, CategoryMeta> {
  const { customCategories, hiddenCategories } = useSubscriptions();
  const result: Record<string, CategoryMeta> = {};
  for (const [key, meta] of Object.entries(CATEGORIES)) {
    if (!hiddenCategories.includes(key)) result[key] = meta;
  }
  return { ...result, ...customCategories };
}


export function useStats() {
  const { subscriptions, settings } = useSubscriptions();
  const active = subscriptions.filter((s) => s.isActive);

  const monthlyTotal = active.reduce(
    (sum, s) => sum + toMonthlyAmount(s.amount, s.billingCycle),
    0
  );

  const upcoming = active
    .filter((s) => {
      const d = daysUntil(s.nextBillingDate);
      return d >= 0 && d <= 30;
    })
    .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime());

  const trialEnding = active.filter((s) => {
    if (!s.isTrial || !s.trialEndDate) return false;
    const d = daysUntil(s.trialEndDate);
    return d >= 0 && d <= 7;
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
