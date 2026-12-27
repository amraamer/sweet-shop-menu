'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SweetFilterType = 'all' | 'oriental' | 'western' | 'drinks';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSweetType: SweetFilterType;
  onSweetTypeChange: (type: SweetFilterType) => void;
}

export default function SearchBar({
  searchQuery,
  onSearchChange,
  selectedSweetType,
  onSweetTypeChange,
}: SearchBarProps) {
  const filters: Array<{ value: SweetFilterType; label: string }> = [
    { value: 'all', label: 'الكل' },
    { value: 'oriental', label: 'حلويات شرقية' },
    { value: 'western', label: 'حلويات غربية وتورت' },
    { value: 'drinks', label: 'مشروبات وإضافات' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pt-4 pb-2 space-y-3">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث عن صنف حلوى، كنافة، تورتة..."
          className="w-full ps-10 pe-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-xs"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute end-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
            aria-label="مسح البحث"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sweet Type Filter Badges */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filters.map((filter) => {
          const isSelected = selectedSweetType === filter.value;
          return (
            <button
              key={filter.value}
              onClick={() =>
                onSweetTypeChange(
                  isSelected && filter.value !== 'all' ? 'all' : filter.value
                )
              }
              className={cn(
                'flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                isSelected
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:bg-amber-50/60'
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
