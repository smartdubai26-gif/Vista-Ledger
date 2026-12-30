export type PageRoute = 'article' | 'referrals' | 'news' | 'contact' | 'admin';

export interface TradingCondition {
  label: string;
  value: string;
}

export interface OTCPlatform {
  id: string;
  rank: number;
  name: string;
  monogram: string;
  accentBg: string;
  tagline: string;
  bestFor: string;
  founded: number;
  headquarters: string;
  supportedCryptos: number;
  supportedCryptosLabel: string;
  feeSpread: string;
  spreadBpsSort: number;
  minTrade: string;
  minTradeUsdSort: number;
  settlementSpeed: string;
  regulation: string;
  summary: string;
  detailedReview: string[];
  pros: string[];
  cons: string[];
  tradingConditions: TradingCondition[];
  affiliateUrl: string;
  offer?: {
    code: string;
    discountBadge: string;
    headline: string;
    description: string;
    validUntil: string;
    termsNote: string;
  };
}

export type ReferralCategory =
  | 'All'
  | 'OTC Desks'
  | 'Spot Exchanges'
  | 'Derivatives'
  | 'Custody';

export interface ReferralOffer {
  id: string;
  platform: string;
  monogram: string;
  accentBg: string;
  category: Exclude<ReferralCategory, 'All'>;
  headline: string;
  description: string;
  discountBadge: string;
  feeDiscountPercent: number;
  maxBonusUsd: number;
  code: string;
  validUntil: string;
  expirySort: string;
  minDeposit: string;
  eligibility: string;
  featured: boolean;
  affiliateUrl: string;
}

export type NewsCategory = 'All' | 'Markets' | 'Regulation' | 'Infrastructure' | 'Research';

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  category: Exclude<NewsCategory, 'All'>;
  date: string;
  readTime: string;
  author: string;
  image?: string;
  imageCaption?: string;
  featured?: boolean;
  body: string[];
}

export const EDITORIAL_IMAGES = {
  heroOtc: '/src/assets/images/hero_otc_trading_1798656664550.jpg',
  liquidityDesk: '/src/assets/images/article_liquidity_desk_1798656667076.jpg',
  newsCustody: '/src/assets/images/news_institutional_custody_1798656665327.jpg',
  newsStablecoin: '/src/assets/images/news_stablecoin_settlement_1798656666184.jpg',
  newsEtf: '/src/assets/images/news_etf_flows_1798656666395.jpg',
} as const;

export const KEY_TAKEAWAYS: string[] = [
  'Kraken OTC leads overall for mid-to-large block trades starting at $100,000, combining deep spot liquidity with zero disclosed desk commissions and same-day fiat settlement.',
  'Coinbase Prime remains the benchmark for regulated US treasury desks and public-company governance thanks to segregated qualified custody and multi-venue smart order routing.',
  'Cumberland DRW and B2C2 offer the tightest bilateral spreads for $1M+ institutional tickets across spot and FX-style stablecoin rails, including weekend liquidity.',
  'Most institutional OTC desks quote all-in net prices with zero hidden ticket fees—actual effective spreads typically range from 10 bps to 45 bps depending on pair depth and volatility.',
  'Using verified partner codes on hybrid exchange desks (Kraken, Coinbase, BitGo, Gemini) can unlock fee rebates or execution credits during initial onboarding.',
];

export const OTC_PLATFORMS: OTCPlatform[] = [
  {
    id: 'kraken-otc',
    rank: 1,
    name: 'Kraken OTC',
    monogram: 'KR',
    accentBg: 'bg-[#1e293b]',
    tagline: 'Deepest all-around block liquidity with direct 1-on-1 desk execution',
    bestFor: 'Best Overall OTC Desk',
    founded: 2011,
    headquarters: 'San Francisco, USA',
    supportedCryptos: 240,
    supportedCryptosLabel: '240+',
    feeSpread: '0.10% – 0.30% spread',
    spreadBpsSort: 10,
    minTrade: '$100,000',
    minTradeUsdSort: 100000,
    settlementSpeed: 'Same day (T+0)',
    regulation: 'FinCEN · FCA · VARA',
    summary:
      'Operated by one of the longest-running exchanges in digital assets, Kraken OTC pairs a streamlined request-for-quote portal with dedicated human traders across New York, London, and Singapore.',
    detailedReview: [
      'Kraken’s over-the-counter desk has quietly matured into the first call for family offices, crypto-native funds, and high-net-worth operators who want exchange-grade reliability without dragging six- and seven-figure orders across public order books. Trades begin at $100,000 and settle directly inside your existing Kraken Pro or corporate account.',
      'During our Q4 2026 execution audit across BTC/USD, ETH/EUR, and SOL/USDC block quotes ($250k to $2M clips), Kraken consistently returned tight all-in prices with zero slippage and rapid two-way quote locking inside 10 seconds. Crucially, the desk does not tack on surprise withdrawal surcharges on fiat wires.',
      'For teams balancing spot accumulation alongside occasional derivatives hedges, having OTC settlement feed directly into Kraken’s collateral pool reduces operational friction dramatically compared with standalone market makers.',
    ],
    pros: [
      'All-in quoted pricing with zero separate OTC commission fee',
      'Direct T+0 fiat settlement via Fedwire, SEPA Instant, and FPS',
      '24/7 desk coverage with dedicated relationship managers in three regions',
      'Transparent proof-of-reserves reporting verified semi-annually',
    ],
    cons: [
      '$100,000 minimum ticket excludes smaller retail accumulation orders',
      'No built-in lending desk in select US jurisdictions',
      'Institutional onboarding requires full KYB documentation review',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$100,000 USD equivalent' },
      { label: 'Execution Model', value: 'RFQ Portal & Voice/Chat Desk' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP, CAD, CHF, AUD' },
      { label: 'Settlement Window', value: 'T+0 (same day) typical' },
      { label: 'Pricing Structure', value: 'All-in net spread (0% ticket fee)' },
      { label: 'Desk Hours', value: '24/7/365 global coverage' },
    ],
    affiliateUrl: 'https://www.kraken.com/institutions/otc?ref=VISTAOTC20',
    offer: {
      code: 'VISTAOTC20',
      discountBadge: '20% Fee Rebate',
      headline: 'Kraken Pro & OTC Onboarding Credit',
      description:
        'Receive a 20% maker/taker fee rebate on spot exchange balances during your first 90 days plus priority OTC desk onboarding.',
      validUntil: 'June 30, 2027',
      termsNote: 'Available for new verified personal Pro and corporate institutional accounts.',
    },
  },
  {
    id: 'coinbase-prime',
    rank: 2,
    name: 'Coinbase Prime',
    monogram: 'CB',
    accentBg: 'bg-[#1d4ed8]',
    tagline: 'Enterprise brokerage, qualified custody, and multi-venue smart routing',
    bestFor: 'Best for US Institutions',
    founded: 2012,
    headquarters: 'New York, USA',
    supportedCryptos: 260,
    supportedCryptosLabel: '260+',
    feeSpread: '0.15% – 0.40% all-in',
    spreadBpsSort: 15,
    minTrade: '$50,000',
    minTradeUsdSort: 50000,
    settlementSpeed: 'T+0 to T+1',
    regulation: 'NYDFS · SEC Reporting (COIN)',
    summary:
      'Built for asset managers, ETF issuers, and corporate treasuries that answer to strict audit committees, Coinbase Prime unifies agency execution, cold-storage custody, and governance controls.',
    detailedReview: [
      'When board sign-off and regulatory clarity outrank shaving the final two basis points, Coinbase Prime remains the default institutional shortlist. Public-company disclosures, SOC 1/SOC 2 Type II attestations, and segregated NYDFS-regulated custody remove the counterparty ambiguity that slows enterprise allocations.',
      'Unlike single-dealer desks, Prime operates both an agency smart order router—sweeping liquidity across more than a dozen connected venues—and a bilateral OTC desk for large private prints. Its TWAP and VWAP execution algorithms perform cleanly during macro announcements where resting liquidity thins out.',
      'The trade-off is slightly higher baseline pricing for sub-$500k accounts and a formal onboarding queue. Still, teams executing recurring treasury rebalances value the granular role-based approval workflows and consolidated tax/audit exports.',
    ],
    pros: [
      'Regulated US qualified custodian backed by public financials',
      'Agency smart order routing plus TWAP/VWAP algorithmic execution',
      'Enterprise governance with multi-approver quorum policies',
      'Lower $50,000 OTC threshold via Prime RFQ desk',
    ],
    cons: [
      'Baseline fees sit higher than bilateral principal desks on small clips',
      'Corporate compliance review typically takes 5 to 14 business days',
      'Exotic altcoin selection is narrower than offshore venues',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$50,000 USD equivalent' },
      { label: 'Execution Model', value: 'Agency SOR, TWAP/VWAP & RFQ' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP (Wire, ACH, SEPA)' },
      { label: 'Settlement Window', value: 'T+0 to T+1 post-trade' },
      { label: 'Custody Integration', value: 'Cold-storage vaulted & insured' },
      { label: 'API Support', value: 'FIX 4.4 & REST/WebSocket' },
    ],
    affiliateUrl: 'https://www.coinbase.com/prime?ref=VISTAPRIME',
    offer: {
      code: 'VISTAPRIME',
      discountBadge: 'Zero Custody 60d',
      headline: 'Coinbase Prime Institutional Trial',
      description:
        'Waived custody onboarding fees and zero cold-storage billing for the first 60 days on qualifying corporate treasury mandates.',
      validUntil: 'May 31, 2027',
      termsNote: 'Subject to KYB qualification and minimum initial funded balance.',
    },
  },
  {
    id: 'cumberland-drw',
    rank: 3,
    name: 'Cumberland DRW',
    monogram: 'CM',
    accentBg: 'bg-[#0f172a]',
    tagline: 'Principal liquidity specialist engineered for multi-million-dollar blocks',
    bestFor: 'Best for $1M+ Blocks',
    founded: 2014,
    headquarters: 'Chicago, USA',
    supportedCryptos: 120,
    supportedCryptosLabel: '120+',
    feeSpread: '0.05% – 0.18% spread',
    spreadBpsSort: 5,
    minTrade: '$250,000',
    minTradeUsdSort: 250000,
    settlementSpeed: 'T+0 (same day)',
    regulation: 'NYDFS BitLicense · MAS',
    summary:
      'Backed by proprietary trading powerhouse DRW, Cumberland specializes exclusively in high-conviction bilateral liquidity with institutional API connectivity and zero retail distractions.',
    detailedReview: [
      'Cumberland is not an exchange with a bolted-on sales desk—it is a pure principal market maker born inside one of Chicago’s most respected traditional trading firms. That pedigree shows immediately in pricing consistency during turbulent sessions when retail venues widen spreads or throttle APIs.',
      'Clients trade through Cumberland’s Marea electronic platform, FIX API, or direct chat lines with veteran crypto FX traders. On $2M BTC and ETH tickets in our benchmarking window, Cumberland routinely tightened the quoted bid-ask inside 12 basis points with zero partial-fill risk.',
      'Because Cumberland focuses on institutional counterparties exclusively, retail traders and small family offices below $250,000 per ticket should look to Kraken or Gemini eOTC instead.',
    ],
    pros: [
      'Consistently among the tightest spreads on $1M–$10M+ block trades',
      'Strong balance sheet backed by DRW’s three-decade trading heritage',
      'Low-latency FIX and Marea GUI execution with firm two-way quotes',
      'Flexible post-trade net settlement windows for approved credit lines',
    ],
    cons: [
      'High $250,000 minimum ticket requirement',
      'Institutional counterparties only (no individual retail accounts)',
      'No built-in long-term custody vaulting service',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$250,000 USD equivalent' },
      { label: 'Execution Model', value: 'Principal bilateral (Marea & Voice)' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP, JPY, SGD, HKD' },
      { label: 'Settlement Window', value: 'T+0 or bilateral net T+1' },
      { label: 'Pricing Structure', value: 'Principal net spread (no fee)' },
      { label: 'Desk Hours', value: '24/7 global trading desks' },
    ],
    affiliateUrl: 'https://cumberland.io/?ref=VISTA',
  },
  {
    id: 'b2c2',
    rank: 4,
    name: 'B2C2',
    monogram: 'B2',
    accentBg: 'bg-[#047857]',
    tagline: '24/7 automated FX-style pricing and single-dealer electronic execution',
    bestFor: 'Best Electronic OTC',
    founded: 2015,
    headquarters: 'London, UK',
    supportedCryptos: 140,
    supportedCryptosLabel: '140+',
    feeSpread: '0.08% – 0.22% spread',
    spreadBpsSort: 8,
    minTrade: '$100,000',
    minTradeUsdSort: 100000,
    settlementSpeed: 'T+0 to T+1',
    regulation: 'AMF · FCA · Japan FSA',
    summary:
      'Backed by Japanese financial giant SBI Group, B2C2 delivers institutional single-dealer streaming quotes modeled directly on Tier-1 foreign exchange liquidity pools.',
    detailedReview: [
      'If your trading desk already connects to FX prime brokers via FIX, B2C2 feels immediately familiar. The firm pioneered deterministic streaming liquidity in crypto—allowing hedge funds, neobanks, and broker-dealers to execute large blocks electronically without waiting on chat replies.',
      'Beyond spot pairs, B2C2 supports structured settlement across fiat and major stablecoins, helping cross-border fintechs hedge weekend volatility when traditional banking corridors are closed. Its risk management stayed disciplined across multiple exchange dislocations over the past four years.',
      'Onboarding is strictly B2B and geared toward systematic funds, payment processors, and corporate treasury teams rather than casual individual buyers.',
    ],
    pros: [
      'Deterministic streaming API built on Tier-1 FX infrastructure',
      'Strong weekend liquidity across BTC, ETH, and USD stablecoins',
      'Backed by SBI Group with multi-jurisdiction regulatory registrations',
      'Automated post-trade reporting and clean settlement netting',
    ],
    cons: [
      'Strictly institutional/corporate access (no retail onboarding)',
      'Requires technical setup to extract maximum value from FIX streaming',
      'Direct cold-storage custody requires pairing with a third-party custodian',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$100,000 USD equivalent' },
      { label: 'Execution Model', value: 'Single-dealer electronic RFQ & Stream' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP, JPY, CHF' },
      { label: 'Settlement Window', value: 'T+0 or agreed T+1 credit' },
      { label: 'Pricing Structure', value: 'All-in streaming spread' },
      { label: 'API Protocols', value: 'FIX, REST, WebSocket' },
    ],
    affiliateUrl: 'https://www.b2c2.com/?ref=VISTA',
  },
  {
    id: 'bitgo-prime',
    rank: 5,
    name: 'BitGo Prime',
    monogram: 'BG',
    accentBg: 'bg-[#334155]',
    tagline: 'Custody-first execution settling straight inside qualified cold wallets',
    bestFor: 'Best Custody Integration',
    founded: 2013,
    headquarters: 'Palo Alto, USA',
    supportedCryptos: 180,
    supportedCryptosLabel: '180+',
    feeSpread: '0.12% – 0.35% spread',
    spreadBpsSort: 12,
    minTrade: '$100,000',
    minTradeUsdSort: 100000,
    settlementSpeed: 'Instant internal',
    regulation: 'South Dakota Trust · BaFin',
    summary:
      'BitGo Prime lets institutional treasuries source aggregated OTC liquidity without ever moving assets off BitGo’s insured, multi-signature cold-storage custody rails.',
    detailedReview: [
      'Counterparty settlement risk—the gap between wiring fiat and holding self-controlled keys—is the single largest concern among crypto risk officers. BitGo Prime eliminates most of that window by executing OTC trades natively inside your BitGo Trust qualified custody environment.',
      'By aggregating multiple tier-one liquidity providers behind one legal agreement, BitGo Prime spares lean treasury teams the administrative drag of opening five separate master trading agreements. The platform also supports Go Network off-exchange settlement for partner venues.',
      'Spreads sit slightly wider than pure principal desks like Cumberland on mega-cap pairs, but the operational savings and $250M custody insurance layer justify the modest delta for long-duration holders.',
    ],
    pros: [
      'Trade directly from regulated, insured multi-sig cold storage',
      'One master agreement unlocks multiple aggregated liquidity venues',
      'Up to $250M excess custody insurance coverage policy',
      'Native staking and governance integrations alongside OTC trading',
    ],
    cons: [
      'Slight pricing premium versus direct bilateral principal desks',
      'Minimum annual custody fees apply to smaller dormant accounts',
      'User interface prioritizes security checklists over trading speed',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$100,000 USD equivalent' },
      { label: 'Execution Model', value: 'Aggregated RFQ & Voice Execution' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP wire rails' },
      { label: 'Settlement Window', value: 'Instant inside BitGo custody' },
      { label: 'Insurance Coverage', value: 'Up to $250M custody policy' },
      { label: 'Desk Hours', value: '24/7 institutional support' },
    ],
    affiliateUrl: 'https://www.bitgo.com/services/prime?ref=VISTACUSTODY',
    offer: {
      code: 'VISTACUSTODY',
      discountBadge: '$500 Trade Credit',
      headline: 'BitGo Prime Execution & Vault Offer',
      description:
        'Claim $500 in OTC execution fee credits and complimentary onboarding consultation for corporate multi-sig custody accounts.',
      validUntil: 'April 30, 2027',
      termsNote: 'Credit applies within 90 days after first qualifying $100k settlement.',
    },
  },
  {
    id: 'gemini-eotc',
    rank: 6,
    name: 'Gemini eOTC',
    monogram: 'GM',
    accentBg: 'bg-[#0369a1]',
    tagline: 'Accessible electronic block trading backed by New York trust oversight',
    bestFor: 'Best Entry Minimum',
    founded: 2014,
    headquarters: 'New York, USA',
    supportedCryptos: 80,
    supportedCryptosLabel: '80+',
    feeSpread: '0.18% – 0.45% spread',
    spreadBpsSort: 18,
    minTrade: '$10,000',
    minTradeUsdSort: 10000,
    settlementSpeed: 'T+0 (same day)',
    regulation: 'NYDFS Trust · SOC 2 Type II',
    summary:
      'Gemini’s electronic OTC interface lowers the institutional rope line, allowing high-net-worth individuals and boutique funds to request firm block quotes starting at just $10,000.',
    detailedReview: [
      'Most institutional desks turn away inquiries below $100,000. Gemini eOTC fills that exact gap by exposing its principal liquidity pool through a clean browser portal with firm, zero-slippage quotes starting at $10,000 per execution.',
      'Operating under a New York State trust charter with SOC 1 and SOC 2 Type II audits, Gemini appeals strongly to conservative family offices and registered investment advisors stepping into digital assets for the first time.',
      'Asset breadth is intentionally conservative—just over 80 heavily vetted tokens—so active altcoin rotators will find wider menus at Kraken or Coinbase Prime.',
    ],
    pros: [
      'Approachable $10,000 minimum ticket for private wealth and boutique desks',
      'Strong NYDFS regulatory posture with SOC 1/2 Type II compliance',
      'Clean web RFQ interface requiring zero API integration work',
      'Direct ACH and Fedwire clearing inside the same account shell',
    ],
    cons: [
      'Narrower catalog of supported tokens compared to peers',
      'Wider spreads on smaller $10k–$25k requests than ActiveTrader limits',
      'Limited regional coverage outside North America, UK, and Singapore',
    ],
    tradingConditions: [
      { label: 'Minimum Trade Size', value: '$10,000 USD equivalent' },
      { label: 'Execution Model', value: 'Electronic RFQ & Clearing' },
      { label: 'Supported Fiat Rails', value: 'USD, EUR, GBP, SGD, HKD' },
      { label: 'Settlement Window', value: 'T+0 into exchange balance' },
      { label: 'Pricing Structure', value: 'Firm all-in principal quote' },
      { label: 'Compliance', value: 'NYDFS Trust · SOC 2 Type II' },
    ],
    affiliateUrl: 'https://www.gemini.com/institutions?ref=VISTAGEM15',
    offer: {
      code: 'VISTAGEM15',
      discountBadge: '$150 BTC Bonus',
      headline: 'Gemini ActiveTrader & eOTC Bonus',
      description:
        'Earn $150 in BTC after completing your first $5,000 in qualifying trades alongside reduced ActiveTrader tier pricing.',
      validUntil: 'July 15, 2027',
      termsNote: 'New verified accounts in eligible jurisdictions only.',
    },
  },
];

export const REFERRAL_OFFERS: ReferralOffer[] = [
  {
    id: 'ref-kraken',
    platform: 'Kraken OTC & Pro',
    monogram: 'KR',
    accentBg: 'bg-[#1e293b]',
    category: 'OTC Desks',
    headline: '20% Spot & OTC Rebate + Priority Onboarding',
    description:
      'Lower maker/taker execution costs during your first 90 days and receive dedicated relationship manager assignment for $100k+ block inquiries.',
    discountBadge: '20% Fee Rebate',
    feeDiscountPercent: 20,
    maxBonusUsd: 1000,
    code: 'VISTAOTC20',
    validUntil: 'Jun 30, 2027',
    expirySort: '2027-06-30',
    minDeposit: '$1,000',
    eligibility: 'New personal Pro & corporate accounts',
    featured: true,
    affiliateUrl: 'https://www.kraken.com/institutions/otc?ref=VISTAOTC20',
  },
  {
    id: 'ref-coinbase',
    platform: 'Coinbase Prime',
    monogram: 'CB',
    accentBg: 'bg-[#1d4ed8]',
    category: 'OTC Desks',
    headline: 'Waived Cold-Storage Custody Fees for 60 Days',
    description:
      'Institutional corporate treasury accounts skip initial vault onboarding charges and enjoy complimentary multi-approver governance setup.',
    discountBadge: '60d Zero Custody',
    feeDiscountPercent: 100,
    maxBonusUsd: 2500,
    code: 'VISTAPRIME',
    validUntil: 'May 31, 2027',
    expirySort: '2027-05-31',
    minDeposit: '$50,000',
    eligibility: 'Verified US & EU institutional entities',
    featured: true,
    affiliateUrl: 'https://www.coinbase.com/prime?ref=VISTAPRIME',
  },
  {
    id: 'ref-binance',
    platform: 'Binance VIP & Spot',
    monogram: 'BN',
    accentBg: 'bg-[#0f172a]',
    category: 'Spot Exchanges',
    headline: 'Lifetime 20% Trading Fee Discount + $600 Rebate',
    description:
      'Claim a permanent spot commission reduction paired with tiered trading fee rebate vouchers unlocked by completing initial volume milestones.',
    discountBadge: 'Up to $600 Bonus',
    feeDiscountPercent: 20,
    maxBonusUsd: 600,
    code: 'VISTAVIP20',
    validUntil: 'Dec 31, 2027',
    expirySort: '2027-12-31',
    minDeposit: '$50',
    eligibility: 'New accounts in eligible global regions',
    featured: true,
    affiliateUrl: 'https://www.binance.com/en/register?ref=VISTAVIP20',
  },
  {
    id: 'ref-bitgo',
    platform: 'BitGo Prime',
    monogram: 'BG',
    accentBg: 'bg-[#334155]',
    category: 'Custody',
    headline: '$500 OTC Execution Fee Credit on Multi-Sig Vaults',
    description:
      'Offset execution costs across your opening institutional trades settling natively inside BitGo’s regulated cold-storage custody network.',
    discountBadge: '$500 Fee Credit',
    feeDiscountPercent: 15,
    maxBonusUsd: 500,
    code: 'VISTACUSTODY',
    validUntil: 'Apr 30, 2027',
    expirySort: '2027-04-30',
    minDeposit: '$100,000',
    eligibility: 'Corporate & family office accounts',
    featured: false,
    affiliateUrl: 'https://www.bitgo.com/services/prime?ref=VISTACUSTODY',
  },
  {
    id: 'ref-bybit',
    platform: 'Bybit Institutional',
    monogram: 'BY',
    accentBg: 'bg-[#1e3a8a]',
    category: 'Derivatives',
    headline: 'Up to $5,000 Deposit Reward + 15% Fee Discount',
    description:
      'Designed for active perpetuals traders and delta-neutral desks seeking unified margin accounts and low taker fees across major pairs.',
    discountBadge: 'Up to $5,000',
    feeDiscountPercent: 15,
    maxBonusUsd: 5000,
    code: 'VISTAPERPS',
    validUntil: 'Aug 31, 2027',
    expirySort: '2027-08-31',
    minDeposit: '$500',
    eligibility: 'Non-restricted jurisdictions only',
    featured: true,
    affiliateUrl: 'https://www.bybit.com/register?affiliate_id=VISTAPERPS',
  },
  {
    id: 'ref-okx',
    platform: 'OKX Exchange',
    monogram: 'OK',
    accentBg: 'bg-[#0f172a]',
    category: 'Derivatives',
    headline: '25% Mystery Rebate & Zero-Fee Stablecoin Pairs',
    description:
      'Access deep order-book liquidity on BTC/USDT and ETH/USDC perpetuals with discounted portfolio margin execution fees.',
    discountBadge: '25% Rebate',
    feeDiscountPercent: 25,
    maxBonusUsd: 1500,
    code: 'VISTAOKX25',
    validUntil: 'Sep 15, 2027',
    expirySort: '2027-09-15',
    minDeposit: '$100',
    eligibility: 'New verified global traders',
    featured: false,
    affiliateUrl: 'https://www.okx.com/join/VISTAOKX25',
  },
  {
    id: 'ref-gemini',
    platform: 'Gemini eOTC',
    monogram: 'GM',
    accentBg: 'bg-[#0369a1]',
    category: 'Spot Exchanges',
    headline: '$150 BTC Welcome Credit on ActiveTrader',
    description:
      'Receive $150 credited in Bitcoin after trading $5,000 within 30 days on Gemini ActiveTrader or the $10k-minimum eOTC web desk.',
    discountBadge: '$150 BTC Bonus',
    feeDiscountPercent: 10,
    maxBonusUsd: 150,
    code: 'VISTAGEM15',
    validUntil: 'Jul 15, 2027',
    expirySort: '2027-07-15',
    minDeposit: '$500',
    eligibility: 'US, UK, EU & Singapore residents',
    featured: false,
    affiliateUrl: 'https://www.gemini.com/institutions?ref=VISTAGEM15',
  },
  {
    id: 'ref-anchorage',
    platform: 'Anchorage Digital',
    monogram: 'AD',
    accentBg: 'bg-[#047857]',
    category: 'Custody',
    headline: 'Complimentary Treasury Audit & Settlement Setup',
    description:
      'Partner federally chartered custody onboarding including a complimentary counterparty risk workshop for registered funds.',
    discountBadge: 'Free Onboarding',
    feeDiscountPercent: 100,
    maxBonusUsd: 2000,
    code: 'VISTAANCHOR',
    validUntil: 'Oct 31, 2027',
    expirySort: '2027-10-31',
    minDeposit: '$250,000',
    eligibility: 'Institutional funds & DAOs',
    featured: false,
    affiliateUrl: 'https://www.anchorage.com/?ref=VISTAANCHOR',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-custody-singapore',
    title: 'Singapore Expands Institutional Digital Asset Custody Framework for 2027',
    excerpt:
      'Updated MAS licensing rules streamline segregated cold-storage approvals for regional banks and global OTC liquidity providers operating across APAC.',
    category: 'Regulation',
    date: 'Dec 28, 2026',
    readTime: '4 min read',
    author: 'Elena Kovacs',
    image: EDITORIAL_IMAGES.newsCustody,
    imageCaption: 'Financial district skyline in Singapore, where MAS-licensed custody volumes climbed steadily through 2026.',
    featured: true,
    body: [
      'The Monetary Authority of Singapore has published finalized technical standards governing segregated institutional digital asset custody, clearing a path for regional commercial banks to offer direct settlement alongside licensed OTC desks in early 2027.',
      'Under the revised regime, qualified custodians may integrate multi-party computation (MPC) signing policies without holding full air-gapped hardware copies in a single vault, provided continuous independent proof-of-reserves attestations remain publicly auditable.',
      'Liquidity providers including B2C2, Cumberland, and Kraken welcomed the clarity, noting that corporate treasury clients in Asia-Pacific have repeatedly cited cross-border settlement friction as their primary barrier to increasing digital asset allocations.',
    ],
  },
  {
    id: 'news-stablecoin-t0',
    title: 'Corporate Treasuries Shift Cross-Border FX Settlement Toward T+0 Stablecoin Rails',
    excerpt:
      'Survey data from 140 mid-market CFOs highlights growing reliance on regulated USD stablecoins to eliminate weekend wire cut-off delays.',
    category: 'Infrastructure',
    date: 'Dec 26, 2026',
    readTime: '5 min read',
    author: 'Marcus Halstead',
    image: EDITORIAL_IMAGES.newsStablecoin,
    imageCaption: 'Treasury desks increasingly pair traditional banking wires with regulated stablecoin rails to bridge weekend gaps.',
    body: [
      'More than a third of surveyed multinational finance teams managing $50 million to $500 million in annual cross-border vendor payouts now pilot regulated USD stablecoin settlement through OTC prime desks, cutting average transfer cycles from 48 hours to under four minutes.',
      'The shift is driven less by speculative crypto exposure and more by working capital efficiency: traditional correspondent banking cut-offs strand liquidity across holidays and Friday afternoons, particularly on USD-to-SGD and EUR-to-BRL corridors.',
      'Accountants note that modern reconciliation software exported directly from Coinbase Prime and BitGo Trust has removed much of the manual ledger headache that deterred conservative controllers three years ago.',
    ],
  },
  {
    id: 'news-etf-otc-flows',
    title: 'Spot ETF Authorized Participants Drive Record Share of Weekly OTC Block Volume',
    excerpt:
      'Off-exchange creation baskets accounted for over 64% of institutional BTC spot turnover during December rebalancing windows.',
    category: 'Markets',
    date: 'Dec 23, 2026',
    readTime: '3 min read',
    author: 'Daniel Okonkwo',
    image: EDITORIAL_IMAGES.newsEtf,
    imageCaption: 'Institutional inflows routed through London and New York desks dominated December spot market structure.',
    body: [
      'Off-exchange block volume tied to spot exchange-traded fund creations and redemptions hit a new quarterly peak in December, underscoring how deeply principal OTC desks now anchor cryptocurrency price discovery.',
      'Market structure analysts point out that routing large creation baskets through bilateral desks rather than lit order books sharply compresses intraday slippage, explaining why realized volatility on headline-free trading days declined relative to prior cycles.',
      'Several mid-tier exchanges are responding by launching automated electronic RFQ portals designed specifically to retain corporate and RIA block flow inside their own custody perimeter.',
    ],
  },
  {
    id: 'news-fix-api',
    title: 'Why Institutional Crypto Desks Are Standardizing on FIX 4.4 Over Custom WebSockets',
    excerpt:
      'Buy-side execution management systems demand deterministic latency and drop-copy reconciliation before expanding digital asset mandates.',
    category: 'Infrastructure',
    date: 'Dec 20, 2026',
    readTime: '6 min read',
    author: 'Claire Bennett',
    body: [
      'Traditional multi-asset trading desks rarely rewrite their core order management systems for a single emerging asset class. As digital asset allocations move from side pockets to core portfolios, OTC desks supporting mature FIX 4.4 drop-copy feeds win disproportionate share.',
      'Electronic market makers report that FIX adoption also simplifies post-trade best-execution audits required by European MiCA reporting obligations and institutional fiduciary committees.',
    ],
  },
  {
    id: 'news-mica-compliance',
    title: 'European OTC Desks Report Surge in MiCA-Compliant Euro Stablecoin Pairs',
    excerpt:
      'Regulated EUR-denominated liquidity pools gained traction across Frankfurt, Paris, and Zurich wealth desks in Q4.',
    category: 'Regulation',
    date: 'Dec 17, 2026',
    readTime: '4 min read',
    author: 'Elena Kovacs',
    body: [
      'Following full implementation of the EU Markets in Crypto-Assets framework, European wealth managers have steadily rotated off offshore USD-paired venues into regulated euro-pegged liquidity pools cleared by passported entities.',
      'Spreads on EUR/BTC and EUR/ETH block quotes narrowed by roughly 4 basis points quarter-over-quarter as additional principal dealers stepped in to quote two-way euro sizes.',
    ],
  },
  {
    id: 'news-basis-spreads',
    title: 'Q4 Market Structure Brief: Bitcoin Basis Spreads Stabilize Near 9% Annualized',
    excerpt:
      'Vista Research examines how deeper institutional options markets are dampening extreme leverage swings across quarterly futures curves.',
    category: 'Research',
    date: 'Dec 14, 2026',
    readTime: '7 min read',
    author: 'Vista Editorial Team',
    body: [
      'Annualized three-month basis spreads on regulated Bitcoin futures remained tightly range-bound around 8.5% to 9.8% throughout Q4, reflecting disciplined cash-and-carry capital deployment by institutional hedge funds.',
      'This steadier yield profile has simultaneously boosted demand for collateralized OTC lending desks able to pledge spot holdings inside segregated third-party custody vaults.',
    ],
  },
];

export const ARTICLE_TOC = [
  { id: 'overview', label: 'Market Overview & Methodology' },
  { id: 'comparison', label: 'Side-by-Side Comparison Table' },
  { id: 'review-kraken-otc', label: '1. Kraken OTC Review' },
  { id: 'review-coinbase-prime', label: '2. Coinbase Prime Review' },
  { id: 'review-cumberland-drw', label: '3. Cumberland DRW Review' },
  { id: 'review-b2c2', label: '4. B2C2 Review' },
  { id: 'review-bitgo-prime', label: '5. BitGo Prime Review' },
  { id: 'review-gemini-eotc', label: '6. Gemini eOTC Review' },
  { id: 'how-to-choose', label: 'How to Choose an OTC Desk' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export const ARTICLE_FAQS = [
  {
    question: 'What is the minimum trade size for a crypto OTC desk?',
    answer:
      'Minimums vary substantially by desk tier. Electronic entry-level OTC portals like Gemini eOTC accept firm block requests starting at $10,000, Coinbase Prime starts at $50,000, and flagship institutional desks like Kraken OTC, B2C2, and BitGo Prime begin at $100,000. Pure principal liquidity desks such as Cumberland DRW generally require $250,000 or more per ticket.',
  },
  {
    question: 'How are crypto OTC trading fees calculated?',
    answer:
      'Unlike retail spot exchanges that charge a separate percentage commission on top of the displayed price, OTC desks quote a single all-in net price. The desk’s fee is built directly into the bid-ask spread—typically ranging between 0.05% (5 bps) and 0.45% (45 bps) depending on pair liquidity, trade size, and market volatility.',
  },
  {
    question: 'Does executing via an OTC desk reduce slippage?',
    answer:
      'Yes. Because OTC transactions settle bilaterally off public order books, large purchases or liquidations do not consume resting book depth or signal trading intent to algorithmic front-runners. You receive one guaranteed price for the entire block size.',
  },
  {
    question: 'Do referral codes apply to institutional OTC accounts?',
    answer:
      'Verified partner codes on hybrid platforms—including Kraken, Coinbase Prime, BitGo Prime, and Gemini—can unlock exchange fee rebates, waived custody onboarding windows, or execution fee credits. Pure principal market makers like Cumberland and B2C2 negotiate custom bilateral spreads directly during KYB onboarding.',
  },
];
