import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowLeft, ShoppingCart, Package, Minus, Plus } from 'lucide-react';
import './ProductDetail.css';
import { productAPI } from '../utils/api';
import Modal from '../components/Modal';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { addToCartWithQuantity } = useCart();

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    setError(null);
    try {
      const productData = await productAPI.getById(id);
      if (productData) {
        // Normalize the product data to ensure consistent structure
        const normalizedProduct = {
          id: productData._id,
          _id: productData._id,
          name: productData.name,
          description: productData.description,
          price: productData.price,
          stock: productData.stock,
          image: productData.imageurl || productData.image,
          imageurl: productData.imageurl || productData.image,
          createdAt: productData.createdAt
        };
        setProduct(normalizedProduct);
      } else {
        setError('Product not found');
      }
    } catch (err) {
      console.error('Failed to load product:', err);
      setError('Failed to load product details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0 || quantity > product.stock) {
      return;
    }

    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert('Please sign in to add items to cart');
      navigate('/signin');
      return;
    }

    try {
      await addToCartWithQuantity(product, quantity);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Add to cart error:', err);
      if (err.code === 'LOGIN_REQUIRED') {
        alert('Please sign in to add items to cart');
        navigate('/signin');
      } else {
        alert('Failed to add product to cart. Please try again.');
      }
    }
  };

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container">
        <div className="product-not-found">
          <Package size={48} />
          <h2>Product Not Found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="product-detail">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/products" className="breadcrumb-link">
              <ArrowLeft size={16} />
              Back to Products
            </Link>
          </div>

          <div className="product-detail-content">
            <div className="product-image-section">
              <div className="product-main-image">
                <img src={product.imageurl || product.image} alt={product.name} />
                {product.stock === 0 && (
                  <div className="out-of-stock-overlay">
                    Out of Stock
                  </div>
                )}
              </div>
            </div>

            <div className="product-info-section">
              <div className="product-header">
                <h1 className="product-title">{product.name}</h1>
                <div className="product-price">${product.price}</div>
              </div>

              <div className="product-meta">
                <div className="stock-info">
                  <span className={`stock-badge ${product.stock === 0 ? 'out-of-stock' : product.stock < 10 ? 'low-stock' : 'in-stock'}`}>
                    {product.stock === 0 ? 'Out of Stock' : 
                     product.stock < 10 ? `Only ${product.stock} left` : 
                     'In Stock'}
                  </span>
                </div>
              </div>

              <div className="product-description">
                <h3>Product Description</h3>
                <p>{product.description}</p>
              </div>

              {product.stock > 0 && (
                <div className="product-actions">
                  <div className="quantity-selector">
                    <label>Quantity:</label>
                    <div className="quantity-controls">
                      <button
                        onClick={() => handleQuantityChange(-1)}
                        disabled={quantity <= 1}
                        className="quantity-btn"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="quantity-display">{quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(1)}
                        disabled={quantity >= product.stock}
                        className="quantity-btn"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="action-buttons">
                    <button
                      onClick={handleAddToCart}
                      className="btn btn-primary add-to-cart-btn"
                    >
                      <ShoppingCart size={16} />
                      Add to Cart - ${(product.price * quantity).toFixed(2)}
                    </button>
                    
                    <Link to="/products" className="btn btn-secondary">
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              )}

              {product.stock === 0 && (
                <div className="out-of-stock-section">
                  <p>This product is currently out of stock.</p>
                  <Link to="/products" className="btn btn-secondary">
                    Browse Other Products
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Additional Product Info */}
          <div className="product-additional-info">
            <div className="info-grid">
              <div className="info-card">
                <h4>Product Details</h4>
                <ul>
                  <li><strong>ID:</strong> {product._id}</li>
                  <li><strong>Stock:</strong> {product.stock} units</li>
                  <li><strong>Added:</strong> {new Date(product.createdAt).toLocaleDateString()}</li>
                </ul>
              </div>
              
              <div className="info-card">
                <h4>Delivery Information</h4>
                <ul>
                  <li>Free shipping on orders over $50</li>
                  <li>Standard delivery: 3-5 business days</li>
                  <li>Express delivery: 1-2 business days</li>
                </ul>
              </div>
              
              <div className="info-card">
                <h4>Return Policy</h4>
                <ul>
                  <li>30-day return policy</li>
                  <li>Free returns on defective items</li>
                  <li>Original packaging required</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Added to Cart!"
        message={`${quantity} x ${product.name} has been added to your cart successfully.`}
        type="success"
        confirmText="View Cart"
        cancelText="Continue Shopping"
        onConfirm={() => {
          setShowSuccessModal(false);
          navigate('/cart');
        }}
        onCancel={() => setShowSuccessModal(false)}
        showCancel={true}
      />
    </>
  );
};

export default ProductDetail;