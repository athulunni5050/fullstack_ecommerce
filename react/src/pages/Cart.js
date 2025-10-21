import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { ShoppingCart, ArrowLeft, Plus, Minus, Trash2, Package } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { checkoutAPI, productAPI } from '../utils/api';
import Modal from '../components/Modal';

const Cart = () => {
  const { items, getTotalItems, getTotalPrice, updateQuantity, removeFromCart, clearCart, loading } = useCart();
  const navigate = useNavigate();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState(null);

  const handleCheckout = async () => {
    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setCheckoutLoading(true);
    try {
      // Call backend to perform checkout (deduct stock and clear server cart)
      await checkoutAPI.checkout();

      // Refresh products from server to reflect updated stock
      try {
        const products = await productAPI.getAll();
        if (Array.isArray(products)) {
          localStorage.setItem('products', JSON.stringify(products.map(p => ({
            id: p._id,
            name: p.name,
            description: p.description,
            price: p.price,
            stock: p.stock,
            image: p.imageurl || p.image
          }))));
        }
      } catch (err) {
        console.warn('Failed to refresh products:', err);
      }

      // Prepare order data to pass to checkout success page
      const orderData = {
        items: items.map(item => ({
          productId: item.productId._id || item.productId,
          name: item.productId.name,
          price: item.productId.price,
          quantity: item.quantity,
          image: item.productId.imageurl || item.productId.image
        })),
        totalItems: getTotalItems(),
        totalAmount: getTotalPrice(),
        orderDate: new Date().toISOString(),
        orderId: `ORD-${Date.now().toString().slice(-8)}`
      };

      // Clear local cart state
      clearCart();

      // Close modal and navigate to checkout success page with data
      setShowCheckoutModal(false);
      navigate('/checkout-success', { state: { orderData } });
    } catch (error) {
      alert(error?.response?.data?.message || 'Checkout failed. Please try again.');
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleCheckoutClick = () => {
    setShowCheckoutModal(true);
  };

  const handleQuantityChange = async (item, change) => {
    const newQuantity = item.quantity + change;
    if (newQuantity > 0) {
      try {
        await updateQuantity(item.productId._id || item.productId, newQuantity);
      } catch (error) {
        alert('Failed to update quantity. Please try again.');
        console.error('Update quantity error:', error);
      }
    }
  };

  const handleRemoveItem = async (item) => {
    setItemToRemove(item);
    setShowRemoveModal(true);
  };

  const confirmRemoveItem = async () => {
    if (itemToRemove) {
      try {
        await removeFromCart(itemToRemove.productId._id || itemToRemove.productId);
        setShowRemoveModal(false);
        setItemToRemove(null);
      } catch (error) {
        alert('Failed to remove item. Please try again.');
        console.error('Remove item error:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="loading"></div>
        <p>Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <ShoppingCart size={48} style={{ color: '#667eea', marginBottom: '1rem' }} />
        <h1>Your Cart is Empty</h1>
        <p>Add some products to your cart to see them here.</p>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="container" style={{ padding: '2rem 0' }}>
          <h1>Shopping Cart ({getTotalItems()} items)</h1>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)', marginTop: '2rem' }}>
            <h2>Cart Items:</h2>
            {items.map((item, index) => {
              const product = item.productId;
              return (
                <div key={index} style={{ 
                  padding: '1.5rem', 
                  borderBottom: '1px solid #e2e8f0', 
                  display: 'flex', 
                  gap: '1rem',
                  alignItems: 'center' 
                }}>
                  {/* Product Image */}
                  <div style={{ flexShrink: 0 }}>
                    {product.imageurl ? (
                      <img 
                        src={product.imageurl} 
                        alt={product.name} 
                        style={{ 
                          width: '80px', 
                          height: '80px', 
                          objectFit: 'cover', 
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }} 
                      />
                    ) : (
                      <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        backgroundColor: '#f7fafc', 
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid #e2e8f0'
                      }}>
                        <Package size={24} color="#9ca3af" />
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, color: '#2d3748', fontSize: '1.1rem' }}>{product.name}</h3>
                    <p style={{ margin: '0.5rem 0', color: '#4a5568', fontSize: '0.9rem' }}>
                      {product.description ? product.description.substring(0, 100) + '...' : 'No description available'}
                    </p>
                    <p style={{ margin: '0.5rem 0', color: '#667eea', fontWeight: '600' }}>
                      ${product.price.toFixed(2)} each
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleQuantityChange(item, -1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Minus size={16} />
                    </button>
                    <span style={{ 
                      minWidth: '40px', 
                      textAlign: 'center', 
                      fontWeight: '600',
                      fontSize: '1rem'
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(item, 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                {/* Price and Remove */}
                <div style={{ textAlign: 'right', minWidth: '120px' }}>
                  <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600', color: '#667eea' }}>
                    ${(product.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleRemoveItem(item)}
                    style={{
                      marginTop: '0.5rem',
                      background: 'none',
                      border: 'none',
                      color: '#e53e3e',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.8rem'
                    }}
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '2px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: '#2d3748' }}>Total: ${getTotalPrice().toFixed(2)}</h2>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/products" className="btn btn-secondary">
                Continue Shopping
              </Link>
              <button 
                className="btn btn-primary"
                onClick={handleCheckoutClick}
                disabled={checkoutLoading}
              >
                {checkoutLoading ? 'Processing...' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Checkout Confirmation Modal */}
      <Modal
        isOpen={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        title="Confirm Checkout"
        message={`Are you sure you want to proceed with checkout? This will deduct ${getTotalItems()} items from inventory and process your order for $${getTotalPrice().toFixed(2)}.`}
        type="checkout"
        confirmText="Proceed to Checkout"
        cancelText="Cancel"
        onConfirm={handleCheckout}
        onCancel={() => setShowCheckoutModal(false)}
        isLoading={checkoutLoading}
      />

      {/* Remove Item Confirmation Modal */}
      <Modal
        isOpen={showRemoveModal}
        onClose={() => {
          setShowRemoveModal(false);
          setItemToRemove(null);
        }}
        title="Remove Item"
        message={`Are you sure you want to remove "${itemToRemove?.productId?.name}" from your cart?`}
        type="warning"
        confirmText="Remove"
        cancelText="Keep Item"
        onConfirm={confirmRemoveItem}
        onCancel={() => {
          setShowRemoveModal(false);
          setItemToRemove(null);
        }}
      />
    </>
  );
};

export default Cart;