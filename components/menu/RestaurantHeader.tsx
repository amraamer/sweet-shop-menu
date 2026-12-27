'use client';

import React from 'react';
import { MapPin, Phone, Sparkles } from 'lucide-react';
import { Restaurant } from '@/lib/types';

interface RestaurantHeaderProps {
  restaurant: Restaurant;
}

export default function RestaurantHeader({ restaurant }: RestaurantHeaderProps) {
  return (
    <div className="relative bg-white shadow-sm border-b border-amber-100 overflow-hidden">
      {/* Cover Image */}
      <div className="relative h-44 sm:h-56 w-full bg-slate-900 overflow-hidden">
        {restaurant.cover_image_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={restaurant.cover_image_url}
            alt={restaurant.name}
            className="w-full h-full object-cover opacity-90"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-l from-brand-700 via-brand-600 to-amber-500 flex items-center justify-center">
            <span className="text-white/20 text-3xl sm:text-5xl font-extrabold tracking-wide">
              {restaurant.name}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
      </div>

      {/* Restaurant Info Bar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative pb-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
          {/* Logo with clean top overlap */}
          <div className="relative -mt-12 sm:-mt-14 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-white bg-white shadow-md overflow-hidden flex-shrink-0 z-10">
            {restaurant.logo_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={restaurant.logo_url}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-brand-100 flex items-center justify-center text-brand-700 font-black text-2xl">
                {restaurant.name.charAt(0)}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 space-y-1.5 pt-2 sm:pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {restaurant.name}
              </h1>
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                <Sparkles className="w-3 h-3 fill-amber-500 text-amber-600" /> المنيو الإلكتروني
              </span>
            </div>

            {restaurant.address && (
              <div className="flex items-start gap-1.5 text-xs sm:text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
                <span>{restaurant.address}</span>
              </div>
            )}

            {restaurant.phone && (
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600">
                <Phone className="w-4 h-4 text-brand-500 flex-shrink-0" />
                <a href={`tel:${restaurant.phone}`} dir="ltr" className="hover:text-brand-600 transition font-medium">
                  {restaurant.phone}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
