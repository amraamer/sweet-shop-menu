'use client';

import React, { useState } from 'react';
import { Sparkles, CakeSlice } from 'lucide-react';
import { MenuItem, SweetType } from '@/lib/types';
import { formatCurrency, cn } from '@/lib/utils';

interface MenuItemCardProps {
  item: MenuItem;
  currency?: string;
}

const SWEET_TYPE_LABELS: Record<SweetType, { label: string; className: string }> = {
  oriental: {
    label: 'شرقي',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  western: {
    label: 'غربي',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  drinks: {
    label: 'مشروبات وإضافات',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
};

export default function MenuItemCard({ item, currency = 'EGP' }: MenuItemCardProps) {
  const variants = Array.isArray(item.variants) ? item.variants : [];
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const activeVariant = variants.length > 0 ? variants[selectedVariantIdx] || variants[0] : null;
  const displayPrice = activeVariant ? activeVariant.price : item.price;
  const displayDiscount = activeVariant
    ? activeVariant.discount_price ?? null
    : item.discount_price;

  const hasDiscount = Boolean(displayDiscount && displayDiscount < displayPrice);
  const effectivePrice = hasDiscount ? displayDiscount! : displayPrice;

  const sweetMeta = item.sweet_type ? SWEET_TYPE_LABELS[item.sweet_type] : null;

  return (
    <div
      className={cn(
        'relative bg-white rounded-2xl border border-amber-100/80 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between',
        !item.is_available && 'opacity-75 grayscale-[25%]'
      )}
    >
      <div className="p-4 flex gap-4">
        {/* Details */}
        <div className="flex-1 space-y-2 min-w-0">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {sweetMeta && (
              <span
                className={cn(
                  'inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md border',
                  sweetMeta.className
                )}
              >
                {sweetMeta.label}
              </span>
            )}

            {item.is_popular && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
                <Sparkles className="w-2.5 h-2.5 fill-brand-500 text-brand-500" /> الأكثر مبيعًا
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="font-bold text-base text-slate-900 leading-snug line-clamp-2">
            {item.name}
          </h3>

          {/* Description */}
          {item.description && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}

          {/* Weight / Size Variants */}
          {variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {variants.map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={`${variant.label}-${idx}`}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={cn(
                      'px-2 py-0.5 rounded-md text-[11px] font-semibold border transition',
                      isSelected
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-brand-300'
                    )}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Price Section */}
          <div className="pt-1 flex items-baseline gap-2">
            <span className="text-base font-extrabold text-brand-700">
              {formatCurrency(effectivePrice, currency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through font-medium">
                {formatCurrency(displayPrice, currency)}
              </span>
            )}
          </div>
        </div>

        {/* Item Image */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
          {item.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-amber-300">
              <CakeSlice className="w-8 h-8 stroke-1" />
            </div>
          )}

          {!item.is_available && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-2 text-center">
              <span className="text-[11px] font-bold text-white bg-red-600/90 px-2.5 py-1 rounded-md">
                نفد اليوم
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
