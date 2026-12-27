'use client';

import React from 'react';
import { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CategoryNavProps {
  categories: Category[];
  activeCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
}

export default function CategoryNav({
  categories,
  activeCategoryId,
  onSelectCategory,
}: CategoryNavProps) {
  return (
    <div className="sticky top-0 z-30 glass-effect border-b border-amber-200/70 shadow-xs py-2.5 px-4">
      <div className="max-w-4xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => onSelectCategory(null)}
          className={cn(
            'flex-shrink-0 px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 shadow-xs',
            activeCategoryId === null
              ? 'bg-brand-500 text-white shadow-brand-500/20 shadow-md scale-[1.02]'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          )}
        >
          جميع الأصناف
        </button>

        {categories.map((cat) => {
          const isActive = activeCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={cn(
                'flex-shrink-0 px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 whitespace-nowrap shadow-xs',
                isActive
                  ? 'bg-brand-500 text-white shadow-brand-500/20 shadow-md scale-[1.02]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
