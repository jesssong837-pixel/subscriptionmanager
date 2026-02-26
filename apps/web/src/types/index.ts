// Re-export everything from the shared core types
// (inlined here for simpler web-only setup)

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
  firstDayOfMonth: number;
}

export type BillingCycleMeta = { label: string; monthlyFactor: number };

export const BILLING_CYCLES: Record<BillingCycle, BillingCycleMeta> = {
  weekly:    { label: 'Weekly',    monthlyFactor: 52 / 12 },
  monthly:   { label: 'Monthly',   monthlyFactor: 1 },
  quarterly: { label: 'Quarterly', monthlyFactor: 1 / 3 },
  yearly:    { label: 'Yearly',    monthlyFactor: 1 / 12 },
};

export type CategoryMeta = { label: string; color: string; emoji: string };

export const CATEGORIES: Record<Category, CategoryMeta> = {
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

export const POPULAR_SERVICES: Array<{
  name: string;
  color: string;
  category: Category;
  website: string;
}> = [
  // ── Streaming & Entertainment ──────────────────────────────────────────────
  { name: 'Netflix',                color: '#E50914', category: 'entertainment', website: 'netflix.com' },
  { name: 'Disney+',                color: '#113CCF', category: 'entertainment', website: 'disneyplus.com' },
  { name: 'HBO Max',                color: '#5822B4', category: 'entertainment', website: 'max.com' },
  { name: 'Hulu',                   color: '#1CE783', category: 'entertainment', website: 'hulu.com' },
  { name: 'Apple TV+',              color: '#555555', category: 'entertainment', website: 'tv.apple.com' },
  { name: 'YouTube Premium',        color: '#FF0000', category: 'entertainment', website: 'youtube.com' },
  { name: 'Paramount+',             color: '#0064FF', category: 'entertainment', website: 'paramountplus.com' },
  { name: 'Peacock',                color: '#E8C840', category: 'entertainment', website: 'peacocktv.com' },
  { name: 'Discovery+',             color: '#2175D9', category: 'entertainment', website: 'discoveryplus.com' },
  { name: 'Crunchyroll',            color: '#F47521', category: 'entertainment', website: 'crunchyroll.com' },
  { name: 'Funimation',             color: '#410099', category: 'entertainment', website: 'funimation.com' },
  { name: 'MUBI',                   color: '#001B35', category: 'entertainment', website: 'mubi.com' },
  { name: 'Plex',                   color: '#E5A00D', category: 'entertainment', website: 'plex.tv' },
  { name: 'Twitch',                 color: '#9146FF', category: 'entertainment', website: 'twitch.tv' },

  // ── Music ──────────────────────────────────────────────────────────────────
  { name: 'Spotify',                color: '#1DB954', category: 'entertainment', website: 'spotify.com' },
  { name: 'Apple Music',            color: '#FC3C44', category: 'entertainment', website: 'music.apple.com' },
  { name: 'Amazon Music',           color: '#00A8E0', category: 'entertainment', website: 'music.amazon.com' },
  { name: 'Tidal',                  color: '#000000', category: 'entertainment', website: 'tidal.com' },
  { name: 'Deezer',                 color: '#FEAA2D', category: 'entertainment', website: 'deezer.com' },
  { name: 'SoundCloud Go',          color: '#FF5500', category: 'entertainment', website: 'soundcloud.com' },
  { name: 'YouTube Music',          color: '#FF0000', category: 'entertainment', website: 'music.youtube.com' },

  // ── Gaming ─────────────────────────────────────────────────────────────────
  { name: 'PlayStation Plus',       color: '#003791', category: 'entertainment', website: 'playstation.com' },
  { name: 'Xbox Game Pass',         color: '#107C10', category: 'entertainment', website: 'xbox.com' },
  { name: 'Nintendo Switch Online', color: '#E4000F', category: 'entertainment', website: 'nintendo.com' },
  { name: 'EA Play',                color: '#F25B22', category: 'entertainment', website: 'ea.com' },
  { name: 'Apple Arcade',           color: '#0A0A0A', category: 'entertainment', website: 'apple.com' },
  { name: 'Humble Bundle',          color: '#CC2929', category: 'entertainment', website: 'humblebundle.com' },

  // ── AI Tools ───────────────────────────────────────────────────────────────
  { name: 'Claude Pro',             color: '#CC6B2B', category: 'productivity',  website: 'claude.ai' },
  { name: 'ChatGPT Plus',           color: '#10A37F', category: 'productivity',  website: 'chat.openai.com' },
  { name: 'GitHub Copilot',         color: '#24292E', category: 'productivity',  website: 'github.com' },
  { name: 'Midjourney',             color: '#000000', category: 'productivity',  website: 'midjourney.com' },
  { name: 'Perplexity Pro',         color: '#1FB8CD', category: 'productivity',  website: 'perplexity.ai' },
  { name: 'Cursor',                 color: '#000000', category: 'productivity',  website: 'cursor.com' },
  { name: 'Gemini Advanced',        color: '#4285F4', category: 'productivity',  website: 'gemini.google.com' },
  { name: 'Copilot Pro',            color: '#0078D4', category: 'productivity',  website: 'copilot.microsoft.com' },
  { name: 'Grammarly',              color: '#15C39A', category: 'productivity',  website: 'grammarly.com' },
  { name: 'Jasper',                 color: '#FF4F00', category: 'productivity',  website: 'jasper.ai' },

  // ── Productivity & Work ────────────────────────────────────────────────────
  { name: 'Adobe Creative Cloud',   color: '#FF0000', category: 'productivity',  website: 'adobe.com' },
  { name: 'Microsoft 365',          color: '#0078D4', category: 'productivity',  website: 'microsoft.com' },
  { name: 'Google Workspace',       color: '#4285F4', category: 'productivity',  website: 'workspace.google.com' },
  { name: 'Notion',                 color: '#000000', category: 'productivity',  website: 'notion.so' },
  { name: 'Slack',                  color: '#4A154B', category: 'productivity',  website: 'slack.com' },
  { name: 'Zoom',                   color: '#2D8CFF', category: 'productivity',  website: 'zoom.us' },
  { name: 'Figma',                  color: '#F24E1E', category: 'productivity',  website: 'figma.com' },
  { name: 'Canva',                  color: '#7D2AE8', category: 'productivity',  website: 'canva.com' },
  { name: 'Trello',                 color: '#0052CC', category: 'productivity',  website: 'trello.com' },
  { name: 'Asana',                  color: '#F06A6A', category: 'productivity',  website: 'asana.com' },
  { name: 'Monday.com',             color: '#F62B54', category: 'productivity',  website: 'monday.com' },
  { name: 'ClickUp',                color: '#7B68EE', category: 'productivity',  website: 'clickup.com' },
  { name: 'Linear',                 color: '#5E6AD2', category: 'productivity',  website: 'linear.app' },
  { name: 'Airtable',               color: '#FCB400', category: 'productivity',  website: 'airtable.com' },
  { name: 'Miro',                   color: '#FFD02F', category: 'productivity',  website: 'miro.com' },
  { name: 'Loom',                   color: '#625DF5', category: 'productivity',  website: 'loom.com' },
  { name: 'Calendly',               color: '#006BFF', category: 'productivity',  website: 'calendly.com' },
  { name: 'Zapier',                 color: '#FF4A00', category: 'productivity',  website: 'zapier.com' },
  { name: 'HubSpot',                color: '#FF7A59', category: 'productivity',  website: 'hubspot.com' },
  { name: 'Salesforce',             color: '#00A1E0', category: 'productivity',  website: 'salesforce.com' },
  { name: 'Webflow',                color: '#4353FF', category: 'productivity',  website: 'webflow.com' },
  { name: 'Framer',                 color: '#000000', category: 'productivity',  website: 'framer.com' },
  { name: 'LinkedIn Premium',       color: '#0A66C2', category: 'productivity',  website: 'linkedin.com' },

  // ── Developer Tools ────────────────────────────────────────────────────────
  { name: 'JetBrains',              color: '#000000', category: 'productivity',  website: 'jetbrains.com' },
  { name: 'Postman',                color: '#FF6C37', category: 'productivity',  website: 'postman.com' },
  { name: 'Vercel',                 color: '#000000', category: 'productivity',  website: 'vercel.com' },
  { name: 'Netlify',                color: '#00C7B7', category: 'productivity',  website: 'netlify.com' },
  { name: 'DigitalOcean',           color: '#0080FF', category: 'productivity',  website: 'digitalocean.com' },
  { name: 'Cloudflare',             color: '#F48120', category: 'productivity',  website: 'cloudflare.com' },
  { name: 'GitHub',                 color: '#24292E', category: 'productivity',  website: 'github.com' },
  { name: 'GitLab',                 color: '#FC6D26', category: 'productivity',  website: 'gitlab.com' },
  { name: 'Sentry',                 color: '#362D59', category: 'productivity',  website: 'sentry.io' },
  { name: 'Datadog',                color: '#632CA6', category: 'productivity',  website: 'datadoghq.com' },
  { name: 'Tailscale',              color: '#242424', category: 'utilities',     website: 'tailscale.com' },

  // ── Storage & Cloud ────────────────────────────────────────────────────────
  { name: 'iCloud+',                color: '#3693F3', category: 'storage',       website: 'icloud.com' },
  { name: 'Google One',             color: '#4285F4', category: 'storage',       website: 'one.google.com' },
  { name: 'Dropbox',                color: '#0061FF', category: 'storage',       website: 'dropbox.com' },
  { name: 'OneDrive',               color: '#0078D4', category: 'storage',       website: 'onedrive.live.com' },
  { name: 'Box',                    color: '#0061D5', category: 'storage',       website: 'box.com' },
  { name: 'Backblaze',              color: '#E42222', category: 'storage',       website: 'backblaze.com' },
  { name: 'pCloud',                 color: '#3F8AE0', category: 'storage',       website: 'pcloud.com' },
  { name: 'Amazon Prime',           color: '#00A8E0', category: 'shopping',      website: 'amazon.com' },

  // ── Security & VPN ─────────────────────────────────────────────────────────
  { name: '1Password',              color: '#0094F5', category: 'utilities',     website: '1password.com' },
  { name: 'Bitwarden',              color: '#175DDC', category: 'utilities',     website: 'bitwarden.com' },
  { name: 'LastPass',               color: '#DC0000', category: 'utilities',     website: 'lastpass.com' },
  { name: 'Dashlane',               color: '#1C4F9C', category: 'utilities',     website: 'dashlane.com' },
  { name: 'NordVPN',                color: '#4687FF', category: 'utilities',     website: 'nordvpn.com' },
  { name: 'ExpressVPN',             color: '#DA3940', category: 'utilities',     website: 'expressvpn.com' },
  { name: 'Surfshark',              color: '#1EAAAC', category: 'utilities',     website: 'surfshark.com' },
  { name: 'ProtonVPN',              color: '#8549FF', category: 'utilities',     website: 'protonvpn.com' },
  { name: 'Malwarebytes',           color: '#00A2E9', category: 'utilities',     website: 'malwarebytes.com' },
  { name: 'Bitdefender',            color: '#ED1C24', category: 'utilities',     website: 'bitdefender.com' },

  // ── Communication ──────────────────────────────────────────────────────────
  { name: 'Discord Nitro',          color: '#5865F2', category: 'entertainment', website: 'discord.com' },
  { name: 'Telegram Premium',       color: '#26A5E4', category: 'utilities',     website: 'telegram.org' },

  // ── Education ──────────────────────────────────────────────────────────────
  { name: 'Duolingo',               color: '#58CC02', category: 'education',     website: 'duolingo.com' },
  { name: 'Coursera Plus',          color: '#0056D2', category: 'education',     website: 'coursera.org' },
  { name: 'Skillshare',             color: '#00C4CC', category: 'education',     website: 'skillshare.com' },
  { name: 'MasterClass',            color: '#1C1C1C', category: 'education',     website: 'masterclass.com' },
  { name: 'Pluralsight',            color: '#F15B2A', category: 'education',     website: 'pluralsight.com' },
  { name: 'LinkedIn Learning',      color: '#0A66C2', category: 'education',     website: 'linkedin.com/learning' },
  { name: 'Brilliant',              color: '#F97316', category: 'education',     website: 'brilliant.org' },
  { name: 'Codecademy',             color: '#1F4056', category: 'education',     website: 'codecademy.com' },
  { name: 'DataCamp',               color: '#3AC1EF', category: 'education',     website: 'datacamp.com' },
  { name: 'Udemy',                  color: '#A435F0', category: 'education',     website: 'udemy.com' },
  { name: 'O\'Reilly',              color: '#D3002D', category: 'education',     website: 'oreilly.com' },
  { name: 'Frontend Masters',       color: '#C02D28', category: 'education',     website: 'frontendmasters.com' },
  { name: 'Rosetta Stone',          color: '#0098DB', category: 'education',     website: 'rosettastone.com' },

  // ── Health & Fitness ───────────────────────────────────────────────────────
  { name: 'Headspace',              color: '#F47D31', category: 'health',        website: 'headspace.com' },
  { name: 'Calm',                   color: '#4169E1', category: 'health',        website: 'calm.com' },
  { name: 'Peloton',                color: '#E01F2D', category: 'health',        website: 'onepeloton.com' },
  { name: 'MyFitnessPal',           color: '#0065FF', category: 'health',        website: 'myfitnesspal.com' },
  { name: 'Strava',                 color: '#FC4C02', category: 'health',        website: 'strava.com' },
  { name: 'Whoop',                  color: '#000000', category: 'health',        website: 'whoop.com' },
  { name: 'Noom',                   color: '#52B65C', category: 'health',        website: 'noom.com' },
  { name: 'BetterHelp',             color: '#5C8BFF', category: 'health',        website: 'betterhelp.com' },

  // ── News & Reading ─────────────────────────────────────────────────────────
  { name: 'The New York Times',     color: '#000000', category: 'news',          website: 'nytimes.com' },
  { name: 'The Wall Street Journal',color: '#004C97', category: 'news',          website: 'wsj.com' },
  { name: 'Bloomberg',              color: '#000000', category: 'news',          website: 'bloomberg.com' },
  { name: 'The Economist',          color: '#E3120B', category: 'news',          website: 'economist.com' },
  { name: 'The Washington Post',    color: '#000000', category: 'news',          website: 'washingtonpost.com' },
  { name: 'Medium',                 color: '#000000', category: 'news',          website: 'medium.com' },
  { name: 'Substack',               color: '#FF6719', category: 'news',          website: 'substack.com' },
  { name: 'Scribd',                 color: '#1E7B85', category: 'news',          website: 'scribd.com' },
  { name: 'Kindle Unlimited',       color: '#FF9900', category: 'news',          website: 'amazon.com' },
  { name: 'Audible',                color: '#FF9900', category: 'education',     website: 'audible.com' },

  // ── Finance ────────────────────────────────────────────────────────────────
  { name: 'YNAB',                   color: '#6DBE45', category: 'finance',       website: 'ynab.com' },
  { name: 'QuickBooks',             color: '#2CA01C', category: 'finance',       website: 'quickbooks.intuit.com' },
  { name: 'FreshBooks',             color: '#1DCAD4', category: 'finance',       website: 'freshbooks.com' },

  // ── Shopping & Lifestyle ───────────────────────────────────────────────────
  { name: 'Costco',                 color: '#005DAA', category: 'shopping',      website: 'costco.com' },
  { name: 'DoorDash DashPass',      color: '#FF3008', category: 'shopping',      website: 'doordash.com' },
  { name: 'Uber One',               color: '#000000', category: 'shopping',      website: 'uber.com' },
  { name: 'Instacart+',             color: '#43B02A', category: 'shopping',      website: 'instacart.com' },
];

// ── Utilities ────────────────────────────────────────────────────────────────

export function toMonthlyAmount(amount: number, cycle: BillingCycle): number {
  return amount * BILLING_CYCLES[cycle].monthlyFactor;
}

export function toYearlyAmount(amount: number, cycle: BillingCycle): number {
  return toMonthlyAmount(amount, cycle) * 12;
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = currency?.symbol ?? currencyCode;
  if (Math.abs(amount) >= 1000) {
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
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
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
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

export const DEFAULT_SETTINGS: Settings = {
  defaultCurrency: 'AUD',
  theme: 'system',
  firstDayOfMonth: 1,
};

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

export const SAMPLE_SUBSCRIPTIONS: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Netflix',
    amount: 15.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: daysFromNow(8),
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
    nextBillingDate: daysFromNow(3),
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
    nextBillingDate: daysFromNow(15),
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
    nextBillingDate: daysFromNow(21),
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
    nextBillingDate: daysFromNow(1),
    category: 'storage',
    color: '#3693F3',
    website: 'icloud.com',
    isActive: true,
    isTrial: false,
  },
  {
    name: 'Duolingo',
    amount: 6.99,
    currency: 'AUD',
    billingCycle: 'monthly',
    nextBillingDate: daysFromNow(5),
    category: 'education',
    color: '#58CC02',
    website: 'duolingo.com',
    isActive: true,
    isTrial: true,
    trialEndDate: daysFromNow(5),
  },
];
