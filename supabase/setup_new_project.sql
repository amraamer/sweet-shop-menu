-- ============================================================================
-- Sweet Shop QR Menu - Secure Database & Storage Setup (New Supabase Project)
-- Run this script in Supabase SQL Editor after reviewing it.
-- ============================================================================

-- 1. TABLES
create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  slug text unique not null,
  logo_url text,
  cover_image_url text,
  address text,
  phone text,
  currency text default 'EGP',
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  name text not null,
  sort_order int default 0,
  is_visible boolean default true
);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  name text not null,
  description text,
  image_url text,
  price numeric(10,2) not null check (price >= 0),
  discount_price numeric(10,2) check (discount_price is null or discount_price >= 0),
  food_type text default 'veg',
  is_available boolean default true,
  is_popular boolean default false,
  created_at timestamptz default now()
);

-- 2. ENABLE ROW LEVEL SECURITY (RLS)
alter table restaurants enable row level security;
alter table categories enable row level security;
alter table menu_items enable row level security;

-- 3. RESTAURANTS POLICIES (Owner-isolated)
create policy "Public read active restaurants"
  on restaurants for select
  using (is_active = true);

create policy "Owner read own restaurants"
  on restaurants for select
  to authenticated
  using (auth.uid() = owner_id);

create policy "Owner insert own restaurants"
  on restaurants for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Owner update own restaurants"
  on restaurants for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owner delete own restaurants"
  on restaurants for delete
  to authenticated
  using (auth.uid() = owner_id);

-- 4. CATEGORIES POLICIES (Owner-isolated via restaurant)
create policy "Public read visible categories of active restaurants"
  on categories for select
  using (
    is_visible = true
    and exists (
      select 1 from restaurants r
      where r.id = categories.restaurant_id and r.is_active = true
    )
  );

create policy "Owner manage own categories"
  on categories for all
  to authenticated
  using (
    exists (
      select 1 from restaurants r
      where r.id = categories.restaurant_id and r.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from restaurants r
      where r.id = categories.restaurant_id and r.owner_id = auth.uid()
    )
  );

-- 5. MENU ITEMS POLICIES (Owner-isolated via restaurant)
create policy "Public read items of active restaurants and visible categories"
  on menu_items for select
  using (
    exists (
      select 1 from restaurants r
      join categories c on c.id = menu_items.category_id
      where r.id = menu_items.restaurant_id
        and r.is_active = true
        and c.is_visible = true
    )
  );

create policy "Owner manage own menu items"
  on menu_items for all
  to authenticated
  using (
    exists (
      select 1 from restaurants r
      where r.id = menu_items.restaurant_id and r.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from restaurants r
      where r.id = menu_items.restaurant_id and r.owner_id = auth.uid()
    )
  );

-- 6. STORAGE BUCKET (menu-images)
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

create policy "Public read menu-images"
  on storage.objects for select
  using (bucket_id = 'menu-images');

create policy "Authenticated upload menu-images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'menu-images');

create policy "Authenticated update own menu-images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'menu-images' and owner = auth.uid());

create policy "Authenticated delete own menu-images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'menu-images' and owner = auth.uid());
