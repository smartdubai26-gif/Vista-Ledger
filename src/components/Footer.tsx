import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { PageRoute } from '../data/content';
import { VistaLogo } from './Navbar';

interface FooterProps {
  onNavigate: (route: PageRoute, targetId?: string) => void;
  onNotify: (message: string) => void;
}

const STORAGE_KEY = 'vista_newsletter_email';

export const Footer: React.FC<FooterProps> = ({ onNavigate, onNotify }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
    if (!isValid) {
      setError('Please enter a valid work or personal email address.');
      return;
    }
    setError('');
    setSubscribedEmail(cleaned);
    try {
      localStorage.setItem(STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage quota issues in restricted iframes
    }
    setEmail('');
    onNotify('Subscribed to the Vista Weekly Brief.');
  };

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-300">
      {/* Newsletter Subscription Band */}
      <div className="border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider uppercase text-emerald-400">
              Weekly Market Intelligence
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-[34px] font-semibold text-white tracking-tight">
              Subscribe to the Vista Weekly Brief
            </h2>
            <p className="mt-3 text-base text-slate-300/90 max-w-2xl leading-relaxed">
              Institutional liquidity reports, updated exchange fee benchmarks,
              regulatory dispatches, and verified referral offers delivered every
              Tuesday morning.
            </p>
          </div>

          <div className="lg:col-span-5">
            {subscribedEmail ? (
              <div className="bg-slate-900 border border-slate-700/80 rounded-lg p-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-600 text-white shrink-0">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      You are subscribed to the Vista Weekly Brief
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Issues will be sent to{' '}
                      <span className="text-slate-200">{subscribedEmail}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubscribedEmail(null);
                        try {
                          localStorage.removeItem(STORAGE_KEY);
                        } catch {
                          // ignore
                        }
                      }}
                      className="mt-3 text-xs font-medium text-blue-400 hover:text-blue-300 underline underline-offset-4 cursor-pointer"
                    >
                      Use a different email
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@company.com"
                    className="flex-1 h-11 px-4 rounded-md bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Subscribe
                    <ArrowRight size={15} />
                  </button>
                </div>
                {error ? (
                  <p className="text-xs text-rose-400">{error}</p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Read by 48,000+ traders, analysts, and operators. Unsubscribe
                    in one click anytime.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Sitemap & Brand */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <VistaLogo dark />
          <p className="mt-3 text-sm font-medium text-slate-200">
            Global Tech, Crypto &amp; Market Insights.
          </p>
          <p className="mt-3 text-sm text-slate-400 max-w-sm leading-relaxed">
            Vista produces independent reviews, spread audits, and institutional
            guides across global digital asset markets and financial technology.
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Coverage
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                OTC Desk Reviews
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('referrals')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Referral Codes Hub
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Latest Crypto News
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'comparison')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Fee Benchmarks
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Top Platforms
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'review-kraken-otc')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Kraken OTC
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'review-coinbase-prime')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Coinbase Prime
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'review-cumberland-drw')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Cumberland DRW
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'review-bitgo-prime')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                BitGo Prime
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Publication
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Contact Editorial Desk
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('article', 'overview')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Review Methodology
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Partner Disclosures
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Admin Console
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Legal & Risk Disclaimer */}
      <div className="border-t border-slate-800/80 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed max-w-5xl">
            <strong className="font-semibold text-slate-300">
              Affiliate &amp; Risk Disclaimer:
            </strong>{' '}
            Vista is an independent digital media publication. Some links and
            referral codes on this website are partner affiliate links; Vista may
            earn a commission if you open an account or execute qualifying trades
            through them, at zero extra cost to you—and often with exclusive fee
            rebates. Editorial evaluations, spread tables, and rankings are
            compiled independently by the Vista Editorial Team. Nothing published
            on Vista constitutes financial, investment, legal, or tax advice.
            Digital assets and over-the-counter derivatives carry substantial
            risk of loss and may not be regulated or insured in every
            jurisdiction. Always verify platform eligibility and regulatory
            licensing in your country before funding an account.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-900 text-xs text-slate-500">
            <p>© 2026 Vista Media Group. All rights reserved.</p>
            <p>London · New York · Singapore</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
