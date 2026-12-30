import React from 'react';

export const TableSkeleton: React.FC = () => (
  <div className="rounded-lg border border-slate-200 bg-white overflow-hidden animate-pulse">
    <div className="h-11 bg-slate-50 border-b border-slate-200" />
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="px-4 py-4 flex items-center gap-4">
          <div className="w-8 h-8 rounded-md bg-slate-200 shrink-0" />
          <div className="h-4 w-36 bg-slate-200 rounded" />
          <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
          <div className="h-4 w-24 bg-slate-100 rounded" />
          <div className="h-4 w-20 bg-slate-100 rounded" />
          <div className="h-4 w-20 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  </div>
);

export const CardGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-lg border border-slate-200 bg-white p-6 space-y-4 animate-pulse"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-slate-200 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-2/3 bg-slate-200 rounded" />
            <div className="h-3 w-1/3 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-slate-200 rounded" />
          <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
          <div className="h-3.5 w-4/6 bg-slate-100 rounded" />
        </div>
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="h-9 w-full bg-slate-100 rounded-md" />
          <div className="h-10 w-full bg-slate-200 rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

export const NewsSkeleton: React.FC = () => (
  <div className="space-y-10 animate-pulse">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 aspect-[16/10] bg-slate-200 rounded-lg" />
      <div className="lg:col-span-5 space-y-4">
        <div className="h-3.5 w-32 bg-slate-200 rounded" />
        <div className="h-9 w-full bg-slate-200 rounded" />
        <div className="h-9 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-5/6 bg-slate-100 rounded" />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-200">
      <div className="space-y-3">
        <div className="aspect-[4/3] bg-slate-200 rounded-lg" />
        <div className="h-6 w-5/6 bg-slate-200 rounded" />
        <div className="h-4 w-2/3 bg-slate-100 rounded" />
      </div>
      <div className="space-y-3">
        <div className="aspect-[4/3] bg-slate-200 rounded-lg" />
        <div className="h-6 w-5/6 bg-slate-200 rounded" />
        <div className="h-4 w-2/3 bg-slate-100 rounded" />
      </div>
    </div>
  </div>
);
