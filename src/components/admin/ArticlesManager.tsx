import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  ArticleCategory,
  DbArticle,
  slugify,
} from '../../lib/supabase';
import {
  deleteArticle,
  formatDisplayDate,
  upsertArticle,
} from '../../lib/dataService';
import { ConfirmModal } from '../ConfirmModal';

interface ArticlesManagerProps {
  articles: DbArticle[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string) => void;
}

const CATEGORIES: ArticleCategory[] = [
  'Markets',
  'Regulation',
  'Infrastructure',
  'Research',
  'Reviews',
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Markets' as ArticleCategory,
  excerpt: '',
  content: '',
  cover_image: '',
  image_caption: '',
  author: 'Vista Editorial Team',
  read_time: '4 min read',
  is_featured: false,
  is_published: true,
  published_at: new Date().toISOString().slice(0, 10),
};

export const ArticlesManager: React.FC<ArticlesManagerProps> = ({
  articles,
  onRefresh,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DbArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    );
  }, [articles, query]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      published_at: new Date().toISOString().slice(0, 10),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (article: DbArticle) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      slug: article.slug,
      category: article.category,
      excerpt: article.excerpt,
      content: article.content,
      cover_image: article.cover_image || '',
      image_caption: article.image_caption || '',
      author: article.author,
      read_time: article.read_time,
      is_featured: article.is_featured,
      is_published: article.is_published,
      published_at: article.published_at.slice(0, 10),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      setFormError('Title, excerpt, and article content are required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await upsertArticle({
        id: editingId ?? undefined,
        title: form.title,
        slug: form.slug || slugify(form.title),
        category: form.category,
        excerpt: form.excerpt,
        content: form.content,
        cover_image: form.cover_image || null,
        image_caption: form.image_caption || null,
        author: form.author,
        read_time: form.read_time,
        is_featured: form.is_featured,
        is_published: form.is_published,
        published_at: new Date(`${form.published_at}T09:00:00Z`).toISOString(),
      });
      await onRefresh();
      setModalOpen(false);
      onNotify(editingId ? 'Article updated.' : 'Article created.');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save article.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (
    article: DbArticle,
    field: 'is_published' | 'is_featured'
  ) => {
    try {
      await upsertArticle({
        ...article,
        [field]: !article[field],
      });
      await onRefresh();
      onNotify(
        field === 'is_published'
          ? !article.is_published
            ? 'Article published.'
            : 'Article moved to drafts.'
          : !article.is_featured
            ? 'Article marked as featured.'
            : 'Article removed from featured.'
      );
    } catch {
      onNotify('Failed to update article status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteArticle(deleteTarget.id);
      await onRefresh();
      onNotify('Article deleted.');
      setDeleteTarget(null);
    } catch {
      onNotify('Failed to delete article.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter articles by title or category..."
            className="w-full sm:w-72 h-10 pl-9 pr-3 rounded-md border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus size={16} />
          New Article
        </button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-3 whitespace-nowrap">Category</th>
                <th className="py-3 px-3 whitespace-nowrap">Published Date</th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-3 whitespace-nowrap">Featured</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-slate-500">
                    No articles match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => (
                  <tr key={article.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="font-semibold text-slate-900 truncate">
                        {article.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {article.author} · {article.read_time}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                      {article.category}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(article.published_at)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggle(article, 'is_published')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                          article.is_published
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {article.is_published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggle(article, 'is_featured')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                          article.is_featured
                            ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {article.is_featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          aria-label={`Edit ${article.title}`}
                          className="p-2 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(article)}
                          aria-label={`Delete ${article.title}`}
                          className="p-2 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Article Editor Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                {editingId ? 'Edit Article' : 'Create New Article'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close editor"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-4 flex-1"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: editingId ? prev.slug : slugify(e.target.value),
                    }))
                  }
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ArticleCategory,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, author: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={form.read_time}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, read_time: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Published Date
                  </label>
                  <input
                    type="date"
                    value={form.published_at}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, published_at: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Excerpt
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, excerpt: e.target.value }))
                  }
                  className="w-full p-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Body Content (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={6}
                  required
                  value={form.content}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, content: e.target.value }))
                  }
                  className="w-full p-3 rounded-md border border-slate-300 text-sm leading-relaxed focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cover Image URL (optional, https:// or /src/assets/...)
                </label>
                <input
                  type="text"
                  value={form.cover_image}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, cover_image: e.target.value }))
                  }
                  placeholder="/src/assets/images/news_institutional_custody_1798656665327.jpg"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_published: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  Published live
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  Featured story
                </label>
              </div>

              {formError && (
                <p className="text-sm text-rose-600">{formError}</p>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-md border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete article?"
        description={`This will permanently remove "${deleteTarget?.title ?? ''}" from Vista. This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
