'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUpload from '@/components/ui/ImageUpload';
import { createClient } from '@/lib/supabase/client';
import { MenuItem, Category, Restaurant, FoodType } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Loader2,
  X,
  CheckCircle2,
  XCircle,
  Eye,
} from 'lucide-react';

export default function MenuItemsAdminPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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

        const { data: itemData } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', resData.id)
          .order('created_at', { ascending: false });

        setItems(itemData || []);
      } else {
        // Fallback demo state
        const demoResId = '11111111-1111-1111-1111-111111111111';
        setCategories([
          { id: 'cat-1', restaurant_id: demoResId, name: 'Starters', sort_order: 1, is_visible: true },
          { id: 'cat-2', restaurant_id: demoResId, name: 'Main Course', sort_order: 2, is_visible: true },
        ]);
        setItems([
          {
            id: 'item-1',
            restaurant_id: demoResId,
            category_id: 'cat-1',
            name: 'Crispy Paneer Tikka',
            description: 'Marinated cottage cheese grilled with peppers.',
            image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
            price: 280,
            discount_price: 249,
            food_type: 'veg',
            is_available: true,
            is_popular: true,
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error('Error loading menu items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingItem({
      restaurant_id: restaurant?.id || '11111111-1111-1111-1111-111111111111',
      category_id: categories[0]?.id || '',
      name: '',
      description: '',
      image_url: '',
      price: 100,
      discount_price: null,
      food_type: 'veg',
      is_available: true,
      is_popular: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name || !editingItem.category_id) return;

    try {
      setSaving(true);
      const supabase = createClient();

      if (editingItem.id) {
        // Update
        const { error } = await supabase
          .from('menu_items')
          .update({
            category_id: editingItem.category_id,
            name: editingItem.name,
            description: editingItem.description,
            image_url: editingItem.image_url,
            price: editingItem.price,
            discount_price: editingItem.discount_price || null,
            food_type: editingItem.food_type,
            is_available: editingItem.is_available,
            is_popular: editingItem.is_popular,
          })
          .eq('id', editingItem.id);

        if (!error) {
          setItems(items.map((i) => (i.id === editingItem.id ? (editingItem as MenuItem) : i)));
        }
      } else {
        // Create
        const { data, error } = await supabase
          .from('menu_items')
          .insert([editingItem])
          .select()
          .single();

        if (!error && data) {
          setItems([data, ...items]);
        } else {
          // Local fallback
          const temp: MenuItem = {
            ...(editingItem as MenuItem),
            id: `temp-${Date.now()}`,
            created_at: new Date().toISOString(),
          };
          setItems([temp, ...items]);
        }
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving item:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const supabase = createClient();
      await supabase.from('menu_items').delete().eq('id', id);
      setItems(items.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Error deleting item:', err);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      const updatedState = !item.is_available;
      const supabase = createClient();
      await supabase
        .from('menu_items')
        .update({ is_available: updatedState })
        .eq('id', item.id);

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
          <p className="text-sm font-medium">Loading menu items...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Manage Menu Items</h1>
              <p className="text-xs text-slate-500">
                Add, edit prices, upload food pictures, and mark items as available or bestseller.
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Item
          </button>
        </div>

        {/* Menu Items Table / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.length === 0 ? (
            <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400">
              No menu items created yet. Click "Add New Item" to create your first dish.
            </div>
          ) : (
            items.map((item) => {
              const categoryName =
                categories.find((c) => c.id === item.category_id)?.name || 'Uncategorized';

              return (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    {/* Image */}
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-100">
                      {item.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UtensilsCrossed className="w-8 h-8 stroke-1" />
                        </div>
                      )}

                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-[10px] font-bold text-white uppercase">
                        {categoryName}
                      </span>

                      {item.is_popular && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-amber-500 text-[10px] font-bold text-white flex items-center gap-1 shadow-xs">
                          <Sparkles className="w-3 h-3 fill-white" /> Popular
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-xs border flex items-center justify-center ${
                            item.food_type === 'veg'
                              ? 'border-emerald-600'
                              : 'border-red-600'
                          }`}
                        >
                          <span
                            className={`w-1 h-1 rounded-full ${
                              item.food_type === 'veg' ? 'bg-emerald-600' : 'bg-red-600'
                            }`}
                          />
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{item.name}</h3>
                      </div>

                      {item.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                      )}
                    </div>

                    {/* Pricing */}
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatCurrency(
                          item.discount_price ? item.discount_price : item.price,
                          restaurant?.currency || 'INR'
                        )}
                      </span>
                      {item.discount_price && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatCurrency(item.price, restaurant?.currency || 'INR')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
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
                          <CheckCircle2 className="w-3.5 h-3.5" /> Available
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Sold Out
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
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

        {/* Modal Dialog for Add / Edit Item */}
        {isModalOpen && editingItem && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  {editingItem.id ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Category *
                  </label>
                  <select
                    required
                    value={editingItem.category_id || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category_id: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                  >
                    <option value="" disabled>
                      Select a Category
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.name || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    placeholder="e.g. Paneer Butter Masala"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editingItem.description || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, description: e.target.value })
                    }
                    placeholder="Brief description of ingredients or preparation..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                  />
                </div>

                {/* Image Upload */}
                <ImageUpload
                  label="Item Photo"
                  value={editingItem.image_url}
                  onChange={(url) => setEditingItem({ ...editingItem, image_url: url })}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Regular Price *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingItem.price || 0}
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
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Offer Price (Optional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingItem.discount_price || ''}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          discount_price: e.target.value
                            ? parseFloat(e.target.value)
                            : null,
                        })
                      }
                      placeholder="Discounted price"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Food Type
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="radio"
                        name="food_type"
                        value="veg"
                        checked={editingItem.food_type === 'veg'}
                        onChange={() =>
                          setEditingItem({ ...editingItem, food_type: 'veg' })
                        }
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-emerald-700">Vegetarian</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="radio"
                        name="food_type"
                        value="non-veg"
                        checked={editingItem.food_type === 'non-veg'}
                        onChange={() =>
                          setEditingItem({ ...editingItem, food_type: 'non-veg' })
                        }
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="text-red-700">Non-Vegetarian</span>
                    </label>
                  </div>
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
                    <span>Item Available for Order</span>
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
                    <span>Mark as Popular / Bestseller</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Dish'}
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
