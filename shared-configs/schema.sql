-- Chhito Mitho Database Schema

-- Custom Types
CREATE TYPE test_role AS ENUM ('customer', 'shop_owner', 'admin');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'approved');
CREATE TYPE order_status_enum AS ENUM ('Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered');

-- Users Table
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  role test_role NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shops Table
CREATE TABLE public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  image TEXT,
  rating NUMERIC(3, 2) DEFAULT 0.0,
  verification_status verification_status_enum DEFAULT 'pending',
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu Items Table
CREATE TABLE public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  image TEXT,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders Table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  subtotal NUMERIC(10, 2) NOT NULL,
  platform_fee NUMERIC(10, 2) NOT NULL DEFAULT 15.00,
  total NUMERIC(10, 2) NOT NULL,
  status order_status_enum DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Note: Enable RLS (Row Level Security) and Policies manually per Supabase standard configurations if needed securely.
