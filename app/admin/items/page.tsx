'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUpload from '@/components/ui/ImageUpload';
import { createClient } from '@/lib/supabase/client';
import { MenuItem, Category, Restaurant, SweetType, ItemVariant } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  CakeSlice,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Loader2,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';

const PRESET_WEIGHTS = ['قطعة', 'ربع كيلو', 'نص كيلو', 'كيلو', 'تورتة'];

export default function MenuItemsAdminPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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

        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('restaurant_id', resData.id)
          .order('sort_order', { ascending: true });

        setCategories(catData || []);

        const { data: itemData } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', resData.id)
          .order('created_at', { ascending: false });

        setItems(itemData || []);
      }
    } catch (err) {
      console.error('Error loading menu items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    if (!restaurant) return;
    setSaveError(null);
    setEditingItem({
      restaurant_id: restaurant.id,
      category_id: categories[0]?.id || '',
      name: '',
      description: '',
      image_url: '',
      price: 0,
      discount_price: null,
      sweet_type: 'oriental',
      variants: [],
      is_available: true,
      is_popular: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setSaveError(null);
    setEditingItem({
      ...item,
      sweet_type: item.sweet_type || 'oriental',
      variants: Array.isArray(item.variants) ? item.variants : [],
    });
    setIsModalOpen(true);
  };

  const addVariantRow = (label: string = '') => {
    if (!editingItem) return;
    const current = Array.isArray(editingItem.variants) ? editingItem.variants : [];
    setEditingItem({
      ...editingItem,
      variants: [...current, { label, price: editingItem.price || 0, discount_price: null }],
    });
  };

  const updateVariantRow = (index: number, patch: Partial<ItemVariant>) => {
    if (!editingItem) return;
    const current = Array.isArray(editingItem.variants) ? [...editingItem.variants] : [];
    current[index] = { ...current[index], ...patch };
    setEditingItem({ ...editingItem, variants: current });
  };

  const removeVariantRow = (index: number) => {
    if (!editingItem) return;
    const current = Array.isArray(editingItem.variants) ? editingItem.variants : [];
    setEditingItem({
      ...editingItem,
      variants: current.filter((_, i) => i !== index),
    });
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name || !editingItem.category_id || !restaurant) return;

    try {
      setSaving(true);
      setSaveError(null);
      const supabase = createClient();

      const cleanedVariants = (editingItem.variants || [])
        .filter((v) => v.label.trim() !== '')
        .map((v) => ({
          label: v.label.trim(),
          price: Number(v.price) || 0,
          discount_price: v.discount_price ? Number(v.discount_price) : null,
        }));

      const basePrice =
        Number(editingItem.price) > 0
          ? Number(editingItem.price)
          : cleanedVariants[0]?.price || 0;

      const payload = {
        restaurant_id: restaurant.id,
        category_id: editingItem.category_id,
        name: editingItem.name.trim(),
        description: editingItem.description || null,
        image_url: editingItem.image_url || null,
        price: basePrice,
        discount_price: editingItem.discount_price ? Number(editingItem.discount_price) : null,
        sweet_type: (editingItem.sweet_type || 'oriental') as SweetType,
        variants: cleanedVariants,
        is_available: editingItem.is_available ?? true,
        is_popular: editingItem.is_popular ?? false,
      };

      if (editingItem.id) {
        const { data, error } = await supabase
          .from('menu_items')
          .update(payload)
          .eq('id', editingItem.id)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setItems(items.map((i) => (i.id === editingItem.id ? data : i)));
        }
      } else {
        const { data, error } = await supabase
          .from('menu_items')
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setItems([data, ...items]);
        }
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      console.error('Error saving item:', err);
      const msg = err instanceof Error ? err.message : 'فشل حفظ الصنف.';
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الصنف؟')) return;

    try {
      const supabase = createClient();
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
      setItems(items.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Error deleting item:', err);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      const updatedState = !item.is_available;
      const supabase = createClient();
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: updatedState })
        .eq('id', item.id);

      if (error) throw error;
      setItems(items.map((i) => (i.id === item.id ? { ...i, is_available: updatedState } : i)));
    } catch (err) {
      console.error('Error toggling item availability:', err);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">جاري تحميل الأصناف...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <CakeSlice className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">إدارة الأصناف والأسعار</h1>
              <p className="text-xs text-slate-500">
                أضف الحلويات الشرقية والغربية وحدد الأسعار والأوزان (قطعة / ربع / نص / كيلو) والصور.
              </p>
            </div>
          </div>

          {restaurant && categories.length > 0 && (
            <button
              onClick={handleOpenAdd}
              className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> إضافة صنف جديد
            </button>
          )}
        </div>

        {!restaurant ? (
          <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <AlertCircle className="w-5 h-5 text-brand-600" />
              <span>يرجى حفظ بيانات المحل أولًا قبل إضافة الأصناف.</span>
            </div>
            <Link href="/admin/restaurant" className="px-4 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl">
              إعداد المحل
            </Link>
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <AlertCircle className="w-5 h-5 text-brand-600" />
              <span>أضف قسمًا واحدًا على الأقل (مثل: حلويات شرقية) قبل إضافة الأصناف.</span>
            </div>
            <Link href="/admin/categories" className="px-4 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl">
              إدارة الأقسام
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.length === 0 ? (
              <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 text-sm">
                لا توجد أصناف مضافة حتى الآن. اضغط على &quot;إضافة صنف جديد&quot; للبدء.
              </div>
            ) : (
              items.map((item) => {
                const categoryName =
                  categories.find((c) => c.id === item.category_id)?.name || 'غير مصنف';
                const variants = Array.isArray(item.variants) ? item.variants : [];

                return (
                  <div
                    key={item.id}
                    className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-amber-50">
                        {item.image_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-amber-300">
                            <CakeSlice className="w-8 h-8 stroke-1" />
                          </div>
                        )}

                        <span className="absolute top-2 start-2 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-[10px] font-bold text-white">
                          {categoryName}
                        </span>

                        {item.is_popular && (
                          <span className="absolute top-2 end-2 px-2 py-0.5 rounded-md bg-brand-500 text-[10px] font-bold text-white flex items-center gap-1 shadow-xs">
                            <Sparkles className="w-3 h-3 fill-white" /> الأكثر مبيعًا
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{item.name}</h3>
                        {item.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                        )}
                      </div>

                      {variants.length > 0 ? (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {variants.map((v, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] bg-amber-50 text-brand-800 border border-amber-200 px-2 py-0.5 rounded-md font-semibold"
                            >
                              {v.label}: {formatCurrency(v.discount_price || v.price, restaurant.currency)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-sm font-extrabold text-slate-900">
                            {formatCurrency(
                              item.discount_price ? item.discount_price : item.price,
                              restaurant.currency
                            )}
                          </span>
                          {item.discount_price && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatCurrency(item.price, restaurant.currency)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition ${
                          item.is_available
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {item.is_available ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> متوفر
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> نفد اليوم
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Modal Dialog for Add / Edit Item */}
        {isModalOpen && editingItem && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  {editingItem.id ? 'تعديل الصنف' : 'إضافة صنف جديد'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {saveError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
                  {saveError}
                </div>
              )}

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">القسم *</label>
                    <select
                      required
                      value={editingItem.category_id || ''}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, category_id: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    >
                      <option value="" disabled>
                        اختر القسم
                      </option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">التصنيف *</label>
                    <select
                      value={editingItem.sweet_type || 'oriental'}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, sweet_type: e.target.value as SweetType })
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    >
                      <option value="oriental">حلويات شرقية</option>
                      <option value="western">حلويات غربية وتورت</option>
                      <option value="drinks">مشروبات وإضافات</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">اسم الصنف *</label>
                  <input
                    type="text"
                    required
                    value={editingItem.name || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    placeholder="مثلاً: كنافة بالمانجو والكريمة"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">الوصف</label>
                  <textarea
                    rows={2}
                    value={editingItem.description || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, description: e.target.value })
                    }
                    placeholder="وصف مختصر للمكونات أو الحشو..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                  />
                </div>

                <ImageUpload
                  label="صورة الصنف"
                  value={editingItem.image_url}
                  onChange={(url) => setEditingItem({ ...editingItem, image_url: url })}
                />

                {/* Base Price (used if no variants) */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      السعر الأساسي ({restaurant?.currency || 'EGP'}) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={editingItem.price ?? 0}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          price: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      سعر العرض (اختياري)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editingItem.discount_price || ''}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          discount_price: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      placeholder="السعر بعد الخصم"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                </div>

                {/* Variants Section (Weights & Sizes) */}
                <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-800">
                        الأوزان والأحجام (اختياري)
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        أضف أسعار مختلفة حسب الوزن أو الحجم (قطعة، ربع كيلو، نص كيلو، كيلو...)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addVariantRow('')}
                      className="px-2.5 py-1.5 bg-brand-500 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> إضافة وزن
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_WEIGHTS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => addVariantRow(preset)}
                        className="px-2.5 py-1 bg-white border border-amber-200 hover:border-brand-400 rounded-lg text-[11px] font-semibold text-slate-700"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>

                  {(editingItem.variants || []).map((variant, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-amber-100">
                      <input
                        type="text"
                        placeholder="الوزن/الحجم"
                        value={variant.label}
                        onChange={(e) => updateVariantRow(idx, { label: e.target.value })}
                        className="col-span-5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="السعر"
                        value={variant.price}
                        onChange={(e) =>
                          updateVariantRow(idx, { price: parseFloat(e.target.value) || 0 })
                        }
                        className="col-span-3 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="عرض"
                        value={variant.discount_price || ''}
                        onChange={(e) =>
                          updateVariantRow(idx, {
                            discount_price: e.target.value ? parseFloat(e.target.value) : null,
                          })
                        }
                        className="col-span-3 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantRow(idx)}
                        className="col-span-1 p-1.5 text-red-500 hover:bg-red-50 rounded-lg flex justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingItem.is_available ?? true}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, is_available: e.target.checked })
                      }
                      className="rounded-md text-brand-600 focus:ring-brand-500"
                    />
                    <span>متوفر حاليًا</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingItem.is_popular ?? false}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, is_popular: e.target.checked })
                      }
                      className="rounded-md text-amber-500 focus:ring-amber-500"
                    />
                    <span>تمييز كـ الأكثر مبيعًا</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'حفظ الصنف'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
