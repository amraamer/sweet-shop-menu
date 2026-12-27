export type SweetType = 'oriental' | 'western' | 'drinks';

export interface ItemVariant {
  label: string;
  price: number;
  discount_price?: number | null;
}

export interface Restaurant {
  id: string;
  owner_id?: string | null;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_image_url: string | null;
  address: string | null;
  phone: string | null;
  currency: string;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  is_visible: boolean;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  discount_price: number | null;
  food_type?: string;
  sweet_type?: SweetType;
  variants?: ItemVariant[];
  is_available: boolean;
  is_popular: boolean;
  created_at: string;
}

export interface CategoryWithItems extends Category {
  items: MenuItem[];
}
