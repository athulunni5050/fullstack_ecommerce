import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Star, Shield, Truck, ArrowRight, ShoppingCart } from 'lucide-react';
import './Home.css';

// Featured Products Component
const FeaturedProducts = ({ isAuthenticated }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    // Load featured products (first 6 products)
    setTimeout(() => {
      const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
      setProducts(allProducts.slice(0, 6)); 
      setLoading(false);
    }, 500);
  }, []);

  const handleAddToCart = (product) => {
    if (product.stock > 0) {
      addToCart(product);
    }
  };

  if (loading) {
    return (
      <div className="featured-loading">
        <div className="loading"></div>
        <p>Loading featured products...</p>
      </div>
    );
  }

  return (
    <div className="featured-products-grid">
      {products.map((product) => (
        <div key={product.id} className="featured-product-card">
          <div className="featured-product-image">
            <img src={product.image} alt={product.name} />
            {product.stock === 0 && (
              <div className="featured-out-of-stock-overlay">Out of Stock</div>
            )}
          </div>
          
          <div className="featured-product-info">
            <h3 className="featured-product-name">
              {isAuthenticated ? (
                <Link to={`/product/${product.id}`}>{product.name}</Link>
              ) : (
                product.name
              )}
            </h3>
            <p className="featured-product-description">
              {product.description.substring(0, 80)}...
            </p>
            <div className="featured-product-meta">
              <span className="featured-product-price">${product.price}</span>
              <span className={`featured-product-stock ${product.stock === 0 ? 'out-of-stock' : ''}`}>
                {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
              </span>
            </div>
            
            <div className="featured-product-actions">
              {isAuthenticated ? (
                <>
                  <Link to={`/product/${product.id}`} className="btn btn-secondary">
                    View Details
                  </Link>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="btn btn-primary featured-add-to-cart-btn"
                  >
                    <ShoppingCart size={14} />
                    Add to Cart
                  </button>
                </>
              ) : (
                <div className="featured-auth-prompt">
                  <Link to="/signin" className="btn btn-primary">
                    Sign in to Buy
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      
      <div className="view-all-products">
        {isAuthenticated ? (
          <Link to="/products" className="btn btn-primary view-all-btn">
            View All Products
            <ArrowRight size={16} />
          </Link>
        ) : (
          <div className="view-all-auth-prompt">
            <p>Want to see more products?</p>
            <Link to="/signin" className="btn btn-primary view-all-btn">
              Sign In to Browse All
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>
                Welcome to <span className="brand-highlight">ShopProduct</span>
              </h1>
              <p className="hero-description">
                Discover amazing products at unbeatable prices. Your one-stop destination 
                for all your shopping needs with a seamless and delightful experience.
              </p>
              
              {isAuthenticated ? (
                <div className="hero-actions">
                  <Link to="/products" className="btn btn-primary hero-btn">
                    <ShoppingBag size={20} />
                    Browse Products
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/add-product" className="btn btn-secondary hero-btn">
                    Add New Product
                  </Link>
                </div>
              ) : (
                <div className="hero-actions">
                  <Link to="/signup" className="btn btn-primary hero-btn">
                    Get Started
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/signin" className="btn btn-secondary hero-btn">
                    Sign In
                  </Link>
                </div>
              )}
            </div>
            
            <div className="hero-image">
              <div className="hero-card">
                <ShoppingBag className="hero-icon" size={120} />
                <div className="floating-elements">
                  <div className="floating-element" style={{top: '20%', left: '10%'}}>
                    <Star size={24} />
                  </div>
                  <div className="floating-element" style={{top: '60%', right: '15%'}}>
                    <Shield size={20} />
                  </div>
                  <div className="floating-element" style={{bottom: '20%', left: '20%'}}>
                    <Truck size={28} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-products">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <p>Discover our most popular items</p>
          </div>
          
          <FeaturedProducts isAuthenticated={isAuthenticated} />
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="cta">
          <div className="container">
            <div className="cta-content">
              <h2>Ready to Start Shopping?</h2>
              <p>Join thousands of satisfied customers and experience the ShopProduct difference today.</p>
              <div className="cta-actions">
                <Link to="/signup" className="btn btn-primary cta-btn">
                  Create Free Account
                </Link>
                <Link to="/signin" className="cta-link">
                  Already have an account? Sign in →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;