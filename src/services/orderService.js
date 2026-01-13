import { supabase } from './supabaseClient';

export const orderService = {
  // Create order
  async createOrder(userId, items, totalAmount, shippingAddress, paymentMethod) {
    // Create order
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: userId,
          total_amount: totalAmount,
          shipping_address: shippingAddress,
          payment_method: paymentMethod,
          status: 'pending',
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (orderError) throw orderError;

    const order = orderData[0];

    // Create order items
    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_id: item.products.id,
      quantity: item.quantity,
      price: item.products.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // Update inventory
    for (const item of items) {
      await supabase
        .from('products')
        .update({
          stock: item.products.stock - item.quantity,
          units_sold: (item.products.units_sold || 0) + item.quantity,
        })
        .eq('id', item.products.id);
    }

    return order;
  },

  // Get user orders
  async getUserOrders(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get order details
  async getOrder(orderId) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return data;
  },

  // Update order status
  async updateOrderStatus(orderId, status) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select();

    if (error) throw error;
    return data;
  },

  // Cancel order
  async cancelOrder(orderId) {
    const order = await this.getOrder(orderId);

    if (order.status === 'completed' || order.status === 'shipped') {
      throw new Error('Cannot cancel completed or shipped orders');
    }

    // Restore inventory
    for (const item of order.order_items) {
      await supabase
        .from('products')
        .update({
          stock: item.products.stock + item.quantity,
        })
        .eq('id', item.products.id);
    }

    return await this.updateOrderStatus(orderId, 'cancelled');
  },

  // Get all orders (admin)
  async getAllOrders(filters = {}) {
    let query = supabase.from('orders').select('*, order_items(*, products(*)), user_profiles(*)');

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },
};
