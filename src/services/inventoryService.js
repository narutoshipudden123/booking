import { supabase } from './supabaseClient';

export const inventoryService = {
  // Get inventory for product
  async getInventory(productId) {
    const { data, error } = await supabase
      .from('products')
      .select('id, title, stock, units_sold')
      .eq('id', productId)
      .single();

    if (error) throw error;
    return data;
  },

  // Check stock availability
  async checkStock(productId, quantity) {
    const inventory = await this.getInventory(productId);
    return inventory.stock >= quantity;
  },

  // Get low stock products (admin)
  async getLowStockProducts(threshold = 10) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .lte('stock', threshold)
      .order('stock', { ascending: true });

    if (error) throw error;
    return data;
  },

  // Update stock (admin)
  async updateStock(productId, quantity, reason = 'adjustment') {
    const product = await this.getInventory(productId);
    const newStock = product.stock + quantity;

    const { data: updateData, error: updateError } = await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', productId)
      .select();

    if (updateError) throw updateError;

    // Log inventory adjustment
    await supabase.from('inventory_logs').insert([
      {
        product_id: productId,
        quantity_changed: quantity,
        reason,
        new_stock: newStock,
        created_at: new Date().toISOString(),
      },
    ]);

    return updateData;
  },

  // Get inventory history
  async getInventoryHistory(productId) {
    const { data, error } = await supabase
      .from('inventory_logs')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return data;
  },

  // Get inventory summary
  async getInventorySummary() {
    const { data, error } = await supabase
      .from('products')
      .select('id, title, stock, units_sold');

    if (error) throw error;

    const summary = {
      totalProducts: data.length,
      totalStock: data.reduce((sum, p) => sum + p.stock, 0),
      totalUnitsSold: data.reduce((sum, p) => sum + (p.units_sold || 0), 0),
      lowStockCount: data.filter((p) => p.stock <= 10).length,
      outOfStock: data.filter((p) => p.stock === 0).length,
    };

    return summary;
  },
};
