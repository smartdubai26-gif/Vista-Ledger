import { useCallback, useEffect, useRef, useState } from 'react';
import { PageRoute } from './data/content';
import {
  DbArticle,
  DbOtcDesk,
  DbReferralCode,
} from './lib/supabase';
import {
  fetchArticles,
  fetchOtcDesks,
  fetchReferralCodes,
  trackReferralClick,
} from './lib/dataService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import {
  ClaimOfferPayload,
  ClaimRewardModal,
} from './components/ClaimRewardModal';
import { ArticlePage } from './pages/ArticlePage';
import { ReferralCodesPage } from './pages/ReferralCodesPage';
import { NewsPage } from './pages/NewsPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const ROUTE_PATHS: Record<PageRoute, string> = {
  article: '/',
  referrals: '/referral-codes',
  news: '/news',
  contact: '/contact',
  admin: '/admin',
};

function getRouteFromPath(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/referral-codes') return 'referrals';
  if (clean === '/news') return 'news';
  if (clean === '/contact') return 'contact';
  if (clean === '/admin') return 'admin';
  return 'article';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined'
      ? getRouteFromPath(window.location.pathname)
      : 'article'
  );
  const [targetId, setTargetId] = useState<string | undefined>(undefined);
  const [readingProgress, setReadingProgress] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [claimOffer, setClaimOffer] = useState<ClaimOfferPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Dynamic CMS state (live Supabase with graceful mock fallback)
  const [articles, setArticles] = useState<DbArticle[]>([]);
  const [referralCodes, setReferralCodes] = useState<DbReferralCode[]>([]);
  const [otcDesks, setOtcDesks] = useState<DbOtcDesk[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const loadPublicData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [artRows, refRows, deskRows] = await Promise.all([
        fetchArticles(),
        fetchReferralCodes(),
        fetchOtcDesks(),
      ]);
      setArticles(artRows);
      setReferralCodes(refRows);
      setOtcDesks(deskRows);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
      setTargetId(undefined);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track subtle reading progress on the hero article view
  useEffect(() => {
    if (route !== 'article') {
      setReadingProgress(0);
      return;
    }
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setReadingProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const handleNavigate = useCallback((nextRoute: PageRoute, id?: string) => {
    setRoute(nextRoute);
    setTargetId(id);

    const nextPath = ROUTE_PATHS[nextRoute];
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({ route: nextRoute }, '', nextPath);
    }

    if (nextRoute === 'article' && id) {
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 88;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 60);
    } else if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleCopyCode = useCallback(
    (code: string, platform: string) => {
      notify(`Code ${code} copied for ${platform}.`);
    },
    [notify]
  );

  const handleClaimReward = useCallback(
    (payload: ClaimOfferPayload) => {
      const matched = referralCodes.find(
        (r) => r.code.toUpperCase() === payload.code.toUpperCase()
      );
      trackReferralClick(matched?.id ?? payload.code).then(() => {
        if (matched) {
          setReferralCodes((prev) =>
            prev.map((item) =>
              item.id === matched.id
                ? { ...item, clicks_count: item.clicks_count + 1 }
                : item
            )
          );
        }
      });
      setClaimOffer(payload);
    },
    [referralCodes]
  );

  // Dedicated protected Admin route
  if (route === 'admin') {
    return (
      <>
        <AdminPage
          onNavigate={handleNavigate}
          onDataChange={loadPublicData}
          onNotify={notify}
        />
        <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        activeRoute={route}
        onNavigate={handleNavigate}
        readingProgress={readingProgress}
      />

      <div className="flex-1">
        {route === 'article' && (
          <ArticlePage
            desks={otcDesks}
            referralCodes={referralCodes}
            articles={articles}
            loading={dataLoading}
            onNavigate={handleNavigate}
            onCopyCode={handleCopyCode}
            onClaimReward={handleClaimReward}
          />
        )}
        {route === 'referrals' && (
          <ReferralCodesPage
            offers={referralCodes}
            loading={dataLoading}
            highlightOfferId={targetId}
            onCopyCode={handleCopyCode}
            onClaimReward={handleClaimReward}
          />
        )}
        {route === 'news' && (
          <NewsPage
            articles={articles}
            loading={dataLoading}
            initialArticleId={targetId}
            onNavigate={handleNavigate}
          />
        )}
        {route === 'contact' && <ContactPage onNotify={notify} />}
      </div>

      <Footer onNavigate={handleNavigate} onNotify={notify} />

      <ClaimRewardModal
        offer={claimOffer}
        onClose={() => setClaimOffer(null)}
        onCopyCode={handleCopyCode}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
