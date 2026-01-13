import { supabase } from './supabaseClient';

export const analyticsService = {
  // Get sales report
  async getSalesReport(startDate, endDate) {
    const { data, error } = await supabase
      .from('orders')
      .select('id, total_amount, status, created_at')
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const report = {
      totalOrders: data.length,
      totalRevenue: data
        .filter((o) => o.status === 'completed' || o.status === 'shipped')
        .reduce((sum, o) => sum + o.total_amount, 0),
      averageOrderValue:
        data.length > 0
          ? data.reduce((sum, o) => sum + o.total_amount, 0) / data.length
          : 0,
      ordersByStatus: {
        pending: data.filter((o) => o.status === 'pending').length,
        processing: data.filter((o) => o.status === 'processing').length,
        shipped: data.filter((o) => o.status === 'shipped').length,
        completed: data.filter((o) => o.status === 'completed').length,
        cancelled: data.filter((o) => o.status === 'cancelled').length,
      },
      dailyRevenue: this._calculateDailyRevenue(data),
    };

    return report;
  },

  // Get user analytics
  async getUserAnalytics(startDate, endDate) {
    const { data: users, error: usersError } = await supabase
      .from('user_profiles')
      .select('id, role, created_at')
      .gte('created_at', startDate)
      .lte('created_at', endDate);

    if (usersError) throw usersError;

    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('user_id, total_amount, status')
      .gte('created_at', startDate)
      .lte('created_at', endDate);

    if (ordersError) throw ordersError;

    const userStats = {};
    const rolesCount = {};

    users.forEach((user) => {
      if (!userStats[user.id]) {
        userStats[user.id] = { orders: 0, spent: 0, role: user.role };
      }
      rolesCount[user.role] = (rolesCount[user.role] || 0) + 1;
    });

    orders.forEach((order) => {
      if (userStats[order.user_id] && order.status === 'completed') {
        userStats[order.user_id].orders += 1;
        userStats[order.user_id].spent += order.total_amount;
      }
    });

    return {
      totalNewUsers: users.length,
      usersByRole: rolesCount,
      topSpenders: Object.entries(userStats)
        .sort((a, b) => b[1].spent - a[1].spent)
        .slice(0, 10)
        .map(([userId, stats]) => ({ userId, ...stats })),
      averageUserSpending:
        users.length > 0
          ? Object.values(userStats).reduce((sum, s) => sum + s.spent, 0) /
            users.length
          : 0,
    };
  },

  // Get product analytics
  async getProductAnalytics() {
    const { data, error } = await supabase
      .from('products')
      .select('id, title, units_sold, stock, price')
      .order('units_sold', { ascending: false });

    if (error) throw error;

    return {
      topSellingProducts: data.slice(0, 10),
      totalProducts: data.length,
      totalUnitsSold: data.reduce((sum, p) => sum + (p.units_sold || 0), 0),
      outOfStockProducts: data.filter((p) => p.stock === 0),
      averageProductPrice:
        data.length > 0
          ? data.reduce((sum, p) => sum + p.price, 0) / data.length
          : 0,
    };
  },

  // Get category performance
  async getCategoryPerformance() {
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, category, units_sold, price');

    if (productsError) throw productsError;

    const categoryStats = {};

    products.forEach((product) => {
      if (!categoryStats[product.category]) {
        categoryStats[product.category] = {
          totalSold: 0,
          productCount: 0,
          revenue: 0,
        };
      }
      categoryStats[product.category].totalSold += product.units_sold || 0;
      categoryStats[product.category].productCount += 1;
      categoryStats[product.category].revenue +=
        (product.units_sold || 0) * product.price;
    });

    return categoryStats;
  },

  _calculateDailyRevenue(orders) {
    const daily = {};
    orders.forEach((order) => {
      const date = new Date(order.created_at).toLocaleDateString();
      if (!daily[date]) daily[date] = 0;
      if (order.status === 'completed' || order.status === 'shipped') {
        daily[date] += order.total_amount;
      }
    });
    return daily;
  },
};
