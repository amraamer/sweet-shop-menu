-- Create restaurants table
create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  logo_url text,
  cover_image_url text,
  address text,
  phone text,
  currency text default 'INR',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Create categories table
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  name text not null,
  sort_order int default 0,
  is_visible boolean default true
);

-- Create menu_items table
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  name text not null,
  description text,
  image_url text,
  price numeric(10,2) not null,
  discount_price numeric(10,2),
  food_type text default 'veg', -- 'veg' or 'non-veg'
  is_available boolean default true,
  is_popular boolean default false,
  created_at timestamptz default now()
);
