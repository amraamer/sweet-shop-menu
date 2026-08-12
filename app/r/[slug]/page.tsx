'use client';

import React, { useEffect, useState, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Restaurant, Category, MenuItem } from '@/lib/types';
import RestaurantHeader from '@/components/menu/RestaurantHeader';
import CategoryNav from '@/components/menu/CategoryNav';
import SearchBar from '@/components/menu/SearchBar';
import MenuItemCard from '@/components/menu/MenuItemCard';
import EmptyState from '@/components/menu/EmptyState';
import { Loader2, AlertCircle } from 'lucide-react';

// Fallback demo data if Supabase connection is not yet configured
const DEMO_RESTAURANT: Restaurant = {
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
};

const DEMO_CATEGORIES: Category[] = [
  { id: 'cat-1', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Starters', sort_order: 1, is_visible: true },
  { id: 'cat-2', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Main Course', sort_order: 2, is_visible: true },
  { id: 'cat-3', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Beverages', sort_order: 3, is_visible: true },
  { id: 'cat-4', restaurant_id: '11111111-1111-1111-1111-111111111111', name: 'Desserts', sort_order: 4, is_visible: true },
];

const DEMO_ITEMS: MenuItem[] = [
  {
    id: 'item-1',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-1',
    name: 'Crispy Paneer Tikka',
    description: 'Cubes of cottage cheese marinated in spiced yogurt and grilled in a clay oven with peppers.',
    image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
    price: 280,
    discount_price: 249,
    food_type: 'veg',
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-2',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-1',
    name: 'Chicken Malai Tikka',
    description: 'Tender chicken pieces marinated in cream, cashew paste, and aromatic cardamoms.',
    image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80',
    price: 320,
    discount_price: null,
    food_type: 'non-veg',
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-3',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-2',
    name: 'Paneer Butter Masala',
    description: 'Rich and creamy tomato gravy cooked with soft cottage cheese cubes and pure butter.',
    image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
    price: 340,
    discount_price: 299,
    food_type: 'veg',
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-4',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-2',
    name: 'Hyderabadi Chicken Biryani',
    description: 'Fragrant basmati rice layered with marinated chicken, saffron, mint, and caramelised onions.',
    image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
    price: 390,
    discount_price: 350,
    food_type: 'non-veg',
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-5',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-2',
    name: 'Garlic Butter Naan',
    description: 'Leavened oven-baked flatbread topped with crushed garlic and fresh coriander.',
    image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&q=80',
    price: 60,
    discount_price: null,
    food_type: 'veg',
    is_available: true,
    is_popular: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-6',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-3',
    name: 'Mango Lassi',
    description: 'Chilled creamy yogurt drink blended with Alphonso mango pulp and pistachios.',
    image_url: 'https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?w=600&q=80',
    price: 140,
    discount_price: 120,
    food_type: 'veg',
    is_available: true,
    is_popular: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-7',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-3',
    name: 'Iced Hazelnut Cold Coffee',
    description: 'Double espresso shot blended with ice cream, cold milk, and roasted hazelnut syrup.',
    image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&q=80',
    price: 160,
    discount_price: null,
    food_type: 'veg',
    is_available: true,
    is_popular: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'item-8',
    restaurant_id: '11111111-1111-1111-1111-111111111111',
    category_id: 'cat-4',
    name: 'Gulab Jamun with Ice Cream',
    description: 'Warm soft fried milk dumplings soaked in cardamom sugar syrup, served with vanilla ice cream.',
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80',
    price: 150,
    discount_price: 129,
    food_type: 'veg',
    is_available: true,
    is_popular: true,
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
  const [foodTypeFilter, setFoodTypeFilter] = useState<'all' | 'veg' | 'non-veg'>('all');

  useEffect(() => {
    async function loadMenuData() {
      try {
        setLoading(true);
        const supabase = createClient();

        // 1. Fetch Restaurant by slug
        const { data: resData, error: resError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle();

        if (resError) console.warn('Supabase fetch error, fallback to demo data if demo-cafe:', resError);

        if (!resData) {
          if (slug === 'demo-cafe') {
            setRestaurant(DEMO_RESTAURANT);
            setCategories(DEMO_CATEGORIES);
            setItems(DEMO_ITEMS);
            setLoading(false);
            return;
          } else {
            setNotFound(true);
            setLoading(false);
            return;
          }
        }

        setRestaurant(resData);

        // 2. Fetch Categories
        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('restaurant_id', resData.id)
          .eq('is_visible', true)
          .order('sort_order', { ascending: true });

        setCategories(catData || []);

        // 3. Fetch Menu Items
        const { data: itemData } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', resData.id)
          .order('created_at', { ascending: true });

        setItems(itemData || []);
      } catch (err) {
        console.error('Error loading menu:', err);
        if (slug === 'demo-cafe') {
          setRestaurant(DEMO_RESTAURANT);
          setCategories(DEMO_CATEGORIES);
          setItems(DEMO_ITEMS);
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-600">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-3" />
        <p className="text-sm font-medium">Loading live restaurant menu...</p>
      </div>
    );
  }

  if (notFound || !restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 text-center">
        <div className="p-4 bg-red-100 text-red-600 rounded-full mb-4">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Restaurant Not Found</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-sm">
          The requested menu URL (<span className="font-mono font-semibold">/r/{slug}</span>) does not exist or has been disabled.
        </p>
      </div>
    );
  }

  // Filter menu items
  const filteredItems = items.filter((item) => {
    // Category match
    if (activeCategoryId && item.category_id !== activeCategoryId) {
      return false;
    }

    // Food type match
    if (foodTypeFilter !== 'all' && item.food_type !== foodTypeFilter) {
      return false;
    }

    // Search query match
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const nameMatch = item.name.toLowerCase().includes(q);
      const descMatch = item.description?.toLowerCase().includes(q);
      if (!nameMatch && !descMatch) return false;
    }

    return true;
  });

  // Group items by category if "All Items" tab is selected
  const itemsByCategory = categories.map((cat) => {
    const catItems = filteredItems.filter((i) => i.category_id === cat.id);
    return {
      category: cat,
      items: catItems,
    };
  });

  return (
    <main className="min-h-screen bg-slate-50 pb-20">
      {/* Restaurant Header */}
      <RestaurantHeader restaurant={restaurant} />

      {/* Search & Food Type Filter */}
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedFoodType={foodTypeFilter}
        onFoodTypeChange={setFoodTypeFilter}
      />

      {/* Sticky Category Navbar */}
      <CategoryNav
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelectCategory={setActiveCategoryId}
      />

      {/* Main Food Items Container */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        {filteredItems.length === 0 ? (
          <EmptyState
            type={searchQuery ? 'search' : 'category'}
            message={
              searchQuery
                ? `No dishes matching "${searchQuery}"`
                : 'No items in this category currently.'
            }
          />
        ) : activeCategoryId !== null ? (
          /* Single category view */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {filteredItems.map((item) => (
              <MenuItemCard key={item.id} item={item} currency={restaurant.currency} />
            ))}
          </div>
        ) : (
          /* Categorized All View */
          <div className="space-y-8">
            {itemsByCategory.map(({ category, items: catItems }) => {
              if (catItems.length === 0) return null;
              return (
                <section key={category.id} className="space-y-3">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <span>{category.name}</span>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-200/80 px-2 py-0.5 rounded-full">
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

      {/* Bottom Sticky Branding */}
      <footer className="mt-12 text-center text-xs text-slate-400 py-6 border-t border-slate-200">
        <p>Powered by <span className="font-semibold text-brand-600">Free QR Food Menu</span> • Built with Next.js & Supabase</p>
      </footer>
    </main>
  );
}
