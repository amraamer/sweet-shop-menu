-- Enable Row Level Security (RLS) on tables
alter table restaurants enable row level security;
alter table categories enable row level security;
alter table menu_items enable row level security;

-- ========================================================
-- RESTAURANTS POLICIES
-- ========================================================

-- Allow public read access to active restaurants
create policy "Allow public read active restaurants"
  on restaurants for select
  using (is_active = true);

-- Allow authenticated admins full access to restaurants
create policy "Allow authenticated admin full access to restaurants"
  on restaurants for all
  to authenticated
  using (true)
  with check (true);

-- ========================================================
-- CATEGORIES POLICIES
-- ========================================================

-- Allow public read access to visible categories
create policy "Allow public read visible categories"
  on categories for select
  using (is_visible = true);

-- Allow authenticated admins full access to categories
create policy "Allow authenticated admin full access to categories"
  on categories for all
  to authenticated
  using (true)
  with check (true);

-- ========================================================
-- MENU ITEMS POLICIES
-- ========================================================

-- Allow public read access to menu items
create policy "Allow public read menu items"
  on menu_items for select
  using (true);

-- Allow authenticated admins full access to menu items
create policy "Allow authenticated admin full access to menu items"
  on menu_items for all
  to authenticated
  using (true)
  with check (true);
