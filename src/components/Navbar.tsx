import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Search, X, ArrowUpRight } from 'lucide-react';
import {
  NEWS_ARTICLES,
  OTC_PLATFORMS,
  PageRoute,
  REFERRAL_OFFERS,
} from '../data/content';

interface NavbarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute, targetId?: string) => void;
  readingProgress?: number;
}

export function VistaLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M3 5.5L10.2 19H13.8L21 5.5H17.1L12 15.2L6.9 5.5H3Z"
          fill={dark ? '#FFFFFF' : '#0F172A'}
        />
        <path
          d="M12 10.6L14.4 5.5H9.6L12 10.6Z"
          fill={dark ? '#10B981' : '#2563EB'}
        />
      </svg>
      <span
        className={`font-sans text-[19px] font-bold tracking-[-0.03em] ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Vista
      </span>
    </span>
  );
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'news', label: 'News' },
  { route: 'article', label: 'Trade Crypto' },
  { route: 'referrals', label: 'Referral Codes' },
  { route: 'contact', label: 'Contact Us' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  onNavigate,
  readingProgress = 0,
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { platforms: [], offers: [], news: [] };

    const platforms = OTC_PLATFORMS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.bestFor.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.regulation.toLowerCase().includes(q)
    ).slice(0, 3);

    const offers = REFERRAL_OFFERS.filter(
      (o) =>
        o.platform.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.discountBadge.toLowerCase().includes(q)
    ).slice(0, 3);

    const news = NEWS_ARTICLES.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.excerpt.toLowerCase().includes(q)
    ).slice(0, 3);

    return { platforms, offers, news };
  }, [query]);

  const hasResults =
    results.platforms.length > 0 ||
    results.offers.length > 0 ||
    results.news.length > 0;

  const handleSelectResult = (route: PageRoute, targetId?: string) => {
    setSearchFocused(false);
    setQuery('');
    setMobileMenuOpen(false);
    onNavigate(route, targetId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark + icon */}
        <button
          type="button"
          onClick={() => handleSelectResult('article')}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-sm"
          aria-label="Vista Home"
        >
          <VistaLogo />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelectResult(item.route)}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-[2px] transition-opacity ${
                    isActive
                      ? 'bg-blue-600 opacity-100'
                      : 'bg-slate-300 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Live Search bar + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div ref={searchRef} className="relative hidden sm:block">
            <label htmlFor="vista-search" className="sr-only">
              Search reviews, news, and referral codes
            </label>
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="vista-search"
              type="search"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search exchanges, codes..."
              className="w-52 lg:w-64 h-9 pl-9 pr-8 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}

            {searchFocused && query.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-50">
                {!hasResults ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-sm text-slate-600">
                      No matches for &ldquo;{query}&rdquo;.
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try searching Kraken, Coinbase, custody, or VISTAOTC20.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100">
                    {results.platforms.length > 0 && (
                      <div className="p-2">
                        <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          OTC Desk Reviews
                        </p>
                        {results.platforms.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              handleSelectResult('article', `review-${p.id}`)
                            }
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {p.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {p.bestFor} · {p.minTrade} min
                              </p>
                            </div>
                            <ArrowUpRight
                              size={14}
                              className="text-slate-400 shrink-0"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {results.offers.length > 0 && (
                      <div className="p-2">
                        <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          Referral Codes
                        </p>
                        {results.offers.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => handleSelectResult('referrals', o.id)}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {o.platform}
                              </p>
                              <p className="text-xs text-emerald-700 font-medium truncate">
                                {o.discountBadge} ·{' '}
                                <span className="font-mono">{o.code}</span>
                              </p>
                            </div>
                            <ArrowUpRight
                              size={14}
                              className="text-slate-400 shrink-0"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {results.news.length > 0 && (
                      <div className="p-2">
                        <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          Latest News
                        </p>
                        {results.news.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleSelectResult('news', n.id)}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 line-clamp-1">
                                {n.title}
                              </p>
                              <p className="text-xs text-slate-500">
                                {n.category} · {n.date}
                              </p>
                            </div>
                            <ArrowUpRight
                              size={14}
                              className="text-slate-400 shrink-0"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Subtle reading progress indicator on the hero article */}
      {activeRoute === 'article' && readingProgress > 0 && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-slate-100 overflow-hidden"
        >
          <div
            className="h-full bg-blue-600 origin-left transition-transform duration-150"
            style={{ transform: `scaleX(${Math.min(1, readingProgress)})` }}
          />
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <div className="relative sm:hidden">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exchanges, codes..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          {query.trim().length > 0 && smHiddenResults()}

          <nav className="flex flex-col divide-y divide-slate-100">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelectResult(item.route)}
                className={`py-3 text-left text-base font-medium cursor-pointer ${
                  activeRoute === item.route
                    ? 'text-blue-600'
                    : 'text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );

  function smHiddenResults() {
    if (!hasResults) {
      return (
        <p className="text-xs text-slate-500 sm:hidden">
          No results found for &ldquo;{query}&rdquo;.
        </p>
      );
    }
    return (
      <div className="sm:hidden border border-slate-200 rounded-md divide-y divide-slate-100 bg-slate-50">
        {results.platforms.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleSelectResult('article', `review-${p.id}`)}
            className="w-full text-left px-3 py-2 text-sm text-slate-900"
          >
            {p.name} <span className="text-slate-500">· Review</span>
          </button>
        ))}
        {results.offers.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => handleSelectResult('referrals', o.id)}
            className="w-full text-left px-3 py-2 text-sm text-slate-900"
          >
            {o.platform}{' '}
            <span className="font-mono text-emerald-700">{o.code}</span>
          </button>
        ))}
        {results.news.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => handleSelectResult('news', n.id)}
            className="w-full text-left px-3 py-2 text-sm text-slate-900 line-clamp-1"
          >
            {n.title}
          </button>
        ))}
      </div>
    );
  }
};
