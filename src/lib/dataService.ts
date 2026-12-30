import {
  NEWS_ARTICLES,
  OTC_PLATFORMS,
  REFERRAL_OFFERS,
} from '../data/content';
import {
  DbArticle,
  DbOtcDesk,
  DbReferralCode,
  isSupabaseConfigured,
  sanitizeExternalUrl,
  sanitizeImageUrl,
  slugify,
  supabase,
} from './supabase';

const LS_ARTICLES = 'vista_cms_articles_v1';
const LS_REFERRALS = 'vista_cms_referrals_v1';
const LS_DESKS = 'vista_cms_desks_v1';

// Seed defaults derived from existing rich mock content
const DEFAULT_SEED_CLICKS: Record<string, number> = {
  'ref-kraken': 148,
  'ref-coinbase': 94,
  'ref-binance': 212,
  'ref-bitgo': 63,
  'ref-bybit': 176,
  'ref-okx': 89,
  'ref-gemini': 81,
  'ref-anchorage': 42,
};

function parseDateIso(dateStr: string, fallback = '2026-12-20T09:00:00Z'): string {
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return fallback;
  return new Date(parsed).toISOString();
}

function parseYmd(dateStr: string, fallback = '2027-06-30'): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return fallback;
  return new Date(parsed).toISOString().slice(0, 10);
}

export function getSeedArticles(): DbArticle[] {
  return NEWS_ARTICLES.map((n) => ({
    id: n.id,
    slug: slugify(n.id),
    title: n.title,
    category: n.category,
    excerpt: n.excerpt,
    content: n.body.join('\n\n'),
    cover_image: n.image ?? null,
    image_caption: n.imageCaption ?? null,
    author: n.author,
    read_time: n.readTime,
    is_featured: Boolean(n.featured),
    is_published: true,
    published_at: parseDateIso(n.date),
    updated_at: parseDateIso(n.date),
  }));
}

export function getSeedReferrals(): DbReferralCode[] {
  return REFERRAL_OFFERS.map((r) => ({
    id: r.id,
    exchange_name: r.platform,
    slug: slugify(r.platform),
    code: r.code,
    bonus_text: r.discountBadge,
    fee_discount: r.feeDiscountPercent,
    category: r.category,
    headline: r.headline,
    description: r.description,
    min_deposit: r.minDeposit,
    eligibility: r.eligibility,
    max_bonus_usd: r.maxBonusUsd,
    affiliate_url: r.affiliateUrl,
    valid_until: r.expirySort || parseYmd(r.validUntil),
    is_active: true,
    is_featured: r.featured,
    clicks_count: DEFAULT_SEED_CLICKS[r.id] ?? 35,
  }));
}

export function getSeedDesks(): DbOtcDesk[] {
  const refByCode = new Map(getSeedReferrals().map((r) => [r.code, r.id]));
  return OTC_PLATFORMS.map((p) => ({
    id: p.id,
    name: p.name,
    slug: slugify(p.id),
    rank: p.rank,
    monogram: p.monogram,
    accent_bg: p.accentBg,
    tagline: p.tagline,
    best_for: p.bestFor,
    founded: p.founded,
    headquarters: p.headquarters,
    supported_cryptos: p.supportedCryptos,
    supported_cryptos_label: p.supportedCryptosLabel,
    fees_spread: p.feeSpread,
    spread_bps_sort: p.spreadBpsSort,
    min_trade: p.minTrade,
    min_trade_usd_sort: p.minTradeUsdSort,
    settlement_speed: p.settlementSpeed,
    regulation: p.regulation,
    summary: p.summary,
    detailed_review: p.detailedReview,
    pros: p.pros,
    cons: p.cons,
    trading_conditions: p.tradingConditions,
    affiliate_url: p.affiliateUrl,
    referral_code_id: p.offer ? refByCode.get(p.offer.code) ?? null : null,
  }));
}

function readLocal<T>(key: string, seedFn: () => T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // ignore storage parse failures
  }
  const seed = seedFn();
  writeLocal(key, seed);
  return seed;
}

function writeLocal<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

function genId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Formatting helpers for public UI display
export function formatDisplayDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Date(parsed).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getMonogram(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'VT';
}

// ============================================================================
// Fetchers (Supabase live with seamless fallback to local mock data)
// ============================================================================

export async function fetchArticles(options?: {
  includeUnpublished?: boolean;
}): Promise<DbArticle[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('articles')
        .select('*')
        .order('published_at', { ascending: false });
      if (!options?.includeUnpublished) {
        query = query.eq('is_published', true);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as DbArticle[];
      }
      if (!error && options?.includeUnpublished && data) {
        return data as DbArticle[];
      }
    } catch {
      // Fall back gracefully
    }
  }
  const items = readLocal<DbArticle>(LS_ARTICLES, getSeedArticles);
  return options?.includeUnpublished
    ? items
    : items.filter((a) => a.is_published);
}

export async function fetchReferralCodes(options?: {
  includeInactive?: boolean;
}): Promise<DbReferralCode[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('referral_codes')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('max_bonus_usd', { ascending: false });
      if (!options?.includeInactive) {
        query = query.eq('is_active', true);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as DbReferralCode[];
      }
      if (!error && options?.includeInactive && data) {
        return data as DbReferralCode[];
      }
    } catch {
      // Fall back gracefully
    }
  }
  const items = readLocal<DbReferralCode>(LS_REFERRALS, getSeedReferrals);
  return options?.includeInactive
    ? items
    : items.filter((r) => r.is_active);
}

export async function fetchOtcDesks(): Promise<DbOtcDesk[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('otc_desks')
        .select('*')
        .order('rank', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as DbOtcDesk[];
      }
    } catch {
      // Fall back gracefully
    }
  }
  return [...readLocal<DbOtcDesk>(LS_DESKS, getSeedDesks)].sort(
    (a, b) => a.rank - b.rank
  );
}

// ============================================================================
// Mutations — Articles
// ============================================================================

export async function upsertArticle(
  article: Omit<DbArticle, 'id' | 'updated_at'> & { id?: string }
): Promise<DbArticle> {
  const safeArticle = {
    slug: slugify(article.slug || article.title) || genId('article'),
    title: article.title.trim(),
    category: article.category,
    excerpt: article.excerpt.trim(),
    content: article.content.trim(),
    cover_image: sanitizeImageUrl(article.cover_image) ?? null,
    image_caption: article.image_caption?.trim() || null,
    author: article.author.trim() || 'Vista Editorial Team',
    read_time: article.read_time.trim() || '4 min read',
    is_featured: Boolean(article.is_featured),
    is_published: Boolean(article.is_published),
    published_at: article.published_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const payload = article.id ? { id: article.id, ...safeArticle } : safeArticle;
    const { data, error } = await supabase
      .from('articles')
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as DbArticle;
  }

  const list = readLocal<DbArticle>(LS_ARTICLES, getSeedArticles);
  if (article.id) {
    const idx = list.findIndex((item) => item.id === article.id);
    const updated: DbArticle = { id: article.id, ...safeArticle };
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }
    writeLocal(LS_ARTICLES, list);
    return updated;
  }

  const created: DbArticle = { id: genId('art'), ...safeArticle };
  list.unshift(created);
  writeLocal(LS_ARTICLES, list);
  return created;
}

export async function deleteArticle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<DbArticle>(LS_ARTICLES, getSeedArticles).filter(
    (item) => item.id !== id
  );
  writeLocal(LS_ARTICLES, list);
}

// ============================================================================
// Mutations — Referral Codes
// ============================================================================

export async function upsertReferralCode(
  offer: Omit<DbReferralCode, 'id'> & { id?: string }
): Promise<DbReferralCode> {
  const safeOffer = {
    exchange_name: offer.exchange_name.trim(),
    slug: slugify(offer.slug || offer.exchange_name) || genId('ref'),
    code: offer.code.trim().toUpperCase(),
    bonus_text: offer.bonus_text.trim(),
    fee_discount: Number(offer.fee_discount) || 0,
    category: offer.category,
    headline: offer.headline.trim(),
    description: offer.description.trim(),
    min_deposit: offer.min_deposit.trim() || '$0',
    eligibility: offer.eligibility.trim() || 'New verified accounts',
    max_bonus_usd: Math.max(0, Number(offer.max_bonus_usd) || 0),
    affiliate_url: sanitizeExternalUrl(offer.affiliate_url),
    valid_until: parseYmd(offer.valid_until),
    is_active: Boolean(offer.is_active),
    is_featured: Boolean(offer.is_featured),
    clicks_count: Math.max(0, Number(offer.clicks_count) || 0),
  };

  if (isSupabaseConfigured && supabase) {
    const payload = offer.id ? { id: offer.id, ...safeOffer } : safeOffer;
    const { data, error } = await supabase
      .from('referral_codes')
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as DbReferralCode;
  }

  const list = readLocal<DbReferralCode>(LS_REFERRALS, getSeedReferrals);
  if (offer.id) {
    const idx = list.findIndex((item) => item.id === offer.id);
    const updated: DbReferralCode = { id: offer.id, ...safeOffer };
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }
    writeLocal(LS_REFERRALS, list);
    return updated;
  }

  const created: DbReferralCode = { id: genId('ref'), ...safeOffer };
  list.unshift(created);
  writeLocal(LS_REFERRALS, list);
  return created;
}

export async function deleteReferralCode(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('referral_codes').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<DbReferralCode>(LS_REFERRALS, getSeedReferrals).filter(
    (item) => item.id !== id
  );
  writeLocal(LS_REFERRALS, list);
}

export async function trackReferralClick(idOrCode: string): Promise<void> {
  if (!idOrCode) return;
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.rpc('increment_referral_clicks', { row_id: idOrCode });
    } catch {
      // Non-blocking analytics
    }
    return;
  }

  const list = readLocal<DbReferralCode>(LS_REFERRALS, getSeedReferrals);
  const idx = list.findIndex(
    (item) => item.id === idOrCode || item.code === idOrCode
  );
  if (idx >= 0) {
    list[idx] = { ...list[idx], clicks_count: list[idx].clicks_count + 1 };
    writeLocal(LS_REFERRALS, list);
  }
}

// ============================================================================
// Mutations — OTC Desks
// ============================================================================

function parseNumericPrefix(value: string, fallback: number): number {
  const match = value.replace(/,/g, '').match(/[\d.]+/);
  return match ? Number(match[0]) : fallback;
}

export async function upsertOtcDesk(
  desk: Omit<DbOtcDesk, 'id'> & { id?: string }
): Promise<DbOtcDesk> {
  const safeDesk = {
    name: desk.name.trim(),
    slug: slugify(desk.slug || desk.name) || genId('desk'),
    rank: Math.max(1, Number(desk.rank) || 1),
    monogram: (desk.monogram || getMonogram(desk.name)).slice(0, 3).toUpperCase(),
    accent_bg: desk.accent_bg || 'bg-[#0f172a]',
    tagline: desk.tagline.trim(),
    best_for: desk.best_for.trim(),
    founded: Math.min(2100, Math.max(1990, Number(desk.founded) || 2015)),
    headquarters: desk.headquarters.trim(),
    supported_cryptos: Math.max(
      0,
      Number(desk.supported_cryptos) ||
        parseNumericPrefix(desk.supported_cryptos_label, 100)
    ),
    supported_cryptos_label: desk.supported_cryptos_label.trim() || '100+',
    fees_spread: desk.fees_spread.trim(),
    spread_bps_sort:
      Number(desk.spread_bps_sort) ||
      Math.round(parseNumericPrefix(desk.fees_spread, 0.15) * 100),
    min_trade: desk.min_trade.trim(),
    min_trade_usd_sort:
      Number(desk.min_trade_usd_sort) ||
      parseNumericPrefix(desk.min_trade, 100000),
    settlement_speed: desk.settlement_speed.trim(),
    regulation: desk.regulation.trim(),
    summary: desk.summary.trim(),
    detailed_review: desk.detailed_review.filter((p) => p.trim().length > 0),
    pros: desk.pros.filter((p) => p.trim().length > 0),
    cons: desk.cons.filter((c) => c.trim().length > 0),
    trading_conditions: desk.trading_conditions.filter(
      (tc) => tc.label.trim().length > 0 && tc.value.trim().length > 0
    ),
    affiliate_url: sanitizeExternalUrl(desk.affiliate_url),
    referral_code_id: desk.referral_code_id || null,
  };

  if (isSupabaseConfigured && supabase) {
    const payload = desk.id ? { id: desk.id, ...safeDesk } : safeDesk;
    const { data, error } = await supabase
      .from('otc_desks')
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as DbOtcDesk;
  }

  const list = readLocal<DbOtcDesk>(LS_DESKS, getSeedDesks);
  if (desk.id) {
    const idx = list.findIndex((item) => item.id === desk.id);
    const updated: DbOtcDesk = { id: desk.id, ...safeDesk };
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.push(updated);
    }
    writeLocal(LS_DESKS, list);
    return updated;
  }

  const created: DbOtcDesk = { id: genId('desk'), ...safeDesk };
  list.push(created);
  writeLocal(LS_DESKS, list);
  return created;
}

export async function deleteOtcDesk(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('otc_desks').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<DbOtcDesk>(LS_DESKS, getSeedDesks).filter(
    (item) => item.id !== id
  );
  writeLocal(LS_DESKS, list);
}
