import { supabase } from './supabaseClient';

export const cartService = {
  // Add item to cart
  async addToCart(userId, productId, quantity) {
    // Check product availability
    const product = await supabase
      .from('products')
      .select('stock')
      .eq('id', productId)
      .single();

    if (product.error) throw product.error;
    if (!product.data || product.data.stock < quantity) {
      throw new Error('Product not available in requested quantity');
    }

    // Check if item already in cart
    const { data: existingItem } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .single();

    if (existingItem) {
      // Update quantity
      return await this.updateCartItem(
        userId,
        existingItem.id,
        existingItem.quantity + quantity
      );
    }

    // Add new item
    const { data, error } = await supabase
      .from('cart_items')
      .insert([
        {
          user_id: userId,
          product_id: productId,
          quantity,
          added_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return data;
  },

  // Get cart items
  async getCart(userId) {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(*)')
      .eq('user_id', userId);

    if (error) throw error;
    return data;
  },

  // Update cart item quantity
  async updateCartItem(userId, cartItemId, quantity) {
    if (quantity <= 0) {
      return await this.removeCartItem(userId, cartItemId);
    }

    const { data, error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', cartItemId)
      .eq('user_id', userId)
      .select();

    if (error) throw error;
    return data;
  },

  // Remove cart item
  async removeCartItem(userId, cartItemId) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId)
      .eq('user_id', userId);

    if (error) throw error;
  },

  // Clear cart
  async clearCart(userId) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;
  },

  // Calculate cart total
  calculateTotal(cartItems) {
    return cartItems.reduce(
      (total, item) => total + item.products.price * item.quantity,
      0
    );
  },
};
