import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Calendar } from 'lucide-react';

export interface ReferralCardProps {
  platform: string;
  monogram: string;
  accentBg: string;
  discountBadge: string;
  headline: string;
  description: string;
  code: string;
  validUntil: string;
  eligibility?: string;
  minDeposit?: string;
  category?: string;
  affiliateUrl: string;
  onCopyCode: (code: string, platform: string) => void;
  onClaimReward?: (payload: {
    platform: string;
    code: string;
    discountBadge: string;
    headline: string;
    affiliateUrl: string;
  }) => void;
  variant?: 'inline' | 'grid';
  highlighted?: boolean;
}

export const ReferralCodeCard: React.FC<ReferralCardProps> = ({
  platform,
  monogram,
  accentBg,
  discountBadge,
  headline,
  description,
  code,
  validUntil,
  eligibility,
  minDeposit,
  category,
  affiliateUrl,
  onCopyCode,
  onClaimReward,
  variant = 'grid',
  highlighted = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback copy method for restricted contexts
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Silent fallback
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopyCode(code, platform);
    window.setTimeout(() => setCopied(false), 2200);
  };

  if (variant === 'inline') {
    return (
      <div className="my-7 rounded-lg border border-slate-200 bg-slate-50 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <div
              className={`w-11 h-11 rounded-md ${accentBg} text-white font-semibold text-sm flex items-center justify-center shrink-0 tracking-tight`}
              aria-hidden="true"
            >
              {monogram}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span className="font-semibold text-emerald-700">
                  {discountBadge}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar size={12} aria-hidden="true" />
                  Valid through {validUntil}
                </span>
              </div>
              <h4 className="mt-1 text-base font-semibold text-slate-900">
                {headline}
              </h4>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {description}
              </p>
              {eligibility && (
                <p className="mt-1.5 text-xs text-slate-500">{eligibility}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:w-52">
            <div className="flex items-center justify-between bg-white border border-dashed border-slate-300 rounded-md pl-3 pr-1.5 py-1.5 gap-2">
              <span className="font-mono text-xs font-semibold text-slate-900 tracking-wide">
                {code}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  copied
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <a
              href={affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              onClick={() =>
                onClaimReward?.({
                  platform,
                  code,
                  discountBadge,
                  headline,
                  affiliateUrl,
                })
              }
              className="h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              Claim Reward Now
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      id={code}
      className={`flex flex-col h-full rounded-lg border bg-white p-6 transition-colors ${
        highlighted
          ? 'border-blue-600 ring-2 ring-blue-100'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top Row: Monogram + Unboxed Metadata */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-md ${accentBg} text-white font-semibold text-xs flex items-center justify-center shrink-0 tracking-tight`}
            aria-hidden="true"
          >
            {monogram}
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 truncate">
              {platform}
            </h3>
            {category && (
              <p className="text-xs text-slate-500">
                {category}
                {minDeposit ? ` · ${minDeposit} min` : ''}
              </p>
            )}
          </div>
        </div>
        <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
          {discountBadge}
        </span>
      </div>

      {/* Headline & Description */}
      <div className="mt-4 flex-1">
        <h4 className="text-[15px] font-semibold text-slate-900 leading-snug">
          {headline}
        </h4>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Meta Footer */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={12} aria-hidden="true" />
            Valid until {validUntil}
          </span>
          {eligibility && (
            <span className="truncate max-w-[55%] text-right">
              {eligibility}
            </span>
          )}
        </div>

        {/* Code Copy Box */}
        <div className="flex items-center justify-between bg-slate-50 border border-dashed border-slate-300 rounded-md pl-3.5 pr-1.5 py-1.5 gap-2">
          <span className="font-mono text-sm font-semibold text-slate-900 tracking-wide">
            {code}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              copied
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
        </div>

        <a
          href={affiliateUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          onClick={() =>
            onClaimReward?.({
              platform,
              code,
              discountBadge,
              headline,
              affiliateUrl,
            })
          }
          className="w-full h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
        >
          Claim Reward Now
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
};
