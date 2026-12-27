'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Restaurant } from '@/lib/types';
import {
  FolderTree,
  CakeSlice,
  CheckCircle2,
  Power,
  QrCode,
  Store,
  ArrowUpLeft,
  Loader2,
  AlertCircle,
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
        const { data: authData } = await supabase.auth.getUser();
        if (!authData?.user) return;

        const { data: resData } = await supabase
          .from('restaurants')
          .select('*')
          .eq('owner_id', authData.user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (resData) {
          setRestaurant(resData);

          const { count: catCount } = await supabase
            .from('categories')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id);

          setCategoriesCount(catCount || 0);

          const { count: itemCount } = await supabase
            .from('menu_items')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id);

          setItemsCount(itemCount || 0);

          const { count: availCount } = await supabase
            .from('menu_items')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', resData.id)
            .eq('is_available', true);

          setAvailableItemsCount(availCount || 0);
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
          <p className="text-sm font-medium">جاري تحميل لوحة التحكم...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {!restaurant ? (
          <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-brand-600 flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  مرحبًا بك في لوحة إدارة جولد - Gold!
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  لم تقم بحفظ بيانات المحل في قاعدة البيانات بعد. ابدأ بحفظ بيانات المحل لتتمكن من إضافة الأقسام والأصناف.
                </p>
              </div>
            </div>
            <Link
              href="/admin/restaurant"
              className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl whitespace-nowrap text-center"
            >
              إعداد بيانات المحل الآن
            </Link>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2 flex-wrap">
                <span>{restaurant.name}</span>
                <span dir="ltr" className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                  /r/{restaurant.slug}
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                نظرة عامة على منيو الحلويات وحالة التشغيل المباشر.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">حالة المنيو:</span>
              <button
                onClick={handleToggleStatus}
                disabled={togglingStatus}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition shadow-xs ${
                  restaurant.is_active
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
                }`}
              >
                {togglingStatus ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Power className="w-4 h-4" />
                )}
                {restaurant.is_active ? 'مفعل ومباشر' : 'متوقف مؤقتًا'}
              </button>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">إجمالي الأقسام</span>
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                <FolderTree className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{categoriesCount}</p>
            <p className="text-xs text-slate-500">أقسام الحلويات والمشروبات</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">إجمالي الأصناف</span>
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-2xl">
                <CakeSlice className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{itemsCount}</p>
            <p className="text-xs text-slate-500">الأصناف المضافة للمنيو</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">متوفر حاليًا</span>
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{availableItemsCount}</p>
            <p className="text-xs text-emerald-600 font-medium">جاهز للعرض للعملاء</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-slate-500">إجراءات سريعة</h2>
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
                  <span>بيانات المحل</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">الشعار، الغلاف، العنوان والعملة</p>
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
                  <span>الأقسام</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">إضافة وترتيب أقسام المنيو</p>
              </div>
            </Link>

            <Link
              href="/admin/items"
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-brand-300 hover:shadow-md transition group space-y-3"
            >
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                <CakeSlice className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 flex items-center justify-between">
                  <span>الأصناف والأسعار</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">إضافة الحلويات والأوزان والصور</p>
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
                  <span>رمز QR</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition" />
                </h3>
                <p className="text-xs text-slate-500 mt-1">تحميل وطباعة باركود الطاولات</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
