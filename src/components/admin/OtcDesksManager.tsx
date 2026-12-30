import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { DbOtcDesk, DbReferralCode, slugify } from '../../lib/supabase';
import {
  deleteOtcDesk,
  getMonogram,
  upsertOtcDesk,
} from '../../lib/dataService';
import { ConfirmModal } from '../ConfirmModal';

interface OtcDesksManagerProps {
  desks: DbOtcDesk[];
  referralCodes: DbReferralCode[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string) => void;
}

const EMPTY_FORM = {
  name: '',
  rank: 7,
  tagline: '',
  best_for: '',
  founded: 2020,
  headquarters: '',
  supported_cryptos_label: '100+',
  fees_spread: '0.15% – 0.35% spread',
  min_trade: '$100,000',
  settlement_speed: 'T+0 (same day)',
  regulation: '',
  summary: '',
  detailed_review_text: '',
  pros_text: '',
  cons_text: '',
  affiliate_url: 'https://',
  referral_code_id: '',
};

export const OtcDesksManager: React.FC<OtcDesksManagerProps> = ({
  desks,
  referralCodes,
  onRefresh,
  onNotify,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDesk, setEditingDesk] = useState<DbOtcDesk | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DbOtcDesk | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditingDesk(null);
    setForm({ ...EMPTY_FORM, rank: desks.length + 1 });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (desk: DbOtcDesk) => {
    setEditingDesk(desk);
    setForm({
      name: desk.name,
      rank: desk.rank,
      tagline: desk.tagline,
      best_for: desk.best_for,
      founded: desk.founded,
      headquarters: desk.headquarters,
      supported_cryptos_label: desk.supported_cryptos_label,
      fees_spread: desk.fees_spread,
      min_trade: desk.min_trade,
      settlement_speed: desk.settlement_speed,
      regulation: desk.regulation,
      summary: desk.summary,
      detailed_review_text: desk.detailed_review.join('\n\n'),
      pros_text: desk.pros.join('\n'),
      cons_text: desk.cons.join('\n'),
      affiliate_url: desk.affiliate_url,
      referral_code_id: desk.referral_code_id || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.fees_spread.trim() || !form.min_trade.trim()) {
      setFormError('Desk name, fees/spread, and minimum trade size are required.');
      return;
    }
    if (!/^https?:\/\//i.test(form.affiliate_url.trim())) {
      setFormError('Affiliate URL must start with https:// or http://.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const numericCryptos =
        Number(form.supported_cryptos_label.replace(/[^\d]/g, '')) || 100;
      const numericSpreadBps = Math.round(
        (parseFloat(form.fees_spread.replace(/[^\d.]/g, '')) || 0.15) * 100
      );
      const numericMinTrade =
        Number(form.min_trade.replace(/[^\d]/g, '')) || 100000;

      await upsertOtcDesk({
        id: editingDesk?.id,
        name: form.name,
        slug: editingDesk?.slug || slugify(form.name),
        rank: form.rank,
        monogram: editingDesk?.monogram || getMonogram(form.name),
        accent_bg: editingDesk?.accent_bg || 'bg-[#0f172a]',
        tagline: form.tagline,
        best_for: form.best_for,
        founded: form.founded,
        headquarters: form.headquarters,
        supported_cryptos: numericCryptos,
        supported_cryptos_label: form.supported_cryptos_label,
        fees_spread: form.fees_spread,
        spread_bps_sort: numericSpreadBps,
        min_trade: form.min_trade,
        min_trade_usd_sort: numericMinTrade,
        settlement_speed: form.settlement_speed,
        regulation: form.regulation,
        summary: form.summary,
        detailed_review: form.detailed_review_text
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        pros: form.pros_text
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        cons: form.cons_text
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        trading_conditions: editingDesk?.trading_conditions ?? [
          { label: 'Minimum Trade Size', value: `${form.min_trade} USD equivalent` },
          { label: 'Pricing Structure', value: form.fees_spread },
          { label: 'Settlement Window', value: form.settlement_speed },
        ],
        affiliate_url: form.affiliate_url,
        referral_code_id: form.referral_code_id || null,
      });
      await onRefresh();
      setModalOpen(false);
      onNotify(editingDesk ? 'OTC desk updated.' : 'OTC desk added.');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save OTC desk.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteOtcDesk(deleteTarget.id);
      await onRefresh();
      onNotify('OTC desk deleted.');
      setDeleteTarget(null);
    } catch {
      onNotify('Failed to delete OTC desk.');
    } finally {
      setDeleting(false);
    }
  };

  const codeMap = new Map(referralCodes.map((r) => [r.id, r]));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Updates here sync live to the public OTC comparison table and full
          platform review sections.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus size={16} />
          Add OTC Desk
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Desk</th>
                <th className="py-3 px-3 whitespace-nowrap">Fees / Spread</th>
                <th className="py-3 px-3 whitespace-nowrap">Min Trade</th>
                <th className="py-3 px-3 whitespace-nowrap">Settlement</th>
                <th className="py-3 px-3 whitespace-nowrap">Linked Code</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {desks.map((desk) => {
                const linked = desk.referral_code_id
                  ? codeMap.get(desk.referral_code_id)
                  : undefined;
                return (
                  <tr key={desk.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-md ${desk.accent_bg} text-white text-[11px] font-semibold flex items-center justify-center shrink-0`}
                        >
                          {desk.monogram}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {desk.rank}. {desk.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Founded {desk.founded} · {desk.supported_cryptos_label} cryptos
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {desk.fees_spread}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {desk.min_trade}
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                      {desk.settlement_speed}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs whitespace-nowrap">
                      {linked ? (
                        <span className="text-emerald-700 font-semibold">
                          {linked.code}
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(desk)}
                          aria-label={`Edit ${desk.name}`}
                          className="p-2 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(desk)}
                          aria-label={`Delete ${desk.name}`}
                          className="p-2 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OTC Desk Editor Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                {editingDesk ? `Edit ${editingDesk.name}` : 'Add OTC Desk'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Platform Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rank
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.rank}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        rank: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fees / Spread
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fees_spread}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        fees_spread: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min Trade
                  </label>
                  <input
                    type="text"
                    required
                    value={form.min_trade}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, min_trade: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Settlement Speed
                  </label>
                  <input
                    type="text"
                    required
                    value={form.settlement_speed}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        settlement_speed: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Founded Year
                  </label>
                  <input
                    type="number"
                    min={1990}
                    max={2100}
                    value={form.founded}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        founded: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supported Cryptos
                  </label>
                  <input
                    type="text"
                    value={form.supported_cryptos_label}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        supported_cryptos_label: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Best For Label
                  </label>
                  <input
                    type="text"
                    value={form.best_for}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, best_for: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Affiliate URL (https://)
                  </label>
                  <input
                    type="url"
                    required
                    value={form.affiliate_url}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        affiliate_url: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 font-mono text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Linked Referral Code
                  </label>
                  <select
                    value={form.referral_code_id}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        referral_code_id: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">No linked offer</option>
                    {referralCodes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.exchange_name} ({r.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pros (one per line)
                </label>
                <textarea
                  rows={4}
                  value={form.pros_text}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, pros_text: e.target.value }))
                  }
                  className="w-full p-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cons (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.cons_text}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, cons_text: e.target.value }))
                  }
                  className="w-full p-3 rounded-md border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                />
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
                  {saving ? 'Saving...' : editingDesk ? 'Save Changes' : 'Add Desk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete OTC desk?"
        description={`This will remove "${deleteTarget?.name ?? ''}" from the comparison table and article reviews.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
