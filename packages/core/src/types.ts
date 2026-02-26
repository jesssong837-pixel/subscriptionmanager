export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type Category =
  | 'entertainment'
  | 'productivity'
  | 'health'
  | 'education'
  | 'finance'
  | 'shopping'
  | 'storage'
  | 'news'
  | 'utilities'
  | 'other';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string; // ISO date
  category: Category;
  color: string; // hex
  website?: string;
  notes?: string;
  isActive: boolean;
  isTrial: boolean;
  trialEndDate?: string; // ISO date
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  defaultCurrency: string;
  theme: 'light' | 'dark' | 'system';
  firstDayOfMonth: number; // 1–28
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
  { code: 'MXN', symbol: 'MX$',  name: 'Mexican Peso' },
  { code: 'BRL', symbol: 'R$',   name: 'Brazilian Real' },
  { code: 'KRW', symbol: '₩',    name: 'South Korean Won' },
  { code: 'SGD', symbol: 'S$',   name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'Fr',   name: 'Swiss Franc' },
  { code: 'SEK', symbol: 'kr',   name: 'Swedish Krona' },
  { code: 'HKD', symbol: 'HK$',  name: 'Hong Kong Dollar' },
  { code: 'TWD', symbol: 'NT$',  name: 'New Taiwan Dollar' },
  { code: 'MYR', symbol: 'RM',   name: 'Malaysian Ringgit' },
  { code: 'NZD', symbol: 'NZ$',  name: 'New Zealand Dollar' },
];

export const POPULAR_SERVICES: Array<{ name: string; color: string; category: Category; website: string }> = [
  { name: 'Netflix',              color: '#E50914', category: 'entertainment', website: 'netflix.com' },
  { name: 'Spotify',              color: '#1DB954', category: 'entertainment', website: 'spotify.com' },
  { name: 'Disney+',              color: '#113CCF', category: 'entertainment', website: 'disneyplus.com' },
  { name: 'Apple TV+',            color: '#555555', category: 'entertainment', website: 'tv.apple.com' },
  { name: 'YouTube Premium',      color: '#FF0000', category: 'entertainment', website: 'youtube.com' },
  { name: 'HBO Max',              color: '#5822B4', category: 'entertainment', website: 'max.com' },
  { name: 'Hulu',                 color: '#1CE783', category: 'entertainment', website: 'hulu.com' },
  { name: 'Amazon Prime',         color: '#00A8E0', category: 'shopping',      website: 'amazon.com' },
  { name: 'Apple Music',          color: '#FC3C44', category: 'entertainment', website: 'music.apple.com' },
  { name: 'Tidal',                color: '#000000', category: 'entertainment', website: 'tidal.com' },
  { name: 'Paramount+',           color: '#0064FF', category: 'entertainment', website: 'paramountplus.com' },
  { name: 'Crunchyroll',          color: '#F47521', category: 'entertainment', website: 'crunchyroll.com' },
  { name: 'Twitch',               color: '#9146FF', category: 'entertainment', website: 'twitch.tv' },
  { name: 'Adobe Creative Cloud', color: '#FF0000', category: 'productivity',  website: 'adobe.com' },
  { name: 'Microsoft 365',        color: '#0078D4', category: 'productivity',  website: 'microsoft.com' },
  { name: 'Google Workspace',     color: '#4285F4', category: 'productivity',  website: 'workspace.google.com' },
  { name: 'Notion',               color: '#000000', category: 'productivity',  website: 'notion.so' },
  { name: 'Slack',                color: '#4A154B', category: 'productivity',  website: 'slack.com' },
  { name: 'Zoom',                 color: '#2D8CFF', category: 'productivity',  website: 'zoom.us' },
  { name: 'ChatGPT Plus',         color: '#10A37F', category: 'productivity',  website: 'chat.openai.com' },
  { name: 'Claude Pro',           color: '#CC6B2B', category: 'productivity',  website: 'claude.ai' },
  { name: 'GitHub Copilot',       color: '#24292E', category: 'productivity',  website: 'github.com' },
  { name: 'Figma',                color: '#F24E1E', category: 'productivity',  website: 'figma.com' },
  { name: '1Password',            color: '#0094F5', category: 'utilities',     website: '1password.com' },
  { name: 'NordVPN',              color: '#4687FF', category: 'utilities',     website: 'nordvpn.com' },
  { name: 'Dropbox',              color: '#0061FF', category: 'storage',       website: 'dropbox.com' },
  { name: 'iCloud+',              color: '#3693F3', category: 'storage',       website: 'icloud.com' },
  { name: 'Google One',           color: '#4285F4', category: 'storage',       website: 'one.google.com' },
  { name: 'PlayStation Plus',     color: '#003791', category: 'entertainment', website: 'playstation.com' },
  { name: 'Xbox Game Pass',       color: '#107C10', category: 'entertainment', website: 'xbox.com' },
  { name: 'Nintendo Switch Online', color: '#E4000F', category: 'entertainment', website: 'nintendo.com' },
  { name: 'Duolingo',             color: '#58CC02', category: 'education',     website: 'duolingo.com' },
  { name: 'Coursera Plus',        color: '#0056D2', category: 'education',     website: 'coursera.org' },
  { name: 'Headspace',            color: '#F47D31', category: 'health',        website: 'headspace.com' },
  { name: 'Calm',                 color: '#4169E1', category: 'health',        website: 'calm.com' },
  { name: 'LinkedIn Premium',     color: '#0A66C2', category: 'productivity',  website: 'linkedin.com' },
  { name: 'The New York Times',   color: '#000000', category: 'news',          website: 'nytimes.com' },
  { name: 'The Washington Post',  color: '#231F20', category: 'news',          website: 'washingtonpost.com' },
  { name: 'Medium',               color: '#000000', category: 'news',          website: 'medium.com' },
];

export function toMonthlyAmount(amount: number, cycle: BillingCycle): number {
  return amount * BILLING_CYCLES[cycle].monthlyFactor;
}

export function toYearlyAmount(amount: number, cycle: BillingCycle): number {
  return toMonthlyAmount(amount, cycle) * 12;
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = CURRENCIES.find(c => c.code === currencyCode);
  const symbol = currency?.symbol ?? currencyCode;
  return `${symbol}${amount.toFixed(2)}`;
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function getNextBillingDate(lastBillingDate: string, cycle: BillingCycle): string {
  const date = new Date(lastBillingDate);
  const now = new Date();
  let next = new Date(date);

  const incrementMap: Record<BillingCycle, () => void> = {
    weekly:    () => { next.setDate(next.getDate() + 7); },
    monthly:   () => { next.setMonth(next.getMonth() + 1); },
    quarterly: () => { next.setMonth(next.getMonth() + 3); },
    yearly:    () => { next.setFullYear(next.getFullYear() + 1); },
  };

  while (next <= now) {
    incrementMap[cycle]();
  }
  return next.toISOString().split('T')[0];
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const DEFAULT_SETTINGS: Settings = {
  defaultCurrency: 'USD',
  theme: 'system',
  firstDayOfMonth: 1,
};

export const SAMPLE_SUBSCRIPTIONS: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Netflix',
    amount: 15.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: (() => { const d = new Date(); d.setDate(d.getDate() + 8); return d.toISOString().split('T')[0]; })(),
    category: 'entertainment',
    color: '#E50914',
    website: 'netflix.com',
    isActive: true,
    isTrial: false,
  },
  {
    name: 'Spotify',
    amount: 9.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: (() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.toISOString().split('T')[0]; })(),
    category: 'entertainment',
    color: '#1DB954',
    website: 'spotify.com',
    isActive: true,
    isTrial: false,
  },
  {
    name: 'Adobe Creative Cloud',
    amount: 54.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: (() => { const d = new Date(); d.setDate(d.getDate() + 15); return d.toISOString().split('T')[0]; })(),
    category: 'productivity',
    color: '#FF0000',
    website: 'adobe.com',
    isActive: true,
    isTrial: false,
  },
  {
    name: 'GitHub Copilot',
    amount: 10,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: (() => { const d = new Date(); d.setDate(d.getDate() + 21); return d.toISOString().split('T')[0]; })(),
    category: 'productivity',
    color: '#24292E',
    website: 'github.com',
    isActive: true,
    isTrial: false,
  },
  {
    name: 'iCloud+',
    amount: 2.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; })(),
    category: 'storage',
    color: '#3693F3',
    website: 'icloud.com',
    isActive: true,
    isTrial: false,
  },
];
