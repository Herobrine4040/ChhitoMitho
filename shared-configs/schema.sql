-- Chhito Mitho Database Schema
-- Run this entire file in Supabase SQL Editor

-- =====================
-- CUSTOM TYPES (ENUMS)
-- =====================
CREATE TYPE user_role AS ENUM ('customer', 'shop_owner', 'admin');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'approved');
CREATE TYPE order_status_enum AS ENUM ('Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered');
CREATE TYPE application_status_enum AS ENUM ('pending', 'approved', 'rejected');

-- =====================
-- USERS TABLE
-- =====================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  push_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================
-- SHOPS TABLE
-- =====================
CREATE TABLE public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  image TEXT,
  rating NUMERIC(3, 2) DEFAULT 0.0,
  verification_status verification_status_enum DEFAULT 'pending',
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================
-- MENU ITEMS TABLE
-- =====================
CREATE TABLE public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  image TEXT,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================
-- ORDERS TABLE
-- =====================
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  subtotal NUMERIC(10, 2) NOT NULL,
  platform_fee NUMERIC(10, 2) NOT NULL DEFAULT 15.00,
  total NUMERIC(10, 2) NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod', -- 'cod' | 'esewa'
  status order_status_enum DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================
-- SHOP APPLICATIONS TABLE (Modular — add columns as needed)
-- =====================
CREATE TABLE public.shop_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  shop_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  shop_image TEXT,                        -- Supabase Storage public URL
  status application_status_enum DEFAULT 'pending',
  admin_notes TEXT,                       -- Admin can leave rejection reason
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
  -- Future fields: add columns here, update shopApplicationFields.js to match
);

-- =====================
-- ROW LEVEL SECURITY (RLS)
-- =====================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_applications ENABLE ROW LEVEL SECURITY;

-- Users: can read/update their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Shops: anyone can read approved shops; owners can manage their own
CREATE POLICY "Anyone can view approved shops" ON public.shops
  FOR SELECT USING (verification_status = 'approved');
CREATE POLICY "Shop owners can manage their shop" ON public.shops
  FOR ALL USING (auth.uid() = owner_id);

-- Menu items: anyone can read; shop owner can manage
CREATE POLICY "Anyone can view menu items" ON public.menu_items
  FOR SELECT USING (TRUE);
CREATE POLICY "Shop owners can manage menu" ON public.menu_items
  FOR ALL USING (
    auth.uid() = (SELECT owner_id FROM public.shops WHERE id = shop_id)
  );

-- Orders: customers see their own; shop owners see their shop's orders
CREATE POLICY "Customers see own orders" ON public.orders
  FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Shop owners see their orders" ON public.orders
  FOR SELECT USING (
    auth.uid() = (SELECT owner_id FROM public.shops WHERE id = shop_id)
  );
CREATE POLICY "Customers can create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Shop owners can update order status" ON public.orders
  FOR UPDATE USING (
    auth.uid() = (SELECT owner_id FROM public.shops WHERE id = shop_id)
  );

-- Shop applications: users manage their own; admins see all (handled via service role or RLS bypass)
CREATE POLICY "Users can submit and view own application" ON public.shop_applications
  FOR ALL USING (auth.uid() = user_id);
