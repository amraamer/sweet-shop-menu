-- Clean existing demo data if re-running seed
delete from restaurants where slug = 'demo-cafe';

-- Insert Demo Cafe restaurant
insert into restaurants (
  id,
  name,
  slug,
  logo_url,
  cover_image_url,
  address,
  phone,
  currency,
  is_active
) values (
  '11111111-1111-1111-1111-111111111111',
  'Demo Cafe',
  'demo-cafe',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
  '123 Gourmet Avenue, Connaught Place, New Delhi',
  '+91 98765 43210',
  'INR',
  true
);

-- Insert Categories
insert into categories (id, restaurant_id, name, sort_order, is_visible) values
('22222222-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Starters', 1, true),
('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Main Course', 2, true),
('22222222-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Beverages', 3, true),
('22222222-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Desserts', 4, true);

-- Insert Menu Items
insert into menu_items (
  restaurant_id,
  category_id,
  name,
  description,
  image_url,
  price,
  discount_price,
  food_type,
  is_available,
  is_popular
) values
-- Starters
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-1111-1111-1111-111111111111',
  'Crispy Paneer Tikka',
  'Cubes of cottage cheese marinated in spiced yogurt and grilled in a clay oven with peppers.',
  'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
  280.00,
  249.00,
  'veg',
  true,
  true
),
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-1111-1111-1111-111111111111',
  'Chicken Malai Tikka',
  'Tender chicken pieces marinated in cream, cashew paste, and aromatic cardamoms.',
  'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80',
  320.00,
  null,
  'non-veg',
  true,
  true
),

-- Main Course
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  'Paneer Butter Masala',
  'Rich and creamy tomato gravy cooked with soft cottage cheese cubes and pure butter.',
  'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
  340.00,
  299.00,
  'veg',
  true,
  true
),
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  'Hyderabadi Chicken Biryani',
  'Fragrant basmati rice layered with marinated chicken, saffron, mint, and caramelised onions.',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
  390.00,
  350.00,
  'non-veg',
  true,
  true
),
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  'Garlic Butter Naan',
  'Leavened oven-baked flatbread topped with crushed garlic and fresh coriander.',
  'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&q=80',
  60.00,
  null,
  'veg',
  true,
  false
),

-- Beverages
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-3333-3333-3333-333333333333',
  'Mango Lassi',
  'Chilled creamy yogurt drink blended with Alphonso mango pulp and pistachios.',
  'https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?w=600&q=80',
  140.00,
  120.00,
  'veg',
  true,
  true
),
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-3333-3333-3333-333333333333',
  'Iced Hazelnut Cold Coffee',
  'Double espresso shot blended with ice cream, cold milk, and roasted hazelnut syrup.',
  'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&q=80',
  160.00,
  null,
  'veg',
  true,
  false
),

-- Desserts
(
  '11111111-1111-1111-1111-111111111111',
  '22222222-4444-4444-4444-444444444444',
  'Gulab Jamun with Ice Cream',
  'Warm soft fried milk dumplings soaked in cardamom sugar syrup, served with vanilla ice cream.',
  'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80',
  150.00,
  129.00,
  'veg',
  true,
  true
);
