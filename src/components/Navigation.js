import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../styles/Navigation.css';

export const Navigation = () => {
  const { user, userProfile, logout, isAuthenticated } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      alert('Error logging out: ' + err.message);
    }
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          📚 BookHub
        </Link>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className={`nav-link ${isActive('/')}`}>
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/products" className={`nav-link ${isActive('/products')}`}>
              Shop
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/cart" className={`nav-link cart-link ${isActive('/cart')}`}>
              🛒 Cart {itemCount > 0 && <span className="badge">{itemCount}</span>}
            </Link>
          </li>

          {isAuthenticated ? (
            <>
              <li className="nav-item">
                <Link to="/orders" className={`nav-link ${isActive('/orders')}`}>
                  Orders
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/profile" className={`nav-link ${isActive('/profile')}`}>
                  👤 Profile
                </Link>
              </li>
              <li className="nav-item">
                <button className="nav-link logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className={`nav-link ${isActive('/login')}`}>
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/signup" className={`nav-link signup-btn ${isActive('/signup')}`}>
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};
