import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(
  isValidHttpUrl(rawUrl) && rawAnonKey && rawAnonKey.trim().length > 20
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl!.trim(), rawAnonKey!.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Validates external affiliate URLs to prevent javascript:/data: injection.
 */
export function sanitizeExternalUrl(url: string, fallback = 'https://vista-media.example'): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL falls through
  }
  return fallback;
}

/**
 * Validates image URLs allowing safe https/http URLs or root-relative local assets.
 */
export function sanitizeImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/') || trimmed.startsWith('/images/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ============================================================================
// Database Record Types
// ============================================================================

export type ArticleCategory =
  | 'Markets'
  | 'Regulation'
  | 'Infrastructure'
  | 'Research'
  | 'Reviews';

export interface DbArticle {
  id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  image_caption?: string | null;
  author: string;
  read_time: string;
  is_featured: boolean;
  is_published: boolean;
  published_at: string;
  updated_at: string;
}

export type ReferralDbCategory =
  | 'OTC Desks'
  | 'Spot Exchanges'
  | 'Derivatives'
  | 'Custody';

export interface DbReferralCode {
  id: string;
  exchange_name: string;
  slug: string;
  code: string;
  bonus_text: string;
  fee_discount: number;
  category: ReferralDbCategory;
  headline: string;
  description: string;
  min_deposit: string;
  eligibility: string;
  max_bonus_usd: number;
  affiliate_url: string;
  valid_until: string; // YYYY-MM-DD
  is_active: boolean;
  is_featured: boolean;
  clicks_count: number;
}

export interface DbTradingCondition {
  label: string;
  value: string;
}

export interface DbOtcDesk {
  id: string;
  name: string;
  slug: string;
  rank: number;
  monogram: string;
  accent_bg: string;
  tagline: string;
  best_for: string;
  founded: number;
  headquarters: string;
  supported_cryptos: number;
  supported_cryptos_label: string;
  fees_spread: string;
  spread_bps_sort: number;
  min_trade: string;
  min_trade_usd_sort: number;
  settlement_speed: string;
  regulation: string;
  summary: string;
  detailed_review: string[];
  pros: string[];
  cons: string[];
  trading_conditions: DbTradingCondition[];
  affiliate_url: string;
  referral_code_id?: string | null;
}
