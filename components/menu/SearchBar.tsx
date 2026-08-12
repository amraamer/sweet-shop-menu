'use client';

import React from 'react';
import { Search, X, Leaf, Drumstick } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFoodType: 'all' | 'veg' | 'non-veg';
  onFoodTypeChange: (type: 'all' | 'veg' | 'non-veg') => void;
}

export default function SearchBar({
  searchQuery,
  onSearchChange,
  selectedFoodType,
  onFoodTypeChange,
}: SearchBarProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 pt-4 pb-2 space-y-3">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search dishes or drinks..."
          className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition shadow-xs"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Badges */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onFoodTypeChange('all')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
            selectedFoodType === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          )}
        >
          All
        </button>

        <button
          onClick={() => onFoodTypeChange(selectedFoodType === 'veg' ? 'all' : 'veg')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
            selectedFoodType === 'veg'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
          )}
        >
          <span className="w-2.5 h-2.5 rounded-xs border-2 border-emerald-500 flex items-center justify-center p-0.5">
            <span className="w-1 h-1 bg-emerald-500 rounded-full" />
          </span>
          Veg Only
        </button>

        <button
          onClick={() => onFoodTypeChange(selectedFoodType === 'non-veg' ? 'all' : 'non-veg')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
            selectedFoodType === 'non-veg'
              ? 'bg-red-600 text-white border-red-600 shadow-sm'
              : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
          )}
        >
          <span className="w-2.5 h-2.5 rounded-xs border-2 border-red-500 flex items-center justify-center p-0.5">
            <span className="w-1 h-1 bg-red-500 rounded-full" />
          </span>
          Non-Veg Only
        </button>
      </div>
    </div>
  );
}
