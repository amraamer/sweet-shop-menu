'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Category, Restaurant } from '@/lib/types';
import {
  FolderTree,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Edit2,
  Save,
  X,
  Loader2,
  GripVertical,
  AlertCircle,
} from 'lucide-react';

export default function CategoriesPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSortOrder, setEditSortOrder] = useState<number>(1);

  useEffect(() => {
    loadCategoriesData();
  }, []);

  const loadCategoriesData = async () => {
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
      }
    } catch (err) {
      console.error('Error loading categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim() || !restaurant) return;

    try {
      setAdding(true);
      setErrorMsg(null);
      const supabase = createClient();
      const nextSortOrder = categories.length + 1;

      const { data, error } = await supabase
        .from('categories')
        .insert([
          {
            restaurant_id: restaurant.id,
            name: newCatName.trim(),
            sort_order: nextSortOrder,
            is_visible: true,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setCategories([...categories, data]);
      }
      setNewCatName('');
    } catch (err: unknown) {
      console.error('Error adding category:', err);
      setErrorMsg(err instanceof Error ? err.message : 'فشل إضافة القسم.');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleVisibility = async (category: Category) => {
    try {
      const updatedVisibility = !category.is_visible;
      const supabase = createClient();

      const { error } = await supabase
        .from('categories')
        .update({ is_visible: updatedVisibility })
        .eq('id', category.id);

      if (error) throw error;

      setCategories(
        categories.map((c) =>
          c.id === category.id ? { ...c, is_visible: updatedVisibility } : c
        )
      );
    } catch (err) {
      console.error('Error toggling visibility:', err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا القسم؟ سيتم حذف جميع الأصناف بداخله.')) return;

    try {
      const supabase = createClient();
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      setCategories(categories.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Error deleting category:', err);
    }
  };

  const startEditing = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditName(cat.name);
    setEditSortOrder(cat.sort_order);
  };

  const saveEditing = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('categories')
        .update({ name: editName, sort_order: editSortOrder })
        .eq('id', id);

      if (error) throw error;

      setCategories(
        categories.map((c) =>
          c.id === id ? { ...c, name: editName, sort_order: editSortOrder } : c
        )
      );
      setEditingCatId(null);
    } catch (err) {
      console.error('Error updating category:', err);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">جاري تحميل الأقسام...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">إدارة الأقسام</h1>
              <p className="text-xs text-slate-500">
                أضف أقسام الحلويات (مثل: حلويات شرقية، حلويات غربية، تورتات، علب مشكلة) ورتب ظهورها.
              </p>
            </div>
          </div>
        </div>

        {!restaurant ? (
          <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <AlertCircle className="w-5 h-5 text-brand-600" />
              <span>يرجى حفظ بيانات المحل أولًا قبل إضافة الأقسام.</span>
            </div>
            <Link
              href="/admin/restaurant"
              className="px-4 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl"
            >
              إعداد المحل
            </Link>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={handleAddCategory}
              className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center"
            >
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="اسم القسم الجديد (مثلاً: حلويات شرقية، تورتات، علب مشكلة)"
                className="flex-1 w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
              <button
                type="submit"
                disabled={adding}
                className="w-full sm:w-auto px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                إضافة قسم
              </button>
            </form>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  الأقسام الحالية ({categories.length})
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {categories.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-medium">
                    لا توجد أقسام بعد. أضف أول قسم من الأعلى!
                  </div>
                ) : (
                  categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                    >
                      {editingCatId === cat.id ? (
                        <div className="flex-1 flex items-center gap-3">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                          />
                          <input
                            type="number"
                            value={editSortOrder}
                            onChange={(e) => setEditSortOrder(parseInt(e.target.value) || 1)}
                            className="w-20 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                            placeholder="الترتيب"
                          />
                          <button
                            onClick={() => saveEditing(cat.id)}
                            className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingCatId(null)}
                            className="p-2 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <GripVertical className="w-4 h-4 text-slate-300" />
                            <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                              {cat.sort_order}
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleVisibility(cat)}
                              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition ${
                                cat.is_visible
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                              }`}
                            >
                              {cat.is_visible ? (
                                <>
                                  <Eye className="w-4 h-4" /> ظاهر
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-4 h-4" /> مخفي
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => startEditing(cat)}
                              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
                              title="تعديل القسم"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                              title="حذف القسم"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
