import React, { useState, useEffect } from 'react';
import { productService } from '../services/productService';
import { useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { Loading } from '../components/Feedback';
import '../styles/Home.css';

export const HomePage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const data = await productService.getFeaturedProducts();
      setFeaturedProducts(data);
    } catch (err) {
      console.error('Error loading featured products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId, quantity) => {
    try {
      await addToCart(productId, quantity);
      alert('Added to cart!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleViewDetails = (productId) => {
    navigate(`/product/${productId}`);
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>📚 Welcome to BookHub</h1>
          <p>Your one-stop destination for books curated for teachers, students, and book enthusiasts.</p>
          <button
            onClick={() => navigate('/products')}
            className="btn-primary"
          >
            Shop Now
          </button>
        </div>
      </section>

      <section className="categories">
        <h2>Browse by Audience</h2>
        <div className="categories-grid">
          <div className="category-card" onClick={() => navigate('/products')}>
            <div className="category-icon">👨‍🏫</div>
            <h3>For Teachers</h3>
            <p>Educational resources and teaching materials</p>
          </div>
          <div className="category-card" onClick={() => navigate('/products')}>
            <div className="category-icon">👨‍🎓</div>
            <h3>For Students</h3>
            <p>Study guides and academic books</p>
          </div>
          <div className="category-card" onClick={() => navigate('/products')}>
            <div className="category-icon">📖</div>
            <h3>For Book Enthusiasts</h3>
            <p>Fiction, non-fiction, and rare editions</p>
          </div>
        </div>
      </section>

      {!loading && featuredProducts.length > 0 && (
        <section className="featured">
          <h2>Featured Books</h2>
          {loading ? (
            <Loading />
          ) : (
            <div className="products-grid">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="features">
        <h2>Why Choose BookHub?</h2>
        <div className="features-grid">
          <div className="feature">
            <span className="feature-icon">✓</span>
            <h3>Wide Selection</h3>
            <p>Thousands of books across all genres</p>
          </div>
          <div className="feature">
            <span className="feature-icon">✓</span>
            <h3>Competitive Prices</h3>
            <p>Best prices on books online</p>
          </div>
          <div className="feature">
            <span className="feature-icon">✓</span>
            <h3>Fast Shipping</h3>
            <p>Quick delivery to your doorstep</p>
          </div>
          <div className="feature">
            <span className="feature-icon">✓</span>
            <h3>Customer Support</h3>
            <p>24/7 support for all your queries</p>
          </div>
        </div>
      </section>
    </div>
  );
};
