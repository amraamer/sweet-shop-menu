'use client';

import React, { useEffect, useState, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Restaurant, Category, MenuItem } from '@/lib/types';
import RestaurantHeader from '@/components/menu/RestaurantHeader';
import CategoryNav from '@/components/menu/CategoryNav';
import SearchBar, { SweetFilterType } from '@/components/menu/SearchBar';
import MenuItemCard from '@/components/menu/MenuItemCard';
import EmptyState from '@/components/menu/EmptyState';
import { Loader2, AlertCircle } from 'lucide-react';

const GOLD_PREVIEW_SHOP: Restaurant = {
  id: 'gold-preview',
  name: 'جولد - Gold',
  slug: 'gold',
  logo_url: null,
  cover_image_url: null,
  address: 'حلويات شرقية وغربية فاخرة',
  phone: null,
  currency: 'EGP',
  is_active: true,
  created_at: new Date().toISOString(),
};

const GOLD_PREVIEW_CATEGORIES: Category[] = [
  { id: 'cat-oriental', restaurant_id: 'gold-preview', name: 'حلويات شرقية', sort_order: 1, is_visible: true },
  { id: 'cat-western', restaurant_id: 'gold-preview', name: 'حلويات غربية وتورت', sort_order: 2, is_visible: true },
  { id: 'cat-boxes', restaurant_id: 'gold-preview', name: 'علب وبوكسات مشكلة', sort_order: 3, is_visible: true },
];

const GOLD_PREVIEW_ITEMS: MenuItem[] = [
  {
    id: 'item-kunafa',
    restaurant_id: 'gold-preview',
    category_id: 'cat-oriental',
    name: 'كنافة بالمانجو والكريمة',
    description: 'كنافة ذهبية مقرمشة محشوة بكريمة طازجة وقطع مانجو فريش.',
    image_url: null,
    price: 120,
    discount_price: null,
    sweet_type: 'oriental',
    variants: [
      { label: 'قطعة', price: 75 },
      { label: 'نص كيلو', price: 180 },
      { label: 'كيلو', price: 340, discount_price: 310 },
    ],
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-baklava',
    restaurant_id: 'gold-preview',
    category_id: 'cat-oriental',
    name: 'بقلاوة بالفستق الحلبي',
    description: 'طبقات جلاش رقيقة بالسمن البلدي محشوة فستق حلبي فاخر.',
    image_url: null,
    price: 150,
    discount_price: null,
    sweet_type: 'oriental',
    variants: [
      { label: 'ربع كيلو', price: 150 },
      { label: 'نص كيلو', price: 290 },
      { label: 'كيلو', price: 560 },
    ],
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-cheesecake',
    restaurant_id: 'gold-preview',
    category_id: 'cat-western',
    name: 'تشيز كيك لوتس',
    description: 'طبقة بسكويت مقرمشة مع كريمة الجبن الغنية وصوص اللوتس.',
    image_url: null,
    price: 85,
    discount_price: null,
    sweet_type: 'western',
    variants: [
      { label: 'قطعة', price: 85 },
      { label: 'تورتة كاملة', price: 620 },
    ],
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-mixbox',
    restaurant_id: 'gold-preview',
    category_id: 'cat-boxes',
    name: 'بوكس جولد مشكل',
    description: 'تشكيلة مختارة من البقلاوة والبسبوسة والرموش بالسمن البلدي.',
    image_url: null,
    price: 260,
    discount_price: 235,
    sweet_type: 'oriental',
    variants: [
      { label: 'نص كيلو', price: 260, discount_price: 235 },
      { label: 'كيلو', price: 490, discount_price: 450 },
    ],
    is_available: true,
    is_popular: false,
    created_at: new Date().toISOString(),
  },
];

export default function PublicMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Filters
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sweetTypeFilter, setSweetTypeFilter] = useState<SweetFilterType>('all');

  useEffect(() => {
    async function loadMenuData() {
      try {
        setLoading(true);
        const supabase = createClient();

        const { data: resData, error: resError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle();

        if (resError) {
          console.warn('Supabase fetch warning:', resError);
        }

        if (!resData) {
          if (slug === 'gold') {
            setRestaurant(GOLD_PREVIEW_SHOP);
            setCategories(GOLD_PREVIEW_CATEGORIES);
            setItems(GOLD_PREVIEW_ITEMS);
            setLoading(false);
            return;
          }
          setNotFound(true);
          setLoading(false);
          return;
        }

        setRestaurant(resData);

        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('restaurant_id', resData.id)
          .eq('is_visible', true)
          .order('sort_order', { ascending: true });

        setCategories(catData || []);

        const { data: itemData } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', resData.id)
          .order('created_at', { ascending: true });

        setItems(itemData || []);
      } catch (err) {
        console.error('Error loading menu:', err);
        if (slug === 'gold') {
          setRestaurant(GOLD_PREVIEW_SHOP);
          setCategories(GOLD_PREVIEW_CATEGORIES);
          setItems(GOLD_PREVIEW_ITEMS);
        } else {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    }

    loadMenuData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-amber-50/30 text-slate-600">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-3" />
        <p className="text-sm font-medium">جاري تحميل المنيو...</p>
      </div>
    );
  }

  if (notFound || !restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-amber-50/30 text-center">
        <div className="p-4 bg-red-100 text-red-600 rounded-full mb-4">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">المتجر غير موجود</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-sm">
          رابط المنيو المطلوب (<span dir="ltr" className="font-mono font-semibold">/r/{slug}</span>) غير متاح أو تم إيقافه مؤقتًا.
        </p>
      </div>
    );
  }

  const filteredItems = items.filter((item) => {
    if (activeCategoryId && item.category_id !== activeCategoryId) {
      return false;
    }

    if (sweetTypeFilter !== 'all' && (item.sweet_type || 'oriental') !== sweetTypeFilter) {
      return false;
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const nameMatch = item.name.toLowerCase().includes(q);
      const descMatch = item.description?.toLowerCase().includes(q);
      if (!nameMatch && !descMatch) return false;
    }

    return true;
  });

  const itemsByCategory = categories.map((cat) => ({
    category: cat,
    items: filteredItems.filter((i) => i.category_id === cat.id),
  }));

  return (
    <main className="min-h-screen bg-amber-50/30 pb-20">
      <RestaurantHeader restaurant={restaurant} />

      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSweetType={sweetTypeFilter}
        onSweetTypeChange={setSweetTypeFilter}
      />

      <CategoryNav
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelectCategory={setActiveCategoryId}
      />

      <div className="max-w-4xl mx-auto px-4 pt-6">
        {filteredItems.length === 0 ? (
          <EmptyState
            type={searchQuery ? 'search' : 'category'}
            message={
              searchQuery
                ? `لا توجد أصناف مطابقة للبحث "${searchQuery}"`
                : 'لا توجد أصناف في هذا القسم حاليًا.'
            }
          />
        ) : activeCategoryId !== null ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => (
              <MenuItemCard key={item.id} item={item} currency={restaurant.currency} />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {itemsByCategory.map(({ category, items: catItems }) => {
              if (catItems.length === 0) return null;
              return (
                <section key={category.id} className="space-y-3">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-amber-200/70 pb-2">
                    <span>{category.name}</span>
                    <span className="text-xs font-semibold text-brand-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      {catItems.length}
                    </span>
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {catItems.map((item) => (
                      <MenuItemCard key={item.id} item={item} currency={restaurant.currency} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      <footer className="mt-12 text-center text-xs text-slate-400 py-6 border-t border-amber-200/60">
        <p>
          <span className="font-semibold text-brand-700">{restaurant.name}</span> • المنيو الإلكتروني
        </p>
      </footer>
    </main>
  );
}
