import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { Loading, ErrorMessage } from '../components/Feedback';
import '../styles/Products.css';

// User type categories
const USER_TYPES = [
  { id: 'teacher', label: '👨‍🏫 For Teachers', icon: '📚' },
  { id: 'student', label: '👨‍🎓 For Students', icon: '📖' },
  { id: 'book_enthusiast', label: '📖 For Book Enthusiasts', icon: '✨' },
];

export const ProductsPage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedUserType, setSelectedUserType] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, selectedCategory, selectedUserType, priceRange]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productService.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await productService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Error loading categories:', err);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.author?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (selectedUserType) {
      filtered = filtered.filter((p) => 
        p.target_roles && p.target_roles.includes(selectedUserType)
      );
    }

    filtered = filtered.filter(
      (p) => p.price >= priceRange.min && p.price <= priceRange.max
    );

    setFilteredProducts(filtered);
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

  if (loading) return <Loading fullScreen />;

  return (
    <div className="products-page">
      <h1>📚 Shop Books</h1>

      {error && <ErrorMessage message={error} onClose={() => setError('')} />}

      <div className="products-container">
        <aside className="filters-sidebar">
          <div className="filter-section">
            <h3>👥 For User Type</h3>
            <div className="user-type-buttons">
              <button
                className={`user-type-btn ${selectedUserType === '' ? 'active' : ''}`}
                onClick={() => setSelectedUserType('')}
              >
                All Users
              </button>
              {USER_TYPES.map((type) => (
                <button
                  key={type.id}
                  className={`user-type-btn ${selectedUserType === type.id ? 'active' : ''}`}
                  onClick={() => setSelectedUserType(type.id)}
                  title={type.label}
                >
                  {type.icon}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h3>Search</h3>
            <input
              type="text"
              placeholder="Search books..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-section">
            <h3>Category</h3>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-select"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <h3>Price Range</h3>
            <div className="price-inputs">
              <input
                type="number"
                min="0"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, min: parseFloat(e.target.value) })
                }
                placeholder="Min"
              />
              <input
                type="number"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, max: parseFloat(e.target.value) })
                }
                placeholder="Max"
              />
            </div>
            <p className="price-range-display">
              ${priceRange.min.toFixed(2)} - ${priceRange.max.toFixed(2)}
            </p>
          </div>
        </aside>

        <main className="products-main">
          <div className="products-header">
            <p className="product-count">
              Showing {filteredProducts.length} book(s)
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="no-products">
              <p>No books found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                  setPriceRange({ min: 0, max: 1000 });
                }}
                className="btn-reset"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
