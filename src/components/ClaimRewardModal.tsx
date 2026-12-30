import React, { useEffect, useState } from 'react';
import { Check, Copy, ShieldCheck, X } from 'lucide-react';

export interface ClaimOfferPayload {
  platform: string;
  code: string;
  discountBadge: string;
  headline: string;
  affiliateUrl: string;
}

interface ClaimRewardModalProps {
  offer: ClaimOfferPayload | null;
  onClose: () => void;
  onCopyCode: (code: string, platform: string) => void;
}

export const ClaimRewardModal: React.FC<ClaimRewardModalProps> = ({
  offer,
  onClose,
  onCopyCode,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!offer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [offer, onClose]);

  if (!offer) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
    } catch {
      // fallback ignored
    }
    setCopied(true);
    onCopyCode(offer.code, offer.platform);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {offer.discountBadge} · Verified Partner Offer
            </p>
            <h3
              id="claim-modal-title"
              className="mt-1 text-xl font-serif font-semibold text-slate-900"
            >
              {offer.platform}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer window"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            {offer.headline}. Copy the code below and enter it during
            onboarding on {offer.platform}&rsquo;s official registration portal.
          </p>

          <div className="flex items-center justify-between bg-slate-50 border border-dashed border-slate-300 rounded-lg pl-4 pr-2 py-2.5 gap-3">
            <span className="font-mono text-base font-semibold text-slate-900 tracking-wider">
              {offer.code}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                copied
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>

          <ol className="space-y-2.5 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-slate-400 pt-0.5 tabular-nums">
                01.
              </span>
              <span>Copy the verified referral code above.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-slate-400 pt-0.5 tabular-nums">
                02.
              </span>
              <span>
                Create your personal Pro or corporate KYB account on{' '}
                {offer.platform}.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-slate-400 pt-0.5 tabular-nums">
                03.
              </span>
              <span>
                Paste the code in the referral field before completing your
                first qualifying deposit or block trade.
              </span>
            </li>
          </ol>

          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-500 leading-relaxed">
            <ShieldCheck size={15} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Vista partner preview: external redirect links are disabled inside
              this interactive environment. Terms and regional eligibility apply.
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={offer.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              onClick={onClose}
              className="flex-1 h-11 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              Claim Reward Now
            </a>
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
