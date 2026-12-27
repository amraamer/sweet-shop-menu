'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUpload from '@/components/ui/ImageUpload';
import { createClient } from '@/lib/supabase/client';
import { Restaurant } from '@/lib/types';
import { Store, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RestaurantSettingsPage() {
  const [restaurant, setRestaurant] = useState<Partial<Restaurant>>({
    name: 'جولد - Gold',
    slug: 'gold',
    logo_url: '',
    cover_image_url: '',
    address: '',
    phone: '',
    currency: 'EGP',
    is_active: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function loadRestaurant() {
      try {
        setLoading(true);
        const supabase = createClient();
        const { data: authData } = await supabase.auth.getUser();
        if (!authData?.user) return;

        const { data } = await supabase
          .from('restaurants')
          .select('*')
          .eq('owner_id', authData.user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          setRestaurant(data);
        }
      } catch (err) {
        console.error('Error loading restaurant:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRestaurant();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) {
        throw new Error('يجب تسجيل الدخول أولًا.');
      }

      const targetId = restaurant.id;

      if (targetId) {
        const { error } = await supabase
          .from('restaurants')
          .update({
            name: restaurant.name,
            slug: restaurant.slug,
            logo_url: restaurant.logo_url || null,
            cover_image_url: restaurant.cover_image_url || null,
            address: restaurant.address || null,
            phone: restaurant.phone || null,
            currency: restaurant.currency || 'EGP',
          })
          .eq('id', targetId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('restaurants')
          .insert([
            {
              owner_id: authData.user.id,
              name: restaurant.name || 'جولد - Gold',
              slug: restaurant.slug || 'gold',
              logo_url: restaurant.logo_url || null,
              cover_image_url: restaurant.cover_image_url || null,
              address: restaurant.address || null,
              phone: restaurant.phone || null,
              currency: restaurant.currency || 'EGP',
              is_active: restaurant.is_active ?? true,
            },
          ])
          .select()
          .single();

        if (error) throw error;
        if (data) setRestaurant(data);
      }

      setMessage({ type: 'success', text: 'تم حفظ بيانات المحل بنجاح!' });
    } catch (err: unknown) {
      console.error('Save error:', err);
      const errMsg = err instanceof Error ? err.message : 'فشل حفظ البيانات.';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">جاري تحميل بيانات المحل...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">إعدادات المحل</h1>
              <p className="text-xs text-slate-500">
                تحديث الاسم، الشعار، صورة الغلاف، بيانات التواصل، والعملة.
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                اسم المحل *
              </label>
              <input
                type="text"
                required
                value={restaurant.name || ''}
                onChange={(e) => setRestaurant({ ...restaurant, name: e.target.value })}
                placeholder="جولد - Gold"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                رابط المنيو (Slug بالإنجليزية) *
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={restaurant.slug || ''}
                onChange={(e) =>
                  setRestaurant({
                    ...restaurant,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
                placeholder="gold"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
              <p className="text-[11px] text-slate-400">
                سيكون رابط المنيو: <span dir="ltr" className="font-semibold text-slate-700">/r/{restaurant.slug || 'gold'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ImageUpload
              label="شعار المحل (Logo)"
              value={restaurant.logo_url}
              onChange={(url) => setRestaurant({ ...restaurant, logo_url: url })}
            />

            <ImageUpload
              label="صورة الغلاف (Cover)"
              value={restaurant.cover_image_url}
              onChange={(url) => setRestaurant({ ...restaurant, cover_image_url: url })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                العنوان
              </label>
              <input
                type="text"
                value={restaurant.address || ''}
                onChange={(e) => setRestaurant({ ...restaurant, address: e.target.value })}
                placeholder="اكتب عنوان المحل..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                العملة
              </label>
              <select
                value={restaurant.currency || 'EGP'}
                onChange={(e) => setRestaurant({ ...restaurant, currency: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              >
                <option value="EGP">جنيه مصري (ج.م)</option>
                <option value="SAR">ريال سعودي (ر.س)</option>
                <option value="AED">درهم إماراتي (د.إ)</option>
                <option value="KWD">دينار كويتي (د.ك)</option>
                <option value="USD">دولار أمريكي ($)</option>
                <option value="EUR">يورو (€)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              رقم الهاتف / الواتساب
            </label>
            <input
              type="text"
              dir="ltr"
              value={restaurant.phone || ''}
              onChange={(e) => setRestaurant({ ...restaurant, phone: e.target.value })}
              placeholder="+20 100 000 0000"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> حفظ التغييرات
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
