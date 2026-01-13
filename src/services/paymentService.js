import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const paymentService = {
  // Process payment with Stripe
  async processPayment(amount, paymentMethodId, description) {
    try {
      const response = await axios.post(`${API_URL}/api/payment/process`, {
        amount,
        paymentMethodId,
        description,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Verify payment
  async verifyPayment(paymentIntentId) {
    try {
      const response = await axios.get(`${API_URL}/api/payment/verify/${paymentIntentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create payment intent
  async createPaymentIntent(amount, description) {
    try {
      const response = await axios.post(`${API_URL}/api/payment/intent`, {
        amount,
        description,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get payment history
  async getPaymentHistory(userId) {
    try {
      const response = await axios.get(`${API_URL}/api/payment/history/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};
