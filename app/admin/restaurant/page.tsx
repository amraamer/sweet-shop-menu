'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUpload from '@/components/ui/ImageUpload';
import { createClient } from '@/lib/supabase/client';
import { Restaurant } from '@/lib/types';
import { Store, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RestaurantSettingsPage() {
  const [restaurant, setRestaurant] = useState<Partial<Restaurant>>({
    name: 'Demo Cafe',
    slug: 'demo-cafe',
    logo_url: '',
    cover_image_url: '',
    address: '',
    phone: '',
    currency: 'INR',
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
        const { data } = await supabase
          .from('restaurants')
          .select('*')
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

      // Check if any restaurant row already exists
      const { data: existing } = await supabase
        .from('restaurants')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const targetId = restaurant.id || existing?.id;

      if (targetId) {
        const { error } = await supabase
          .from('restaurants')
          .update({
            name: restaurant.name,
            slug: restaurant.slug,
            logo_url: restaurant.logo_url,
            cover_image_url: restaurant.cover_image_url,
            address: restaurant.address,
            phone: restaurant.phone,
            currency: restaurant.currency,
          })
          .eq('id', targetId);

        if (error) throw error;
        setRestaurant((prev) => ({ ...prev, id: targetId }));
      } else {
        const { data, error } = await supabase
          .from('restaurants')
          .insert([restaurant])
          .select()
          .single();

        if (error) throw error;
        if (data) setRestaurant(data);
      }

      setMessage({ type: 'success', text: 'Restaurant details updated successfully!' });
    } catch (err: any) {
      console.error('Save error:', err);
      setMessage({ type: 'error', text: err.message || 'Failed to save changes.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">Loading restaurant settings...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Restaurant Settings</h1>
              <p className="text-xs text-slate-500">
                Update brand visuals, contact information, and currency.
              </p>
            </div>
          </div>
        </div>

        {/* Message Banner */}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Restaurant Name */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Restaurant Name *
              </label>
              <input
                type="text"
                required
                value={restaurant.name || ''}
                onChange={(e) => setRestaurant({ ...restaurant, name: e.target.value })}
                placeholder="e.g. Spice Garden Cafe"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>

            {/* Slug */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={restaurant.slug || ''}
                onChange={(e) =>
                  setRestaurant({
                    ...restaurant,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
                placeholder="e.g. spice-garden"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Your menu page will be: <span className="font-semibold text-slate-700">/r/{restaurant.slug || 'slug'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Logo Upload */}
            <ImageUpload
              label="Restaurant Logo"
              value={restaurant.logo_url}
              onChange={(url) => setRestaurant({ ...restaurant, logo_url: url })}
            />

            {/* Cover Image Upload */}
            <ImageUpload
              label="Banner Cover Photo"
              value={restaurant.cover_image_url}
              onChange={(url) => setRestaurant({ ...restaurant, cover_image_url: url })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Address */}
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Address
              </label>
              <input
                type="text"
                value={restaurant.address || ''}
                onChange={(e) => setRestaurant({ ...restaurant, address: e.target.value })}
                placeholder="123 Gourmet Ave, Central City"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>

            {/* Currency */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Currency
              </label>
              <select
                value={restaurant.currency || 'INR'}
                onChange={(e) => setRestaurant({ ...restaurant, currency: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AED">AED (AED)</option>
              </select>
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Phone / Contact Number
            </label>
            <input
              type="text"
              value={restaurant.phone || ''}
              onChange={(e) => setRestaurant({ ...restaurant, phone: e.target.value })}
              placeholder="+91 98765 43210"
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
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
