'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Restaurant, Category, MenuItem } from '@/lib/types';
import {
  FolderTree,
  UtensilsCrossed,
  CheckCircle2,
  Power,
  QrCode,
  Store,
  ArrowUpRight,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [itemsCount, setItemsCount] = useState(0);
  const [availableItemsCount, setAvailableItemsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const supabase = createClient();

        // 1. Fetch primary restaurant
        const { data: resData } = await supabase
          .from('restaurants')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (resData) {
          setRestaurant(resData);

          // 2. Fetch categories count
          const { count: catCount } = await supabase
            .from('categories')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id);

          setCategoriesCount(catCount || 0);

          // 3. Fetch total items count
          const { count: itemCount } = await supabase
            .from('menu_items')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id);

          setItemsCount(itemCount || 0);

          // 4. Fetch available items count
          const { count: availCount } = await supabase
            .from('menu_items')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id)
            .eq('is_available', true);

          setAvailableItemsCount(availCount || 0);
        } else {
          // Fallback demo values if database not populated yet
          setRestaurant({
            id: '11111111-1111-1111-1111-111111111111',
            name: 'Demo Cafe',
            slug: 'demo-cafe',
            logo_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&q=80',
            cover_image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
            address: '123 Gourmet Avenue, Connaught Place, New Delhi',
            phone: '+91 98765 43210',
            currency: 'INR',
            is_active: true,
            created_at: new Date().toISOString(),
          });
          setCategoriesCount(4);
          setItemsCount(8);
          setAvailableItemsCount(8);
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const handleToggleStatus = async () => {
    if (!restaurant) return;
    try {
      setTogglingStatus(true);
      const newStatus = !restaurant.is_active;
      const supabase = createClient();

      const { error } = await supabase
        .from('restaurants')
        .update({ is_active: newStatus })
        .eq('id', restaurant.id);

      if (!error) {
        setRestaurant({ ...restaurant, is_active: newStatus });
      }
    } catch (err) {
      console.error('Error toggling status:', err);
    } finally {
      setTogglingStatus(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">Loading dashboard overview...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>{restaurant?.name || 'My Restaurant'}</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-200">
                /{restaurant?.slug}
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time overview of your digital menu performance and QR code status.
            </p>
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Menu Status:
            </span>
            <button
              onClick={handleToggleStatus}
              disabled={togglingStatus}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition shadow-xs ${
                restaurant?.is_active
                  ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                  : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
              }`}
            >
              {togglingStatus ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Power className="w-4 h-4" />
              )}
              {restaurant?.is_active ? 'LIVE ONLINE' : 'OFFLINE'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Categories
              </span>
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                <FolderTree className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{categoriesCount}</p>
            <p className="text-xs text-slate-500">Organized menu sections</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Menu Items
              </span>
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-2xl">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{itemsCount}</p>
            <p className="text-xs text-slate-500">Dishes and beverages added</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Available Now
              </span>
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{availableItemsCount}</p>
            <p className="text-xs text-emerald-600 font-medium">Ready for customer ordering</p>
          </div>
        </div>

        {/* Quick Action Navigation Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/restaurant"
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 hover:shadow-md transition group space-y-3"
            >
              <div className="p-3 bg-brand-50 text-brand-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center justify-between">
                  <span>Edit Profile</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">Logo, cover image & details</p>
              </div>
            </Link>

            <Link
              href="/admin/categories"
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 hover:shadow-md transition group space-y-3"
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                <FolderTree className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center justify-between">
                  <span>Categories</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">Add or re-order sections</p>
              </div>
            </Link>

            <Link
              href="/admin/items"
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 hover:shadow-md transition group space-y-3"
            >
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center justify-between">
                  <span>Menu Items</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">Add items with photo & price</p>
              </div>
            </Link>

            <Link
              href="/admin/qr"
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 hover:shadow-md transition group space-y-3"
            >
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center justify-between">
                  <span>QR Code</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">Print table stand flyer</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
