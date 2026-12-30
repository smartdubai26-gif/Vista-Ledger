import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ReferralCategory } from '../data/content';
import { DbReferralCode } from '../lib/supabase';
import { formatDisplayDate, getMonogram } from '../lib/dataService';
import { ReferralCodeCard } from '../components/ReferralCodeCard';
import { ClaimOfferPayload } from '../components/ClaimRewardModal';
import { CardGridSkeleton } from '../components/Skeletons';
import { usePageSEO } from '../hooks/usePageSEO';

interface ReferralCodesPageProps {
  offers: DbReferralCode[];
  loading: boolean;
  highlightOfferId?: string;
  onCopyCode: (code: string, platform: string) => void;
  onClaimReward: (payload: ClaimOfferPayload) => void;
}

const CATEGORIES: ReferralCategory[] = [
  'All',
  'OTC Desks',
  'Spot Exchanges',
  'Derivatives',
  'Custody',
];

const ACCENT_CYCLE = [
  'bg-[#1e293b]',
  'bg-[#1d4ed8]',
  'bg-[#0f172a]',
  'bg-[#334155]',
  'bg-[#1e3a8a]',
  'bg-[#0369a1]',
  'bg-[#047857]',
];

type SortOption = 'featured' | 'bonus' | 'discount' | 'expiring';

export const ReferralCodesPage: React.FC<ReferralCodesPageProps> = ({
  offers,
  loading,
  highlightOfferId,
  onCopyCode,
  onClaimReward,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ReferralCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  usePageSEO({
    title: 'Crypto Exchange Referral Codes & Bonuses (2026) | Vista',
    description:
      'Browse verified crypto exchange referral codes, OTC desk rebates, custody fee waivers, and up to $5,000 in welcome trading rewards audited by Vista.',
    path: '/referral-codes',
    type: 'website',
  });

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = offers.filter((offer) => {
      const matchesCat =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesSearch =
        !q ||
        offer.exchange_name.toLowerCase().includes(q) ||
        offer.code.toLowerCase().includes(q) ||
        offer.headline.toLowerCase().includes(q) ||
        offer.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'featured') {
        return Number(b.is_featured) - Number(a.is_featured) || b.max_bonus_usd - a.max_bonus_usd;
      }
      if (sortBy === 'bonus') {
        return b.max_bonus_usd - a.max_bonus_usd;
      }
      if (sortBy === 'discount') {
        return b.fee_discount - a.fee_discount;
      }
      return a.valid_until.localeCompare(b.valid_until);
    });
  }, [offers, selectedCategory, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
      {/* Masthead */}
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
          Verified Partner Incentives · Updated December 2026
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold text-slate-950 tracking-tight">
          Exchange Referral Codes &amp; Bonuses
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
          Browse verified fee rebates, custody fee waivers, and welcome trading
          credits negotiated for Vista readers across institutional OTC desks,
          global spot exchanges, and derivatives venues.
        </p>
      </header>

      {/* Quiet Stats Row */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-slate-200 py-5">
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {offers.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active verified codes</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            Up to $5,000
          </p>
          <p className="mt-1 text-xs text-slate-500">Top deposit reward</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            10–25%
          </p>
          <p className="mt-1 text-xs text-slate-500">Ongoing fee rebates</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            Dec 30, 2026
          </p>
          <p className="mt-1 text-xs text-slate-500">Last verification audit</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter referral codes by category"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by exchange or code..."
              className="w-full sm:w-60 h-10 pl-9 pr-8 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2 border border-slate-200 rounded-md bg-white px-3 h-10">
            <SlidersHorizontal size={14} className="text-slate-400 shrink-0" />
            <label htmlFor="referral-sort" className="sr-only">
              Sort offers
            </label>
            <select
              id="referral-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bonus">Sort: Highest Bonus</option>
              <option value="discount">Sort: Fee Discount</option>
              <option value="expiring">Sort: Expiring Soon</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      {!loading && (
        <p className="mt-6 text-xs text-slate-500">
          Showing{' '}
          <span className="font-mono font-medium text-slate-800 tabular-nums">
            {filteredOffers.length}
          </span>{' '}
          of {offers.length} verified offers
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}.
        </p>
      )}

      {/* Referral Grid */}
      <div className="mt-5">
        {loading ? (
          <CardGridSkeleton count={6} />
        ) : filteredOffers.length === 0 ? (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 py-14 px-6 text-center">
            <p className="text-base font-semibold text-slate-900">
              No referral codes match your current filter.
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              Try clearing your search query or viewing all exchange categories.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredOffers.map((offer, idx) => (
              <ReferralCodeCard
                key={offer.id}
                variant="grid"
                platform={offer.exchange_name}
                monogram={getMonogram(offer.exchange_name)}
                accentBg={ACCENT_CYCLE[idx % ACCENT_CYCLE.length]}
                discountBadge={offer.bonus_text}
                headline={offer.headline}
                description={offer.description}
                code={offer.code}
                validUntil={formatDisplayDate(offer.valid_until)}
                eligibility={offer.eligibility}
                minDeposit={offer.min_deposit}
                category={offer.category}
                affiliateUrl={offer.affiliate_url}
                highlighted={highlightOfferId === offer.id}
                onCopyCode={onCopyCode}
                onClaimReward={onClaimReward}
              />
            ))}
          </div>
        )}
      </div>

      {/* How Verification Works Note */}
      <section className="mt-14 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <p className="font-mono text-xs text-slate-400">01.</p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Direct Partner Verification
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Every promo code listed on Vista is confirmed directly with the
            exchange’s institutional partnerships desk each quarter.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-slate-400">02.</p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Clear Eligibility Rules
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Minimum deposit thresholds, KYB requirements, and expiry windows are
            printed openly before you commit to onboarding.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-slate-400">03.</p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Independent Editorial Scoring
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Bonus availability never alters our published spread benchmarks or
            platform review rankings.
          </p>
        </div>
      </section>
    </main>
  );
};
