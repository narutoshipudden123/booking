import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { formatCurrency, formatDate, getStatusColor } from '../utils/helpers';
import { Loading, ErrorMessage } from '../components/Feedback';
import '../styles/Orders.css';

export const OrdersPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [isAuthenticated]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await orderService.getUserOrders(user.id);
      setOrders(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  return (
    <div className="orders-page">
      <h1>📦 My Orders</h1>

      {error && <ErrorMessage message={error} onClose={() => setError('')} />}

      {orders.length === 0 ? (
        <div className="empty-orders">
          <p>You haven't placed any orders yet.</p>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="orders-container">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Order #{order.id}</h3>
                  <p>{formatDate(order.created_at)}</p>
                </div>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {order.status.toUpperCase()}
                </span>
              </div>

              <div className="order-items-preview">
                {order.order_items.slice(0, 3).map((item) => (
                  <p key={item.id}>
                    {item.products.title} (x{item.quantity})
                  </p>
                ))}
                {order.order_items.length > 3 && (
                  <p>+{order.order_items.length - 3} more items</p>
                )}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <strong>Total:</strong>
                  <strong>{formatCurrency(order.total_amount)}</strong>
                </div>
                <button
                  onClick={() => navigate(`/order/${order.id}`)}
                  className="btn-view-details"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
