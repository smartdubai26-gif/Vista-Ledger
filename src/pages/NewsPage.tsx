import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageRoute } from '../data/content';
import { DbArticle } from '../lib/supabase';
import { formatDisplayDate } from '../lib/dataService';
import { EditorialImage } from '../components/EditorialImage';
import { NewsSkeleton } from '../components/Skeletons';
import { usePageSEO } from '../hooks/usePageSEO';

interface NewsPageProps {
  articles: DbArticle[];
  loading: boolean;
  initialArticleId?: string;
  onNavigate: (route: PageRoute, targetId?: string) => void;
}

const NEWS_CATEGORIES = [
  'All',
  'Markets',
  'Regulation',
  'Infrastructure',
  'Research',
  'Reviews',
] as const;

export const NewsPage: React.FC<NewsPageProps> = ({
  articles,
  loading,
  initialArticleId,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [readingArticle, setReadingArticle] = useState<DbArticle | null>(() =>
    initialArticleId
      ? articles.find((a) => a.id === initialArticleId) || null
      : null
  );

  usePageSEO({
    title: readingArticle
      ? `${readingArticle.title} | Vista News`
      : 'Latest Crypto & Market News | Vista',
    description: readingArticle
      ? readingArticle.excerpt
      : 'Daily institutional crypto news, global market structure reports, custody frameworks, and digital asset regulation coverage from Vista.',
    path: '/news',
    type: readingArticle ? 'article' : 'website',
    image: readingArticle?.cover_image ?? undefined,
  });

  useEffect(() => {
    if (initialArticleId && articles.length > 0) {
      const found = articles.find((a) => a.id === initialArticleId);
      if (found) {
        setReadingArticle(found);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [initialArticleId, articles]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [articles, selectedCategory]);

  if (readingArticle) {
    const paragraphs = readingArticle.content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <button
          type="button"
          onClick={() => setReadingArticle(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back to Newsroom
        </button>

        <article className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
            {readingArticle.category}
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-slate-950 leading-tight tracking-tight">
            {readingArticle.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            {readingArticle.excerpt}
          </p>
          <p className="mt-5 pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-500">
            By{' '}
            <strong className="font-semibold text-slate-900">
              {readingArticle.author}
            </strong>{' '}
            · {formatDisplayDate(readingArticle.published_at)} ·{' '}
            {readingArticle.read_time}
          </p>

          {readingArticle.cover_image && (
            <div className="mt-7">
              <EditorialImage
                src={readingArticle.cover_image}
                alt={readingArticle.title}
                aspectClass="aspect-[16/9]"
                caption={readingArticle.image_caption ?? undefined}
                priority
              />
            </div>
          )}

          <div className="mt-8 space-y-5 text-base text-slate-700 leading-[1.78] max-w-2xl">
            {paragraphs.map((para, idx) => (
              <p key={idx} className={idx === 0 ? 'editorial-dropcap' : ''}>
                {para}
              </p>
            ))}
          </div>

          <div className="mt-12 rounded-lg border border-slate-200 bg-slate-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-blue-600">
                Featured Research
              </p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                Read our 2026 Best Crypto OTC Trading Platforms Benchmark
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('article')}
              className="px-4 py-2.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Full Review
            </button>
          </div>
        </article>
      </main>
    );
  }

  const lead = filtered[0];
  const secondaryVisual = filtered.slice(1, 3);
  const archive = filtered.slice(3);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
            Vista Newsroom
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-slate-950 tracking-tight">
            Global Crypto &amp; Market Insights
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Dispatches covering institutional liquidity, digital asset
            regulation, custody infrastructure, and global market structure.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter news by topic"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
        >
          {NEWS_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </header>

      {loading ? (
        <div className="mt-10">
          <NewsSkeleton />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-lg border border-slate-200 bg-slate-50 py-14 px-6 text-center">
          <p className="text-base font-semibold text-slate-900">
            No published stories in {selectedCategory} yet.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-4 px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-semibold cursor-pointer"
          >
            Show all stories
          </button>
        </div>
      ) : (
        <>
          {/* Tier 1: Lead Story */}
          {lead && (
            <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {lead.cover_image && (
                <div className="lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => setReadingArticle(lead)}
                    className="block w-full text-left cursor-pointer group"
                  >
                    <EditorialImage
                      src={lead.cover_image}
                      alt={lead.title}
                      aspectClass="aspect-[16/10]"
                      priority
                    />
                  </button>
                </div>
              )}
              <div
                className={`${
                  lead.cover_image ? 'lg:col-span-5' : 'lg:col-span-12'
                } flex flex-col justify-center`}
              >
                <p className="text-xs font-medium text-blue-600">
                  {lead.category} · {formatDisplayDate(lead.published_at)} ·{' '}
                  {lead.read_time}
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-bold text-slate-950 leading-tight tracking-tight">
                  <button
                    type="button"
                    onClick={() => setReadingArticle(lead)}
                    className="text-left hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {lead.title}
                  </button>
                </h2>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                  {lead.excerpt}
                </p>
                <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    By <strong className="text-slate-800">{lead.author}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReadingArticle(lead)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    Read story
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Tier 2: Secondary Features */}
          {secondaryVisual.length > 0 && (
            <section className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-8">
              {secondaryVisual.map((article) => (
                <article key={article.id} className="flex flex-col">
                  {article.cover_image && (
                    <button
                      type="button"
                      onClick={() => setReadingArticle(article)}
                      className="block w-full cursor-pointer mb-4"
                    >
                      <EditorialImage
                        src={article.cover_image}
                        alt={article.title}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                  )}
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-blue-600">
                      {article.category}
                    </span>{' '}
                    · {formatDisplayDate(article.published_at)} ·{' '}
                    {article.read_time}
                  </p>
                  <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-slate-950 leading-snug">
                    <button
                      type="button"
                      onClick={() => setReadingArticle(article)}
                      className="text-left hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      {article.title}
                    </button>
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                    {article.excerpt}
                  </p>
                </article>
              ))}
            </section>
          )}

          {/* Tier 3: Editorial Archive List */}
          {archive.length > 0 && (
            <section className="mt-12 pt-10 border-t border-slate-200">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recent Dispatches
              </h2>
              <div className="mt-4 divide-y divide-slate-200">
                {archive.map((article) => (
                  <article
                    key={article.id}
                    className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline"
                  >
                    <p className="md:col-span-3 text-xs text-slate-500">
                      {article.category} ·{' '}
                      {formatDisplayDate(article.published_at)}
                    </p>
                    <div className="md:col-span-7">
                      <h3 className="text-lg font-semibold text-slate-900">
                        <button
                          type="button"
                          onClick={() => setReadingArticle(article)}
                          className="text-left hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {article.excerpt}
                      </p>
                    </div>
                    <p className="md:col-span-2 md:text-right text-xs text-slate-500">
                      {article.read_time}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
};
