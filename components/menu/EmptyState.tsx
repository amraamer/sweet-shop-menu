'use client';

import React from 'react';
import { CakeSlice, Search } from 'lucide-react';

interface EmptyStateProps {
  type?: 'search' | 'category' | 'general';
  message?: string;
}

export default function EmptyState({ type = 'general', message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center my-8 bg-white rounded-2xl border border-dashed border-amber-200">
      <div className="p-4 bg-brand-50 rounded-full text-brand-500 mb-3">
        {type === 'search' ? (
          <Search className="w-8 h-8" />
        ) : (
          <CakeSlice className="w-8 h-8" />
        )}
      </div>
      <h3 className="text-base font-bold text-slate-800">
        {type === 'search' ? 'لا توجد أصناف مطابقة' : 'لا توجد أصناف متاحة حاليًا'}
      </h3>
      <p className="text-xs text-slate-500 max-w-xs mt-1">
        {message ||
          (type === 'search'
            ? 'جرّب البحث باسم آخر أو إعادة ضبط الفلاتر.'
            : 'سيتم إضافة الأصناف قريبًا، تابعنا دائمًا.')}
      </p>
    </div>
  );
}
