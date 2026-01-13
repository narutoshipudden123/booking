import React, { createContext, useState, useContext, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load cart when user changes
  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const items = await cartService.getCart(user.id);
      setCartItems(items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity) => {
    try {
      setError(null);
      await cartService.addToCart(user.id, productId, quantity);
      await loadCart();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateCartItem = async (cartItemId, quantity) => {
    try {
      setError(null);
      await cartService.updateCartItem(user.id, cartItemId, quantity);
      await loadCart();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      setError(null);
      await cartService.removeCartItem(user.id, cartItemId);
      await loadCart();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const clearCart = async () => {
    try {
      setError(null);
      await cartService.clearCart(user.id);
      setCartItems([]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const cartTotal = cartService.calculateTotal(cartItems);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartTotal,
        itemCount,
        loading,
        error,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
