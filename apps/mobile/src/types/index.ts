// Shared types (mirrored from web app)

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type Category = string;

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  firstBillingDate?: string;
  category: Category;
  color: string;
  website?: string;
  notes?: string;
  isActive: boolean;
  isTrial: boolean;
  trialEndDate?: string;
  reminderDays?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  defaultCurrency: string;
  theme: 'light' | 'dark' | 'system';
}

export const BILLING_CYCLES: Record<BillingCycle, { label: string; monthlyFactor: number }> = {
  weekly:    { label: 'Weekly',    monthlyFactor: 52 / 12 },
  monthly:   { label: 'Monthly',   monthlyFactor: 1 },
  quarterly: { label: 'Quarterly', monthlyFactor: 1 / 3 },
  yearly:    { label: 'Yearly',    monthlyFactor: 1 / 12 },
};

export const CATEGORIES: Record<Category, { label: string; color: string; emoji: string }> = {
  entertainment: { label: 'Entertainment', color: '#8B5CF6', emoji: '🎬' },
  productivity:  { label: 'Productivity',  color: '#3B82F6', emoji: '💼' },
  health:        { label: 'Health',        color: '#10B981', emoji: '🏃' },
  education:     { label: 'Education',     color: '#F59E0B', emoji: '📚' },
  finance:       { label: 'Finance',       color: '#06B6D4', emoji: '💰' },
  shopping:      { label: 'Shopping',      color: '#EC4899', emoji: '🛍️' },
  storage:       { label: 'Storage',       color: '#6B7280', emoji: '☁️' },
  news:          { label: 'News & Media',  color: '#EF4444', emoji: '📰' },
  utilities:     { label: 'Utilities',     color: '#84CC16', emoji: '⚡' },
  other:         { label: 'Other',         color: '#9CA3AF', emoji: '📦' },
};

export const CURRENCIES = [
  { code: 'USD', symbol: '$',    name: 'US Dollar' },
  { code: 'EUR', symbol: '€',    name: 'Euro' },
  { code: 'GBP', symbol: '£',    name: 'British Pound' },
  { code: 'JPY', symbol: '¥',    name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'CA$',  name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$',   name: 'Australian Dollar' },
  { code: 'CNY', symbol: '¥',    name: 'Chinese Yuan' },
  { code: 'INR', symbol: '₹',    name: 'Indian Rupee' },
  { code: 'BRL', symbol: 'R$',   name: 'Brazilian Real' },
  { code: 'KRW', symbol: '₩',    name: 'South Korean Won' },
  { code: 'SGD', symbol: 'S$',   name: 'Singapore Dollar' },
  { code: 'HKD', symbol: 'HK$',  name: 'Hong Kong Dollar' },
  { code: 'TWD', symbol: 'NT$',  name: 'New Taiwan Dollar' },
  { code: 'MYR', symbol: 'RM',   name: 'Malaysian Ringgit' },
];

export const POPULAR_SERVICES: Array<{ name: string; color: string; category: Category }> = [
  { name: 'Netflix',              color: '#E50914', category: 'entertainment' },
  { name: 'Spotify',              color: '#1DB954', category: 'entertainment' },
  { name: 'Disney+',              color: '#113CCF', category: 'entertainment' },
  { name: 'YouTube Premium',      color: '#FF0000', category: 'entertainment' },
  { name: 'Apple TV+',            color: '#555555', category: 'entertainment' },
  { name: 'Amazon Prime',         color: '#00A8E0', category: 'shopping' },
  { name: 'HBO Max',              color: '#5822B4', category: 'entertainment' },
  { name: 'Adobe Creative Cloud', color: '#FF0000', category: 'productivity' },
  { name: 'Microsoft 365',        color: '#0078D4', category: 'productivity' },
  { name: 'Notion',               color: '#000000', category: 'productivity' },
  { name: 'ChatGPT Plus',         color: '#10A37F', category: 'productivity' },
  { name: 'Claude Pro',           color: '#CC6B2B', category: 'productivity' },
  { name: 'iCloud+',              color: '#3693F3', category: 'storage' },
  { name: 'Google One',           color: '#4285F4', category: 'storage' },
  { name: 'Dropbox',              color: '#0061FF', category: 'storage' },
  { name: 'Duolingo',             color: '#58CC02', category: 'education' },
  { name: 'Headspace',            color: '#F47D31', category: 'health' },
  { name: 'PlayStation Plus',     color: '#003791', category: 'entertainment' },
  { name: 'Xbox Game Pass',       color: '#107C10', category: 'entertainment' },
  { name: 'NordVPN',              color: '#4687FF', category: 'utilities' },
];

export const DEFAULT_SETTINGS: Settings = {
  defaultCurrency: 'AUD',
  theme: 'system',
};

export function toMonthlyAmount(amount: number, cycle: BillingCycle): number {
  return amount * BILLING_CYCLES[cycle].monthlyFactor;
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = currency?.symbol ?? currencyCode;
  return `${symbol}${amount.toFixed(2)}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getServiceInitials(name: string): string {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export function getNextBillingDate(fromDate: string, cycle: BillingCycle): string {
  const date = new Date(fromDate);
  const now = new Date();
  const next = new Date(date);

  const advance = () => {
    if (cycle === 'weekly')    next.setDate(next.getDate() + 7);
    if (cycle === 'monthly')   next.setMonth(next.getMonth() + 1);
    if (cycle === 'quarterly') next.setMonth(next.getMonth() + 3);
    if (cycle === 'yearly')    next.setFullYear(next.getFullYear() + 1);
  };

  while (next <= now) advance();
  return next.toISOString().split('T')[0];
}

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

export const SAMPLE_SUBSCRIPTIONS: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Netflix',  amount: 15.99, currency: 'AUD', billingCycle: 'monthly', nextBillingDate: daysFromNow(8),  category: 'entertainment', color: '#E50914', isActive: true, isTrial: false },
  { name: 'Spotify',  amount: 9.99,  currency: 'AUD', billingCycle: 'monthly', nextBillingDate: daysFromNow(3),  category: 'entertainment', color: '#1DB954', isActive: true, isTrial: false },
  { name: 'iCloud+',  amount: 2.99,  currency: 'AUD', billingCycle: 'monthly', nextBillingDate: daysFromNow(1),  category: 'storage',       color: '#3693F3', isActive: true, isTrial: false },
  { name: 'Duolingo', amount: 6.99,  currency: 'AUD', billingCycle: 'monthly', nextBillingDate: daysFromNow(5),  category: 'education',     color: '#58CC02', isActive: true, isTrial: true, trialEndDate: daysFromNow(5) },
];
