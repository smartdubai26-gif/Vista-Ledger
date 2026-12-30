import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  DbReferralCode,
  ReferralDbCategory,
  slugify,
} from '../../lib/supabase';
import {
  deleteReferralCode,
  formatDisplayDate,
  upsertReferralCode,
} from '../../lib/dataService';
import { ConfirmModal } from '../ConfirmModal';

interface ReferralsManagerProps {
  offers: DbReferralCode[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string) => void;
}

const CATEGORIES: ReferralDbCategory[] = [
  'OTC Desks',
  'Spot Exchanges',
  'Derivatives',
  'Custody',
];

const EMPTY_FORM = {
  exchange_name: '',
  slug: '',
  code: '',
  bonus_text: '',
  fee_discount: 20,
  category: 'Spot Exchanges' as ReferralDbCategory,
  headline: '',
  description: '',
  min_deposit: '$100',
  eligibility: 'New verified accounts',
  max_bonus_usd: 500,
  affiliate_url: 'https://',
  valid_until: '2027-06-30',
  is_active: true,
  is_featured: false,
  clicks_count: 0,
};

export const ReferralsManager: React.FC<ReferralsManagerProps> = ({
  offers,
  onRefresh,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DbReferralCode | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return offers;
    return offers.filter(
      (o) =>
        o.exchange_name.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
    );
  }, [offers, query]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (offer: DbReferralCode) => {
    setEditingId(offer.id);
    setForm({
      exchange_name: offer.exchange_name,
      slug: offer.slug,
      code: offer.code,
      bonus_text: offer.bonus_text,
      fee_discount: offer.fee_discount,
      category: offer.category,
      headline: offer.headline,
      description: offer.description,
      min_deposit: offer.min_deposit,
      eligibility: offer.eligibility,
      max_bonus_usd: offer.max_bonus_usd,
      affiliate_url: offer.affiliate_url,
      valid_until: offer.valid_until.slice(0, 10),
      is_active: offer.is_active,
      is_featured: offer.is_featured,
      clicks_count: offer.clicks_count,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.exchange_name.trim() || !form.code.trim() || !form.bonus_text.trim()) {
      setFormError('Exchange name, code, and bonus badge text are required.');
      return;
    }
    if (!/^https?:\/\//i.test(form.affiliate_url.trim())) {
      setFormError('Affiliate URL must start with https:// or http://.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await upsertReferralCode({
        id: editingId ?? undefined,
        ...form,
        slug: form.slug || slugify(form.exchange_name),
      });
      await onRefresh();
      setModalOpen(false);
      onNotify(editingId ? 'Referral code updated.' : 'Referral code added.');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save referral code.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (offer: DbReferralCode) => {
    try {
      await upsertReferralCode({
        ...offer,
        is_active: !offer.is_active,
      });
      await onRefresh();
      onNotify(
        !offer.is_active
          ? `${offer.exchange_name} code activated.`
          : `${offer.exchange_name} code paused.`
      );
    } catch {
      onNotify('Failed to update referral status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReferralCode(deleteTarget.id);
      await onRefresh();
      onNotify('Referral code deleted.');
      setDeleteTarget(null);
    } catch {
      onNotify('Failed to delete referral code.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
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
            placeholder="Filter by exchange or code..."
            className="w-full sm:w-72 h-10 pl-9 pr-3 rounded-md border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus size={16} />
          Add Referral Code
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Exchange</th>
                <th className="py-3 px-3 whitespace-nowrap">Code</th>
                <th className="py-3 px-3 whitespace-nowrap">Bonus Badge</th>
                <th className="py-3 px-3 whitespace-nowrap">Valid Date</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Clicks</th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-500">
                    No referral codes match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((offer) => (
                  <tr key={offer.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">
                        {offer.exchange_name}
                      </p>
                      <p className="text-xs text-slate-500">{offer.category}</p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {offer.code}
                    </td>
                    <td className="py-3.5 px-3 text-emerald-700 font-medium whitespace-nowrap">
                      {offer.bonus_text}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(offer.valid_until)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs font-semibold text-slate-900 text-right tabular-nums whitespace-nowrap">
                      {offer.clicks_count.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(offer)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                          offer.is_active
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {offer.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(offer)}
                          aria-label={`Edit ${offer.exchange_name}`}
                          className="p-2 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(offer)}
                          aria-label={`Delete ${offer.exchange_name}`}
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

      {/* Referral Editor Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                {editingId ? 'Edit Referral Code' : 'Add Referral Code'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exchange Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.exchange_name}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        exchange_name: e.target.value,
                        slug: editingId ? prev.slug : slugify(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Referral Code
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase(),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bonus Badge Text
                  </label>
                  <input
                    type="text"
                    required
                    value={form.bonus_text}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, bonus_text: e.target.value }))
                    }
                    placeholder="20% Fee Rebate"
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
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
                        category: e.target.value as ReferralDbCategory,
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Valid Until Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.valid_until}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, valid_until: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offer Headline
                </label>
                <input
                  type="text"
                  required
                  value={form.headline}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full p-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Affiliate URL (https://)
                </label>
                <input
                  type="url"
                  required
                  value={form.affiliate_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, affiliate_url: e.target.value }))
                  }
                  placeholder="https://www.example.com/?ref=VISTA"
                  className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fee Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.fee_discount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        fee_discount: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Max Bonus (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.max_bonus_usd}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        max_bonus_usd: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min Deposit
                  </label>
                  <input
                    type="text"
                    value={form.min_deposit}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, min_deposit: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  Active on Referral Codes Hub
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
                  Featured offer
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete referral code?"
        description={`This will permanently delete the ${deleteTarget?.exchange_name ?? ''} referral code (${deleteTarget?.code ?? ''}).`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
