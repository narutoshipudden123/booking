import { supabase } from './supabaseClient';

export const productService = {
  // Get all products with filters
  async getProducts(filters = {}) {
    let query = supabase.from('products').select('*');

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    if (filters.search) {
      query = query.ilike('title', `%${filters.search}%`);
    }

    if (filters.minPrice !== undefined) {
      query = query.gte('price', filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      query = query.lte('price', filters.maxPrice);
    }

    if (filters.role) {
      query = query.contains('target_roles', [filters.role]);
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get single product
  async getProduct(productId) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (error) throw error;
    return data;
  },

  // Search products
  async searchProducts(searchTerm) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,author.ilike.%${searchTerm}%`)
      .limit(50);

    if (error) throw error;
    return data;
  },

  // Get featured products
  async getFeaturedProducts(limit = 8) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_featured', true)
      .limit(limit);

    if (error) throw error;
    return data;
  },

  // Get product categories
  async getCategories() {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .distinct()
      .limit(50);

    if (error) throw error;
    return data.map((item) => item.category).filter(Boolean);
  },

  // Add product review
  async addReview(productId, userId, rating, comment) {
    const { data, error } = await supabase
      .from('product_reviews')
      .insert([
        {
          product_id: productId,
          user_id: userId,
          rating,
          comment,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return data;
  },

  // Get product reviews
  async getProductReviews(productId) {
    const { data, error } = await supabase
      .from('product_reviews')
      .select('*, user_profiles(full_name)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },
};
