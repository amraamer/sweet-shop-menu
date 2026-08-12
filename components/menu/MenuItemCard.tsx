'use client';

import React from 'react';
import { Sparkles, Utensils } from 'lucide-react';
import { MenuItem } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface MenuItemCardProps {
  item: MenuItem;
  currency?: string;
}

export default function MenuItemCard({ item, currency = 'INR' }: MenuItemCardProps) {
  const isVeg = item.food_type === 'veg';
  const hasDiscount = item.discount_price && item.discount_price < item.price;
  const effectivePrice = hasDiscount ? item.discount_price! : item.price;

  return (
    <div className={`relative bg-white rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between ${!item.is_available ? 'opacity-70 grayscale-[30%]' : ''}`}>
      <div className="p-4 flex gap-4">
        {/* Left Side: Details */}
        <div className="flex-1 space-y-1.5">
          {/* Veg / Non-Veg Indicator & Popular Badge */}
          <div className="flex items-center gap-2">
            {/* Standard Veg / Non-Veg icon */}
            <span
              className={`inline-flex items-center justify-center w-4 h-4 border-2 rounded-xs p-0.5 ${
                isVeg ? 'border-emerald-600 bg-white' : 'border-red-600 bg-white'
              }`}
              title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isVeg ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              />
            </span>

            {item.is_popular && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                <Sparkles className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Bestseller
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

          {/* Price Section */}
          <div className="pt-2 flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900">
              {formatCurrency(effectivePrice, currency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through font-medium">
                {formatCurrency(item.price, currency)}
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Food Image */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
          {item.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
              <Utensils className="w-8 h-8 stroke-1" />
            </div>
          )}

          {!item.is_available && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-2 text-center">
              <span className="text-[11px] font-bold text-white uppercase tracking-wider bg-red-600/90 px-2 py-1 rounded-md">
                Sold Out
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
