'use client';

import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';

export default function CategoriesPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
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

      const { data: resData } = await supabase
        .from('restaurants')
        .select('*')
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
      } else {
        // Fallback demo categories
        setCategories([
          { id: 'cat-1', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Starters', sort_order: 1, is_visible: true },
          { id: 'cat-2', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Main Course', sort_order: 2, is_visible: true },
          { id: 'cat-3', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Beverages', sort_order: 3, is_visible: true },
          { id: 'cat-4', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Desserts', sort_order: 4, is_visible: true },
        ]);
      }
    } catch (err) {
      console.error('Error loading categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      setAdding(true);
      const supabase = createClient();
      const nextSortOrder = categories.length + 1;

      const restId = restaurant?.id || '11111111-1111-1111-1111-111111111111';

      const { data, error } = await supabase
        .from('categories')
        .insert([
          {
            restaurant_id: restId,
            name: newCatName.trim(),
            sort_order: nextSortOrder,
            is_visible: true,
          },
        ])
        .select()
        .single();

      if (!error && data) {
        setCategories([...categories, data]);
      } else {
        // Fallback local update
        const tempCat: Category = {
          id: `temp-${Date.now()}`,
          restaurant_id: restId,
          name: newCatName.trim(),
          sort_order: nextSortOrder,
          is_visible: true,
        };
        setCategories([...categories, tempCat]);
      }

      setNewCatName('');
    } catch (err) {
      console.error('Error adding category:', err);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleVisibility = async (category: Category) => {
    try {
      const updatedVisibility = !category.is_visible;
      const supabase = createClient();

      await supabase
        .from('categories')
        .update({ is_visible: updatedVisibility })
        .eq('id', category.id);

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
    if (!confirm('Are you sure you want to delete this category? All items inside will be deleted.')) return;

    try {
      const supabase = createClient();
      await supabase.from('categories').delete().eq('id', id);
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
      await supabase
        .from('categories')
        .update({ name: editName, sort_order: editSortOrder })
        .eq('id', id);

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
          <p className="text-sm font-medium">Loading menu categories...</p>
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
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Manage Categories</h1>
              <p className="text-xs text-slate-500">
                Create sections (Starters, Main Course, Drinks) and organize customer navigation.
              </p>
            </div>
          </div>
        </div>

        {/* Add Category Form */}
        <form
          onSubmit={handleAddCategory}
          className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center"
        >
          <input
            type="text"
            required
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name (e.g., Chef Specials, Desserts)"
            className="flex-1 w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
          />
          <button
            type="submit"
            disabled={adding}
            className="w-full sm:w-auto px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Category
          </button>
        </form>

        {/* Categories List */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Categories ({categories.length})
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {categories.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs font-medium">
                No categories created yet. Add your first category above!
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
                        placeholder="Sort"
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
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleVisibility(cat)}
                          className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition ${
                            cat.is_visible
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                          title="Toggle live menu visibility"
                        >
                          {cat.is_visible ? (
                            <>
                              <Eye className="w-4 h-4" /> Visible
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4" /> Hidden
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => startEditing(cat)}
                          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
                          title="Edit Category"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                          title="Delete Category"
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
      </div>
    </AdminLayout>
  );
}
