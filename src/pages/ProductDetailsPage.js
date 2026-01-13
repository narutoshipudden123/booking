import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/productService';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Loading, ErrorMessage } from '../components/Feedback';
import '../styles/ProductDetails.css';

export const ProductDetailsPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productService.getProduct(productId);
      setProduct(data);

      const reviewsData = await productService.getProductReviews(productId);
      setReviews(reviewsData || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setAddingToCart(true);
    try {
      await addToCart(productId, quantity);
      setSuccessMessage('Added to cart successfully!');
      setQuantity(1);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  if (!product) {
    return (
      <div className="product-details-container">
        <ErrorMessage message="Product not found" />
        <button onClick={() => navigate('/products')} className="btn-primary">
          Back to Shop
        </button>
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div className="product-details-container">
      <button onClick={() => navigate('/products')} className="btn-back">
        ← Back to Shop
      </button>

      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="product-details">
        <div className="product-image-section">
          {product.image_url ? (
            <img src={product.image_url} alt={product.title} />
          ) : (
            <div className="no-image">No Image Available</div>
          )}
        </div>

        <div className="product-info-section">
          <h1>{product.title}</h1>

          {product.author && <p className="author">by {product.author}</p>}

          <div className="price-section">
            <span className="price">{formatCurrency(product.price)}</span>
            {product.original_price && (
              <span className="original-price">
                {formatCurrency(product.original_price)}
              </span>
            )}
          </div>

          <div className="rating">
            <span className="stars">⭐ {product.rating || 4}/5</span>
            <span className="reviews-count">
              ({product.reviews_count || 0} reviews)
            </span>
          </div>

          <div className="availability">
            {inStock ? (
              <span className="in-stock">
                ✓ In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="out-of-stock">Out of Stock</span>
            )}
          </div>

          <div className="description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          {product.category && (
            <div className="category">
              <strong>Category:</strong> {product.category}
            </div>
          )}

          {product.isbn && (
            <div className="isbn">
              <strong>ISBN:</strong> {product.isbn}
            </div>
          )}

          {inStock && (
            <div className="cart-section">
              <div className="quantity-selector">
                <label>Quantity:</label>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.min(parseInt(e.target.value) || 1, product.stock)
                    )
                  }
                />
              </div>

              <button
                className="btn-add-to-cart"
                onClick={handleAddToCart}
                disabled={addingToCart}
              >
                {addingToCart ? 'Adding to Cart...' : 'Add to Cart'}
              </button>
            </div>
          )}
        </div>
      </div>

      {reviews.length > 0 && (
        <div className="reviews-section">
          <h2>Customer Reviews</h2>
          <div className="reviews-list">
            {reviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <strong>{review.user_profiles?.full_name || 'Anonymous'}</strong>
                  <span className="rating">{'⭐'.repeat(review.rating)}</span>
                </div>
                <p className="review-comment">{review.comment}</p>
                <p className="review-date">
                  {formatDate(review.created_at)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
