import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  MousePointerClick,
  Tag,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  DbArticle,
  DbOtcDesk,
  DbReferralCode,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import {
  fetchArticles,
  fetchOtcDesks,
  fetchReferralCodes,
} from '../lib/dataService';
import { PageRoute } from '../data/content';
import { usePageSEO } from '../hooks/usePageSEO';
import { VistaLogo } from '../components/Navbar';
import { ArticlesManager } from '../components/admin/ArticlesManager';
import { ReferralsManager } from '../components/admin/ReferralsManager';
import { OtcDesksManager } from '../components/admin/OtcDesksManager';

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
  onDataChange: () => Promise<void>;
  onNotify: (message: string) => void;
}

type AdminTab = 'overview' | 'articles' | 'referrals' | 'desks';

export const AdminPage: React.FC<AdminPageProps> = ({
  onNavigate,
  onDataChange,
  onNotify,
}) => {
  usePageSEO({
    title: 'Admin Dashboard | Vista',
    description: 'Manage Vista articles, OTC desk benchmarks, and verified referral codes.',
    path: '/admin',
    type: 'website',
  });

  // Supabase session state
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(isSupabaseConfigured);
  const [previewUnlocked, setPreviewUnlocked] = useState(false);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [articles, setArticles] = useState<DbArticle[]>([]);
  const [referrals, setReferrals] = useState<DbReferralCode[]>([]);
  const [desks, setDesks] = useState<DbOtcDesk[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session ?? null);
        setAuthChecking(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [artData, refData, deskData] = await Promise.all([
        fetchArticles({ includeUnpublished: true }),
        fetchReferralCodes({ includeInactive: true }),
        fetchOtcDesks(),
      ]);
      setArticles(artData);
      setReferrals(refData);
      setDesks(deskData);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const isAuthorized = isSupabaseConfigured ? Boolean(session) : previewUnlocked;

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    }
  }, [isAuthorized, loadAll]);

  const handleRefresh = useCallback(async () => {
    await loadAll();
    await onDataChange();
  }, [loadAll, onDataChange]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSigningIn(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
      } else {
        setEmail('');
        setPassword('');
        onNotify('Signed in to Vista Admin.');
      }
    } catch {
      setAuthError('Unable to sign in. Please verify your credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setPreviewUnlocked(false);
    onNotify('Signed out.');
  };

  // Loading session check
  if (authChecking) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Checking session...</p>
      </main>
    );
  }

  // Protected Login Screen
  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
          <div className="px-7 pt-7 pb-5 border-b border-slate-100">
            <div className="flex items-center justify-between gap-4">
              <VistaLogo />
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Lock size={13} aria-hidden="true" />
                Admin Console
              </span>
            </div>
            <h1 className="mt-5 font-serif text-2xl font-bold text-slate-950">
              Editorial Sign In
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Manage published articles, OTC desk benchmarks, and verified
              exchange referral codes.
            </p>
          </div>

          <div className="p-7">
            {isSupabaseConfigured ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    className="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="text-sm text-rose-600">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full h-11 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {signingIn ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed space-y-2">
                  <p className="font-semibold text-slate-900">
                    Local Preview Workspace
                  </p>
                  <p className="text-xs text-slate-600">
                    Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>{' '}
                    and run <code className="font-mono">supabase/schema.sql</code>{' '}
                    to enforce Supabase Auth and Row Level Security in
                    production. Changes made in preview persist locally in your
                    browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewUnlocked(true)}
                  className="w-full h-11 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Open Preview Dashboard
                </button>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => onNavigate('article')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft size={13} />
                Return to Vista public site
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const activeReferrals = referrals.filter((r) => r.is_active).length;
  const totalClicks = referrals.reduce((sum, r) => sum + (r.clicks_count || 0), 0);
  const topReferrals = [...referrals]
    .sort((a, b) => b.clicks_count - a.clicks_count)
    .slice(0, 5);

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'articles', label: 'Articles', icon: <FileText size={16} /> },
    { id: 'referrals', label: 'Referral Codes', icon: <Tag size={16} /> },
    { id: 'desks', label: 'OTC Desks', icon: <Building2 size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('article')}
              className="cursor-pointer shrink-0"
              aria-label="Go to Vista public site"
            >
              <VistaLogo dark />
            </button>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline text-sm font-medium text-slate-300 whitespace-nowrap">
              Admin Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('article')}
              className="h-9 px-3 rounded-md border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 whitespace-nowrap cursor-pointer"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="h-9 px-3 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Heading + Tab Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-slate-200">
          <div>
            <h1 className="font-serif text-3xl font-bold text-slate-950 tracking-tight">
              Vista Content &amp; Affiliate CMS
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isSupabaseConfigured
                ? `Signed in as ${session?.user?.email}`
                : 'Local preview mode — connect Supabase environment variables for live production sync.'}
            </p>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="mt-8">
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-lg border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-8">
              {/* KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Total Articles
                    </span>
                    <FileText size={16} aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                    {articles.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {articles.filter((a) => a.is_published).length} published
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Active Referral Codes
                    </span>
                    <Tag size={16} aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
                    {activeReferrals}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {referrals.length} total configured
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Total OTC Desks
                    </span>
                    <Building2 size={16} aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                    {desks.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Listed in comparison table
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Total Affiliate Clicks
                    </span>
                    <MousePointerClick size={16} aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-semibold text-blue-600 tabular-nums">
                    {totalClicks.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Tracked across all codes
                  </p>
                </div>
              </div>

              {/* Top Performing Referral Codes & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Top Performing Referral Codes
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('referrals')}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      Manage all
                    </button>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 px-6">Exchange</th>
                        <th className="py-2.5 px-3">Code</th>
                        <th className="py-2.5 px-3">Incentive</th>
                        <th className="py-2.5 px-6 text-right">Clicks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {topReferrals.map((offer) => (
                        <tr key={offer.id}>
                          <td className="py-3 px-6 font-medium text-slate-900">
                            {offer.exchange_name}
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-slate-700">
                            {offer.code}
                          </td>
                          <td className="py-3 px-3 text-emerald-700 text-xs font-semibold">
                            {offer.bonus_text}
                          </td>
                          <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-900 text-right tabular-nums">
                            {offer.clicks_count.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-4 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Quick Management
                  </h2>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('articles')}
                      className="w-full h-10 px-4 rounded-md border border-slate-200 hover:border-blue-600 text-sm font-medium text-slate-800 hover:text-blue-700 text-left transition-colors cursor-pointer"
                    >
                      Publish or edit Newsroom stories
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('referrals')}
                      className="w-full h-10 px-4 rounded-md border border-slate-200 hover:border-emerald-600 text-sm font-medium text-slate-800 hover:text-emerald-700 text-left transition-colors cursor-pointer"
                    >
                      Update referral codes &amp; valid dates
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('desks')}
                      className="w-full h-10 px-4 rounded-md border border-slate-200 hover:border-blue-600 text-sm font-medium text-slate-800 hover:text-blue-700 text-left transition-colors cursor-pointer"
                    >
                      Edit OTC desk fees &amp; minimums
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'articles' ? (
            <ArticlesManager
              articles={articles}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          ) : activeTab === 'referrals' ? (
            <ReferralsManager
              offers={referrals}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          ) : (
            <OtcDesksManager
              desks={desks}
              referralCodes={referrals}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
        </div>
      </div>
    </div>
  );
};
