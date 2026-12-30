import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Minus,
  Award,
  ExternalLink,
} from 'lucide-react';
import {
  ARTICLE_FAQS,
  EDITORIAL_IMAGES,
  KEY_TAKEAWAYS,
  OTCPlatform,
  PageRoute,
} from '../data/content';
import {
  DbArticle,
  DbOtcDesk,
  DbReferralCode,
} from '../lib/supabase';
import { formatDisplayDate } from '../lib/dataService';
import { ComparisonTable } from '../components/ComparisonTable';
import { EditorialImage } from '../components/EditorialImage';
import { ReferralCodeCard } from '../components/ReferralCodeCard';
import { ClaimOfferPayload } from '../components/ClaimRewardModal';
import { TableSkeleton } from '../components/Skeletons';
import { useJsonLd, usePageSEO } from '../hooks/usePageSEO';

interface ArticlePageProps {
  desks: DbOtcDesk[];
  referralCodes: DbReferralCode[];
  articles: DbArticle[];
  loading: boolean;
  onNavigate: (route: PageRoute, targetId?: string) => void;
  onCopyCode: (code: string, platform: string) => void;
  onClaimReward: (payload: ClaimOfferPayload) => void;
}

export const ArticlePage: React.FC<ArticlePageProps> = ({
  desks,
  referralCodes,
  articles,
  loading,
  onNavigate,
  onCopyCode,
  onClaimReward,
}) => {
  const [activeTocId, setActiveTocId] = useState<string>('overview');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showDisclosure, setShowDisclosure] = useState(false);

  const referralMap = useMemo(
    () => new Map(referralCodes.map((r) => [r.id, r])),
    [referralCodes]
  );

  // Map live DB desks into OTCPlatform view model
  const platforms: OTCPlatform[] = useMemo(() => {
    return desks.map((desk) => {
      const linked = desk.referral_code_id
        ? referralMap.get(desk.referral_code_id)
        : undefined;
      return {
        id: desk.slug || desk.id,
        rank: desk.rank,
        name: desk.name,
        monogram: desk.monogram,
        accentBg: desk.accent_bg,
        tagline: desk.tagline,
        bestFor: desk.best_for,
        founded: desk.founded,
        headquarters: desk.headquarters,
        supportedCryptos: desk.supported_cryptos,
        supportedCryptosLabel: desk.supported_cryptos_label,
        feeSpread: desk.fees_spread,
        spreadBpsSort: desk.spread_bps_sort,
        minTrade: desk.min_trade,
        minTradeUsdSort: desk.min_trade_usd_sort,
        settlementSpeed: desk.settlement_speed,
        regulation: desk.regulation,
        summary: desk.summary,
        detailedReview: desk.detailed_review,
        pros: desk.pros,
        cons: desk.cons,
        tradingConditions: desk.trading_conditions,
        affiliateUrl: linked?.affiliate_url || desk.affiliate_url,
        offer:
          linked && linked.is_active
            ? {
                code: linked.code,
                discountBadge: linked.bonus_text,
                headline: linked.headline,
                description: linked.description,
                validUntil: formatDisplayDate(linked.valid_until),
                termsNote: linked.eligibility,
              }
            : undefined,
      };
    });
  }, [desks, referralMap]);

  const tocItems = useMemo(() => {
    return [
      { id: 'overview', label: 'Market Overview & Methodology' },
      { id: 'comparison', label: 'Side-by-Side Comparison Table' },
      ...platforms.map((p) => ({
        id: `review-${p.id}`,
        label: `${p.rank}. ${p.name} Review`,
      })),
      { id: 'how-to-choose', label: 'How to Choose an OTC Desk' },
      { id: 'faq', label: 'Frequently Asked Questions' },
    ];
  }, [platforms]);

  const editorsChoice = platforms[0];
  const latestNews = articles.slice(0, 4);

  usePageSEO({
    title: 'Best Crypto OTC Trading Platforms (2026 Review) | Vista',
    description:
      'Independent 2026 review of the best crypto OTC trading platforms. Compare institutional spreads, minimum block trades, custody safety, and verified partner codes.',
    path: '/',
    type: 'article',
    image: EDITORIAL_IMAGES.heroOtc,
  });

  useJsonLd('vista-article-schema', {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Best Crypto OTC Trading Platforms (2026 Institutional Review)',
    description:
      'How leading crypto over-the-counter desks compare on effective spreads, minimum block sizes, custody safety, and same-day fiat settlement.',
    image:
      typeof window !== 'undefined'
        ? `${window.location.origin}${EDITORIAL_IMAGES.heroOtc}`
        : `https://vista-media.example${EDITORIAL_IMAGES.heroOtc}`,
    datePublished: '2026-11-15T09:00:00Z',
    dateModified: '2026-12-30T10:00:00Z',
    author: {
      '@type': 'Organization',
      name: 'Vista Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Vista',
      url:
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://vista-media.example',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id':
        typeof window !== 'undefined'
          ? `${window.location.origin}/`
          : 'https://vista-media.example/',
    },
  });

  useJsonLd('vista-faq-schema', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ARTICLE_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  });

  useEffect(() => {
    const ids = tocItems.map((item) => item.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveTocId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [tocItems]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveTocId(id);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <button
          type="button"
          onClick={() => onNavigate('article')}
          className="hover:text-slate-900 transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight size={12} className="text-slate-400" aria-hidden="true" />
        <button
          type="button"
          onClick={() => scrollToSection('comparison')}
          className="hover:text-slate-900 transition-colors cursor-pointer"
        >
          Trade Crypto
        </button>
        <ChevronRight size={12} className="text-slate-400" aria-hidden="true" />
        <span className="text-slate-900 font-medium">Exchanges</span>
      </nav>

      {/* Editorial Article Header */}
      <header className="mt-6 max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
          Global Tech, Crypto &amp; Market Insights · Exchanges Review
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold text-slate-950 leading-[1.12] tracking-tight">
          Best Crypto OTC Trading Platforms (2026 Institutional Review)
        </h1>
        <p className="mt-4 text-lg text-slate-600 leading-relaxed max-w-3xl">
          How six leading over-the-counter desks compare on effective spreads,
          minimum block sizes, custody safety, and same-day fiat settlement—audited
          directly for funds, family offices, and high-volume operators.
        </p>

        {/* Unboxed Author & Metadata Row */}
        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              By{' '}
              <strong className="font-semibold text-slate-900">
                Vista Editorial Team
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Last updated December 30, 2026</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>11 min read</span>
          </div>

          <button
            type="button"
            onClick={() => setShowDisclosure((prev) => !prev)}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
          >
            Advertiser disclosure
          </button>
        </div>

        {showDisclosure && (
          <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
            Vista maintains strict editorial independence. We may receive partner
            compensation when readers open accounts through selected referral
            links below. Rankings and spread benchmarks are determined solely by
            our research team’s Q4 2026 execution audit.
          </div>
        )}
      </header>

      {/* Main Content + Sticky Right Sidebar */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
        {/* Main Editorial Reading Column */}
        <article className="lg:col-span-8 min-w-0">
          <EditorialImage
            src={EDITORIAL_IMAGES.heroOtc}
            alt="Institutional crypto OTC trading desk boardroom overlooking European financial district skyline"
            aspectClass="aspect-[16/9]"
            priority
            caption="Institutional block trades are increasingly executed bilaterally off public order books to prevent slippage and protect desk confidentiality."
          />

          {/* Highlighted Key Takeaways Box */}
          <section
            aria-labelledby="key-takeaways-heading"
            className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-7"
          >
            <h2
              id="key-takeaways-heading"
              className="text-base font-semibold text-slate-950 tracking-tight"
            >
              Key Takeaways
            </h2>
            <ul className="mt-4 space-y-3">
              {KEY_TAKEAWAYS.map((point, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-[15px] text-slate-700 leading-relaxed"
                >
                  <Check
                    size={16}
                    strokeWidth={2.5}
                    className="text-emerald-600 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Editorial Overview & Methodology */}
          <section id="overview" className="mt-10 scroll-mt-24 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
              Market Overview &amp; Methodology
            </h2>
            <p className="editorial-dropcap text-base text-slate-700 leading-[1.78]">
              Executing a $250,000 or $5 million digital asset trade on a public
              retail order book rarely ends well. Thin top-of-book depth, visible
              size signaling, and cascading algorithmic responses routinely erode
              40 to 120 basis points before an order finishes filling. Crypto
              over-the-counter (OTC) desks solve that friction by matching block
              buyers and sellers privately with firm, all-in quotes and zero
              market footprint.
            </p>
            <p className="text-base text-slate-700 leading-[1.78]">
              Across Q4 2026, the Vista Editorial Team evaluated 14 regulated and
              institutional OTC venues across North America, Europe, and
              Asia-Pacific. We narrowed the field to the top desks delivering the
              strongest combination of effective spread tightness, legal
              transparency, fiat clearing reliability, and post-trade custody
              flexibility. Every platform below was benchmarked on real BTC/USD,
              ETH/EUR, and stablecoin conversion workflows.
            </p>

            <div className="pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-200 py-5">
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    14 → {platforms.length || 6}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Desks audited &amp; shortlisted
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    5–45 bps
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Typical all-in effective spread
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    T+0
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Median institutional settlement
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Responsive Comparison Table */}
          <section id="comparison" className="mt-12 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
                  Crypto OTC Platforms Compared
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Core terms, asset breadth, pricing bands, and typical fiat
                  settlement speed as of December 2026.
                </p>
              </div>
            </div>
            {loading ? (
              <TableSkeleton />
            ) : (
              <ComparisonTable
                platforms={platforms}
                onJumpToReview={(id) => scrollToSection(`review-${id}`)}
              />
            )}
          </section>

          {/* Individual Detailed Platform Reviews */}
          <div className="mt-14 divide-y divide-slate-200">
            {platforms.map((platform) => (
              <section
                key={platform.id}
                id={`review-${platform.id}`}
                className="py-12 first:pt-2 scroll-mt-24"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-lg ${platform.accentBg} text-white font-semibold text-sm flex items-center justify-center shrink-0 tracking-tight`}
                      aria-hidden="true"
                    >
                      {platform.monogram}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-blue-600">
                        {platform.rank}. {platform.bestFor} · Founded{' '}
                        {platform.founded}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
                        {platform.name}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        {platform.tagline}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-xs text-slate-500">Regulation</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-800">
                      {platform.regulation}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {platform.detailedReview.map((paragraph, i) => (
                    <p
                      key={i}
                      className="text-base text-slate-700 leading-[1.76]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Pros & Cons Cards */}
                <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <h3 className="text-sm font-semibold text-emerald-800">
                      Pros
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {platform.pros.map((pro, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                        >
                          <Check
                            size={15}
                            strokeWidth={2.5}
                            className="text-emerald-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <h3 className="text-sm font-semibold text-slate-800">
                      Cons
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {platform.cons.map((con, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                        >
                          <Minus
                            size={15}
                            strokeWidth={2.5}
                            className="text-slate-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Trading Conditions */}
                <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Trading Conditions — {platform.name}
                  </h3>
                  <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-slate-200/80 sm:divide-y-0">
                    {platform.tradingConditions.map((item) => (
                      <div
                        key={item.label}
                        className="py-2.5 sm:border-b sm:border-slate-200/80 flex items-baseline justify-between gap-3 text-sm"
                      >
                        <dt className="text-slate-500">{item.label}</dt>
                        <dd className="font-medium text-slate-900 text-right tabular-nums">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Interactive Affiliate Referral Code Card */}
                {platform.offer && (
                  <ReferralCodeCard
                    variant="inline"
                    platform={platform.name}
                    monogram={platform.monogram}
                    accentBg={platform.accentBg}
                    discountBadge={platform.offer.discountBadge}
                    headline={platform.offer.headline}
                    description={platform.offer.description}
                    code={platform.offer.code}
                    validUntil={platform.offer.validUntil}
                    eligibility={platform.offer.termsNote}
                    affiliateUrl={platform.affiliateUrl}
                    onCopyCode={onCopyCode}
                    onClaimReward={onClaimReward}
                  />
                )}
              </section>
            ))}
          </div>

          {/* Selection Guide */}
          <section
            id="how-to-choose"
            className="mt-8 pt-10 border-t border-slate-200 scroll-mt-24 space-y-6"
          >
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
              How to Choose the Right OTC Desk
            </h2>

            <EditorialImage
              src={EDITORIAL_IMAGES.liquidityDesk}
              alt="Private wealth digital asset advisory office representing institutional crypto OTC custody due diligence"
              aspectClass="aspect-[16/9]"
              caption="Prioritize legal settlement certainty and regulatory licensing over marginal spread differences on large treasury reallocations."
            />

            <div className="space-y-4 text-base text-slate-700 leading-[1.76]">
              <p>
                <strong className="font-semibold text-slate-900">
                  Match minimum ticket size to execution cadence.
                </strong>{' '}
                If your treasury rebalances in $15,000 to $50,000 tranches,
                forcing a relationship with a $250,000 principal market maker
                creates unnecessary friction. Electronic portals like Gemini
                eOTC and Coinbase Prime RFQ handle smaller blocks smoothly.
              </p>
              <p>
                <strong className="font-semibold text-slate-900">
                  Audit settlement risk and custody segregation.
                </strong>{' '}
                Confirm whether assets remain in bankruptcy-remote qualified
                custody until settlement completes, and verify the desk’s
                banking partners support same-day Fedwire, SEPA Instant, or FPS
                rails in your operating currency.
              </p>
              <p>
                <strong className="font-semibold text-slate-900">
                  Compare all-in net quotes simultaneously.
                </strong>{' '}
                Most active desks maintain two or three approved OTC
                counterparties so traders can request competing two-way quotes
                within 15 seconds on any seven-figure execution.
              </p>
            </div>
          </section>

          {/* Frequently Asked Questions */}
          <section
            id="faq"
            className="mt-14 pt-10 border-t border-slate-200 scroll-mt-24"
          >
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {ARTICLE_FAQS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-[15px] text-slate-600 leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </article>

        {/* Sticky Right Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          {/* Table of Contents */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Table of Contents
            </h2>
            <nav aria-label="Article table of contents" className="mt-3.5">
              <ul className="space-y-1">
                {tocItems.map((item) => {
                  const isActive = activeTocId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-sm transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Editor's Choice */}
          {editorsChoice && (
            <div className="rounded-lg border border-slate-200 bg-slate-900 text-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Award size={15} aria-hidden="true" />
                Editor&rsquo;s Choice · 2026
              </div>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-white">
                {editorsChoice.name}
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {editorsChoice.bestFor}. Tight all-in spreads starting near{' '}
                {editorsChoice.feeSpread.split(' ')[0]},{' '}
                {editorsChoice.supportedCryptosLabel} assets, and{' '}
                {editorsChoice.settlementSpeed.toLowerCase()} settlement rails.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Min Trade</span>
                  <span className="font-mono tabular-nums text-white">
                    {editorsChoice.minTrade}
                  </span>
                </div>
                {editorsChoice.offer && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Partner Code</span>
                      <span className="font-mono text-emerald-400">
                        {editorsChoice.offer.code}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Incentive</span>
                      <span className="font-medium text-white">
                        {editorsChoice.offer.discountBadge}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <a
                  href={editorsChoice.affiliateUrl}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  onClick={() => {
                    if (editorsChoice.offer) {
                      onClaimReward({
                        platform: editorsChoice.name,
                        code: editorsChoice.offer.code,
                        discountBadge: editorsChoice.offer.discountBadge,
                        headline: editorsChoice.offer.headline,
                        affiliateUrl: editorsChoice.affiliateUrl,
                      });
                    }
                  }}
                  className="w-full h-10 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Claim Reward Now
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection(`review-${editorsChoice.id}`)}
                  className="w-full h-9 rounded-md border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  Jump to Full Review
                </button>
              </div>
            </div>
          )}

          {/* Latest Crypto News */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Latest Crypto News
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="text-xs font-medium text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
              >
                View all
                <ArrowRight size={12} />
              </button>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {latestNews.map((article) => (
                <li key={article.id} className="py-3.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('news', article.id)}
                    className="text-left group cursor-pointer block w-full"
                  >
                    <p className="text-xs text-slate-500">
                      {article.category} · {formatDisplayDate(article.published_at)}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-blue-600 leading-snug transition-colors">
                      {article.title}
                    </h3>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
};
