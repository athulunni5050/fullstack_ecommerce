import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, User, LogOut, Package, Plus, List } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();

  
  const { getTotalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <Package className="navbar-brand-icon" />
            ShopProduct
          </Link>

          <div className="navbar-nav">
            {isAuthenticated ? (
              <>
                <Link to="/products" className="nav-link">
                  Products
                </Link>
                <Link to="/add-product" className="nav-link">
                  <Plus size={16} />
                  Add Product
                </Link>
                <Link to="/cart" className="nav-link cart-link">
                  <ShoppingCart size={16} />
                  Cart
                  {getTotalItems() > 0 && (
                    <span className="cart-badge">{getTotalItems()}</span>
                  )}
                </Link>
                <Link to="/orders" className="nav-link">
                  <List size={16} />
                  Orders
                </Link>
                <div className="nav-user">
                  <User size={16} />
                  <span>{user.name}</span>
                  <button onClick={handleLogout} className="logout-btn">
                    <LogOut size={16} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/signin" className="nav-link">
                  Sign In
                </Link>
                <Link to="/signup" className="nav-link btn btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;