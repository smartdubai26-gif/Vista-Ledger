import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowDown, ArrowUp } from 'lucide-react';
import { OTCPlatform } from '../data/content';

interface ComparisonTableProps {
  platforms: OTCPlatform[];
  onJumpToReview: (platformId: string) => void;
}

type SortKey = 'rank' | 'founded' | 'supportedCryptos' | 'spreadBpsSort' | 'minTradeUsdSort';

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  platforms,
  onJumpToReview,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'supportedCryptos' ? 'desc' : 'asc');
    }
  };

  const sortedPlatforms = useMemo(() => {
    return [...platforms].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      return sortDir === 'asc' ? av - bv : bv - av;
    });
  }, [platforms, sortKey, sortDir]);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown size={13} className="text-slate-400" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp size={13} className="text-blue-600" aria-hidden="true" />
    ) : (
      <ArrowDown size={13} className="text-blue-600" aria-hidden="true" />
    );
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3.5 px-4 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('rank')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                >
                  Exchange
                  {renderSortIcon('rank')}
                </button>
              </th>
              <th className="py-3.5 px-3 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('founded')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                >
                  Founded
                  {renderSortIcon('founded')}
                </button>
              </th>
              <th className="py-3.5 px-3 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('supportedCryptos')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                >
                  Supported Cryptos
                  {renderSortIcon('supportedCryptos')}
                </button>
              </th>
              <th className="py-3.5 px-3 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('spreadBpsSort')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                >
                  Fees / Spread
                  {renderSortIcon('spreadBpsSort')}
                </button>
              </th>
              <th className="py-3.5 px-3 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('minTradeUsdSort')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                >
                  Min Trade
                  {renderSortIcon('minTradeUsdSort')}
                </button>
              </th>
              <th className="py-3.5 px-3 whitespace-nowrap">
                Settlement Speed
              </th>
              <th className="py-3.5 px-4 text-right whitespace-nowrap">
                Review
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {sortedPlatforms.map((platform) => (
              <tr
                key={platform.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-md ${platform.accentBg} text-white text-[11px] font-semibold flex items-center justify-center shrink-0`}
                      aria-hidden="true"
                    >
                      {platform.monogram}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900 whitespace-nowrap">
                        {platform.name}
                      </p>
                      <p className="text-xs text-slate-500 whitespace-nowrap">
                        {platform.bestFor}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-3 font-mono text-[13px] text-slate-700 tabular-nums whitespace-nowrap">
                  {platform.founded}
                </td>
                <td className="py-4 px-3 font-mono text-[13px] text-slate-700 tabular-nums whitespace-nowrap">
                  {platform.supportedCryptosLabel}
                </td>
                <td className="py-4 px-3 font-mono text-[13px] text-slate-900 tabular-nums whitespace-nowrap">
                  {platform.feeSpread}
                </td>
                <td className="py-4 px-3 font-mono text-[13px] text-slate-900 tabular-nums whitespace-nowrap">
                  {platform.minTrade}
                </td>
                <td className="py-4 px-3 text-[13px] text-slate-700 whitespace-nowrap">
                  {platform.settlementSpeed}
                </td>
                <td className="py-4 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onJumpToReview(platform.id)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline underline-offset-4 cursor-pointer"
                  >
                    Read review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Click any column header to sort. Spreads reflect Q4 2026 BTC/USD and
          ETH/USD block quote audits.
        </span>
        <span className="font-mono tabular-nums">6 desks evaluated</span>
      </div>
    </div>
  );
};
