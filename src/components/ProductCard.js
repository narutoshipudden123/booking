import React, { useState } from 'react';
import { formatCurrency } from '../utils/helpers';
import '../styles/ProductCard.css';

export const ProductCard = ({ product, onAddToCart, onViewDetails }) => {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      await onAddToCart(product.id, quantity);
      setQuantity(1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const inStock = product.stock > 0;

  return (
    <div className="product-card">
      <div className="product-image">
        {product.image_url ? (
          <img src={product.image_url} alt={product.title} />
        ) : (
          <div className="no-image">No Image</div>
        )}
        {!inStock && <div className="out-of-stock-badge">Out of Stock</div>}
      </div>

      <div className="product-info">
        <h3 className="product-title">{product.title}</h3>

        {product.author && <p className="product-author">by {product.author}</p>}

        {product.category && <p className="product-category">{product.category}</p>}

        <p className="product-description">
          {product.description?.substring(0, 100)}...
        </p>

        <div className="product-price">
          <span className="current-price">{formatCurrency(product.price)}</span>
          {product.original_price && (
            <span className="original-price">
              {formatCurrency(product.original_price)}
            </span>
          )}
        </div>

        <div className="product-rating">
          {'⭐'.repeat(Math.round(product.rating || 4))} ({product.reviews_count || 0})
        </div>

        <div className="product-actions">
          <button
            className="btn-details"
            onClick={() => onViewDetails(product.id)}
          >
            View Details
          </button>

          {inStock ? (
            <div className="add-to-cart-section">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.min(parseInt(e.target.value) || 1, product.stock))}
                className="quantity-input"
              />
              <button
                className="btn-add-cart"
                onClick={handleAddToCart}
                disabled={isAdding}
              >
                {isAdding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          ) : (
            <button className="btn-out-of-stock" disabled>
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
