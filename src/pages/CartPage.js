import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/helpers';
import { Loading, ErrorMessage } from '../components/Feedback';
import '../styles/Cart.css';

export const CartPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cartItems, cartTotal, removeFromCart, updateCartItem, loading, error } = useCart();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (loading) return <Loading fullScreen />;

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h1>🛒 Shopping Cart</h1>
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>🛒 Shopping Cart</h1>

      {error && <ErrorMessage message={error} onClose={() => {}} />}

      <div className="cart-container">
        <div className="cart-items">
          <table className="cart-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div
                      className="product-name"
                      onClick={() =>
                        navigate(`/product/${item.product_id}`)
                      }
                      style={{ cursor: 'pointer' }}
                    >
                      {item.products.title}
                      {item.products.author && (
                        <p className="author">by {item.products.author}</p>
                      )}
                    </div>
                  </td>
                  <td>{formatCurrency(item.products.price)}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      max={item.products.stock}
                      value={item.quantity}
                      onChange={(e) =>
                        updateCartItem(item.id, parseInt(e.target.value) || 1)
                      }
                      className="quantity-input"
                    />
                  </td>
                  <td>
                    {formatCurrency(item.products.price * item.quantity)}
                  </td>
                  <td>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="btn-remove"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatCurrency(cartTotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>{formatCurrency(0)}</span>
          </div>
          <div className="summary-row">
            <span>Tax:</span>
            <span>{formatCurrency(cartTotal * 0.08)}</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>{formatCurrency(cartTotal * 1.08)}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn-checkout"
          >
            Proceed to Checkout
          </button>

          <button
            onClick={() => navigate('/products')}
            className="btn-continue-shopping"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};
