# BookHub - Quick Reference Guide

## 🚀 Quick Start (5 minutes)

```bash
# 1. Navigate to project
cd booking-app

# 2. Install dependencies
npm install

# 3. Create .env.local with Supabase credentials
echo "REACT_APP_SUPABASE_URL=https://your-project.supabase.co" > .env.local
echo "REACT_APP_SUPABASE_ANON_KEY=your-key" >> .env.local

# 4. Start the app
npm start
```

## 📋 Core Features at a Glance

| Feature | File | Status |
|---------|------|--------|
| User Auth | `services/authService.js` | ✅ |
| Products | `services/productService.js` | ✅ |
| Shopping Cart | `services/cartService.js` | ✅ |
| Orders | `services/orderService.js` | ✅ |
| Inventory | `services/inventoryService.js` | ✅ |
| Analytics | `services/analyticsService.js` | ✅ |
| Payments | `services/paymentService.js` | ⚙️ |

## 🎯 User Roles

```javascript
- teacher          // For educational professionals
- student          // For learners
- book_enthusiast  // For hobby readers
```

## 📱 Page Routes

| Route | Purpose |
|-------|---------|
| `/` | Home page with featured books |
| `/login` | User login |
| `/signup` | User registration |
| `/products` | Browse all books |
| `/product/:id` | Product details |
| `/cart` | Shopping cart |
| `/checkout` | Order checkout |
| `/orders` | Order history |
| `/order/:id` | Order details |
| `/profile` | User profile |

## 🔗 API Methods Quick Reference

### Authentication
```javascript
// Signup
await authService.signup(email, password, fullName, role)

// Login
await authService.login(email, password)

// Get current user
const user = await authService.getCurrentUser()

// Get user profile
const profile = await authService.getUserProfile(userId)
```

### Products
```javascript
// Get all products with filters
const products = await productService.getProducts({
  category: 'Fiction',
  search: 'great gatsby',
  minPrice: 5,
  maxPrice: 20,
  role: 'student'
})

// Get single product
const product = await productService.getProduct(productId)

// Search
const results = await productService.searchProducts('mystery')
```

### Cart
```javascript
// Add to cart
await cartService.addToCart(userId, productId, quantity)

// Get cart
const cart = await cartService.getCart(userId)

// Update quantity
await cartService.updateCartItem(userId, cartItemId, newQuantity)

// Calculate total
const total = cartService.calculateTotal(cartItems)
```

### Orders
```javascript
// Create order
const order = await orderService.createOrder(
  userId,
  items,
  totalAmount,
  shippingAddress,
  paymentMethod
)

// Get user orders
const orders = await orderService.getUserOrders(userId)

// Get order details
const order = await orderService.getOrder(orderId)

// Update status
await orderService.updateOrderStatus(orderId, 'shipped')

// Cancel order
await orderService.cancelOrder(orderId)
```

## 🗄️ Database Quick Reference

### Products Table Columns
```
id, title, description, author, category, price, 
original_price, image_url, isbn, stock, units_sold, 
rating, reviews_count, is_featured, target_roles, 
created_at, updated_at
```

### Orders Status Values
```
'pending'     → Order created, awaiting processing
'processing'  → Being prepared for shipment
'shipped'     → On the way to customer
'completed'   → Delivered
'cancelled'   → Order cancelled
```

### User Roles
```
'teacher'         → 👨‍🏫 Educational professional
'student'         → 👨‍🎓 Learner
'book_enthusiast' → 📖 Hobby reader
```

## 🎨 CSS Variables

```css
--primary-color: #2563eb
--secondary-color: #1e40af
--success-color: #10b981
--error-color: #ef4444
--warning-color: #f59e0b
--text-dark: #1f2937
--text-light: #6b7280
--bg-light: #f9fafb
--border-color: #e5e7eb
```

## 🚨 Common Errors & Fixes

### Error: "Cannot read properties of undefined (reading 'id')"
**Fix:** Ensure Supabase credentials are correct in `.env.local`

### Error: "user is not defined"
**Fix:** Wrap component with `<AuthProvider>` or use `useAuth()` hook

### Error: "Products not loading"
**Fix:** Check database tables exist and have data

### Error: "Failed to add to cart"
**Fix:** Ensure product stock > 0 and user is authenticated

## 📊 Analytics Functions

```javascript
// Sales report
const report = await analyticsService.getSalesReport(startDate, endDate)
// Returns: totalOrders, totalRevenue, averageOrderValue, dailyRevenue

// User analytics
const userStats = await analyticsService.getUserAnalytics(startDate, endDate)
// Returns: totalNewUsers, usersByRole, topSpenders, averageUserSpending

// Product analytics
const productStats = await analyticsService.getProductAnalytics()
// Returns: topSellingProducts, totalProducts, outOfStockProducts

// Category performance
const categoryPerf = await analyticsService.getCategoryPerformance()
// Returns: sales by category
```

## 🔐 Security Checklist

- [ ] Use HTTPS in production
- [ ] Enable Supabase Row Level Security (RLS)
- [ ] Validate all user inputs
- [ ] Never expose sensitive keys in client code
- [ ] Implement rate limiting on API
- [ ] Use CORS properly
- [ ] Hash sensitive data server-side
- [ ] Keep dependencies updated

## 📦 Project Dependencies

```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "react-router-dom": "^6.x",
  "@supabase/supabase-js": "^2.x",
  "axios": "^1.x"
}
```

## 🧪 Quick Test Scenarios

### Scenario 1: Complete Purchase
1. Sign up as "student"
2. Search for a book
3. View product details
4. Add to cart
5. Go to checkout
6. Complete order
7. View in order history

### Scenario 2: Inventory Check
```javascript
const inStock = await inventoryService.checkStock(productId, quantity)
const inventory = await inventoryService.getInventory(productId)
```

### Scenario 3: User Analytics
```javascript
const analytics = await analyticsService.getUserAnalytics(
  new Date('2024-01-01'),
  new Date('2024-01-31')
)
console.log(analytics.usersByRole)
```

## 📈 Performance Tips

1. **Lazy load images** in ProductCard component
2. **Implement pagination** for large product lists
3. **Cache product data** with React Query or SWR
4. **Code split pages** with React.lazy()
5. **Optimize database queries** with proper indexes
6. **Use Supabase caching** headers

## 🔗 Component Hierarchy

```
<App>
  ├─ <AuthProvider>
  │  └─ <CartProvider>
  │     ├─ <Navigation />
  │     ├─ <Routes>
  │     │  ├─ <HomePage />
  │     │  ├─ <LoginPage />
  │     │  ├─ <ProductsPage />
  │     │  ├─ <CartPage />
  │     │  ├─ <CheckoutPage />
  │     │  ├─ <OrdersPage />
  │     │  └─ ...
  │     └─ <Footer />
```

## 💡 Useful Hooks

```javascript
import { useAuth } from './context/AuthContext'
import { useCart } from './context/CartContext'
import { useNavigate } from 'react-router-dom'
import { useParams } from 'react-router-dom'

// Usage
const { user, isAuthenticated, login, logout } = useAuth()
const { cartItems, cartTotal, addToCart } = useCart()
const navigate = useNavigate()
const { productId } = useParams()
```

## 🎯 Next Steps for Enhancement

1. **Payment Integration**
   - Complete Stripe integration
   - Implement PayPal support

2. **Admin Dashboard**
   - Order management interface
   - Inventory management
   - Analytics visualization

3. **Additional Features**
   - User wishlist
   - Book recommendations
   - Email notifications
   - Advanced search filters

4. **Performance**
   - Image optimization
   - Database indexing
   - Caching strategy

## 📞 Support Resources

- Supabase Docs: https://supabase.com/docs
- React Docs: https://react.dev
- React Router: https://reactrouter.com
- Project README: `README.md`
- Setup Guide: `SETUP_GUIDE.md`
- Full Docs: `PROJECT_DOCUMENTATION.md`

---

**Version:** 1.0.0
**Last Updated:** January 2024
**Status:** Ready for Development ✅
