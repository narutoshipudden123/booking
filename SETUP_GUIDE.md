# BookHub Setup Guide

## Quick Start

### Step 1: Install Dependencies
```bash
cd booking-app
npm install
```

### Step 2: Setup Supabase Database

1. Go to https://supabase.com and create a new project
2. Once created, get your credentials from Settings > API

3. Execute the following SQL in Supabase SQL Editor to create tables:

```sql
-- Create user_profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  phone TEXT,
  bio TEXT,
  role TEXT CHECK (role IN ('teacher', 'student', 'book_enthusiast')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  author TEXT,
  category TEXT,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  image_url TEXT,
  isbn TEXT UNIQUE,
  stock INTEGER DEFAULT 0,
  units_sold INTEGER DEFAULT 0,
  rating DECIMAL(3, 2),
  reviews_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  target_roles TEXT[] DEFAULT ARRAY['teacher', 'student', 'book_enthusiast'],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create cart_items table
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  added_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Create orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10, 2),
  shipping_address JSONB,
  payment_method TEXT,
  status TEXT CHECK (status IN ('pending', 'processing', 'shipped', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER,
  price DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create product_reviews table
CREATE TABLE product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create inventory_logs table
CREATE TABLE inventory_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity_changed INTEGER,
  reason TEXT,
  new_stock INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Step 3: Configure Environment Variables

Create `.env.local` in the project root:

```
REACT_APP_SUPABASE_URL=your-supabase-url-here
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
REACT_APP_API_URL=http://localhost:3001
```

Get these values from:
- Supabase Dashboard > Settings > API
- Copy the "URL" and "anon" public key

### Step 4: Start Development Server

```bash
npm start
```

The app will open at http://localhost:3000

## Features Included

✅ **User Authentication**
- Role-based signup (Teacher, Student, Book Enthusiast)
- Secure login/logout
- Profile management

✅ **Product Management**
- Browse and search books
- Filter by category and price
- Detailed product pages
- Reviews system

✅ **Shopping Cart**
- Add/remove items
- Update quantities
- Persistent storage

✅ **Checkout & Orders**
- Multi-step checkout
- Order history
- Order tracking
- Order status updates

✅ **Inventory Management**
- Real-time stock tracking
- Low stock alerts
- Inventory logs

✅ **Analytics & Reporting**
- Sales reports
- User analytics
- Product performance

## File Structure Overview

```
src/
├── components/         # Reusable UI components
├── pages/             # Full page components
├── services/          # API services (Supabase)
├── context/           # React Context (Auth & Cart)
├── utils/             # Helper functions
├── styles/            # CSS files
└── App.js             # Main app component
```

## Running in Production

1. Build the app:
```bash
npm run build
```

2. Deploy to Vercel, Netlify, or your preferred host

3. Update `.env.local` with production Supabase credentials

## Adding Sample Data

Use Supabase Dashboard to insert sample products:

```sql
INSERT INTO products (title, author, category, price, description, stock, is_featured)
VALUES 
  ('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 9.99, 'A classic American novel', 50, TRUE),
  ('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 8.99, 'A gripping tale of racial injustice', 45, TRUE),
  ('1984', 'George Orwell', 'Fiction', 10.99, 'A dystopian novel', 40, TRUE);
```

## Common Issues & Solutions

### Issue: "Cannot read properties of undefined"
**Solution**: Ensure Supabase credentials are correctly set in `.env.local`

### Issue: Products not loading
**Solution**: Check that tables are created in Supabase and have data

### Issue: Authentication not working
**Solution**: Enable "Email" auth provider in Supabase > Authentication > Providers

## Support

For detailed API documentation, check the README.md file.

## Next Steps

1. Add payment gateway integration (Stripe/PayPal)
2. Setup email notifications
3. Create admin dashboard
4. Add advanced analytics
5. Implement wishlist feature
