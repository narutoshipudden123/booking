import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { formatCurrency, formatDate, getStatusColor } from '../utils/helpers';
import { Loading, ErrorMessage } from '../components/Feedback';
import '../styles/Order.css';

export const OrderPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadOrder();
  }, [orderId, isAuthenticated]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await orderService.getOrder(orderId);

      // Verify user owns this order
      if (data.user_id !== user.id) {
        setError('You do not have access to this order');
        return;
      }

      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setCancelling(true);
    try {
      await orderService.cancelOrder(orderId);
      loadOrder();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  if (!order) {
    return (
      <div className="order-page">
        <ErrorMessage message={error || 'Order not found'} />
        <button onClick={() => navigate('/orders')} className="btn-primary">
          Back to Orders
        </button>
      </div>
    );
  }

  const canCancel = order.status !== 'cancelled' && order.status !== 'completed';

  return (
    <div className="order-page">
      <button onClick={() => navigate('/orders')} className="btn-back">
        ← Back to Orders
      </button>

      <h1>Order #{order.id}</h1>

      {error && <ErrorMessage message={error} onClose={() => setError('')} />}

      <div className="order-container">
        <div className="order-header">
          <div className="order-status">
            <span
              className="status-badge"
              style={{ backgroundColor: getStatusColor(order.status) }}
            >
              {order.status.toUpperCase()}
            </span>
            <p>Order Date: {formatDate(order.created_at)}</p>
          </div>

          {canCancel && (
            <button
              onClick={handleCancelOrder}
              className="btn-cancel"
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>

        <div className="order-details">
          <section className="order-items-section">
            <h2>Order Items</h2>
            <table className="order-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.order_items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div
                        onClick={() =>
                          navigate(`/product/${item.product_id}`)
                        }
                        style={{ cursor: 'pointer', color: '#007bff' }}
                      >
                        {item.products.title}
                      </div>
                    </td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="shipping-section">
            <h2>Shipping Address</h2>
            <div className="address-details">
              <p>
                {order.shipping_address.firstName}{' '}
                {order.shipping_address.lastName}
              </p>
              <p>{order.shipping_address.address}</p>
              <p>
                {order.shipping_address.city}, {order.shipping_address.state}{' '}
                {order.shipping_address.zipCode}
              </p>
              <p>{order.shipping_address.phone}</p>
              <p>{order.shipping_address.email}</p>
            </div>
          </section>

          <section className="order-summary">
            <h2>Order Total</h2>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>
                {formatCurrency(
                  order.order_items.reduce(
                    (sum, item) => sum + item.price * item.quantity,
                    0
                  )
                )}
              </span>
            </div>
            <div className="summary-row">
              <span>Tax (8%):</span>
              <span>
                {formatCurrency(
                  order.order_items.reduce(
                    (sum, item) => sum + item.price * item.quantity,
                    0
                  ) * 0.08
                )}
              </span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>{formatCurrency(order.total_amount)}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
