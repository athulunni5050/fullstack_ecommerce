import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Package, Home, ShoppingBag, Clock, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './CheckoutSuccess.css';

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearCart } = useCart();
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    // Get order data from navigation state
    const orderData = location.state?.orderData;
    
    if (orderData) {
      // Use the actual order data passed from cart
      const estimatedDelivery = new Date();
      estimatedDelivery.setDate(estimatedDelivery.getDate() + 3); // 3 days from now

      setOrderDetails({
        orderId: orderData.orderId,
        orderDate: new Date(orderData.orderDate).toLocaleDateString(),
        estimatedDelivery: estimatedDelivery.toLocaleDateString(),
        totalItems: orderData.totalItems,
        totalAmount: orderData.totalAmount,
        items: orderData.items,
        paymentMethod: 'Credit Card',
        shippingAddress: '123 Main Street, City, State 12345'
      });
    } else {
      // Fallback if no data is passed (shouldn't happen in normal flow)
      const orderId = `ORD-${Date.now().toString().slice(-8)}`;
      const estimatedDelivery = new Date();
      estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

      setOrderDetails({
        orderId,
        orderDate: new Date().toLocaleDateString(),
        estimatedDelivery: estimatedDelivery.toLocaleDateString(),
        totalItems: 0,
        totalAmount: 0,
        items: [],
        paymentMethod: 'Credit Card',
        shippingAddress: '123 Main Street, City, State 12345'
      });
    }

    // Clear cart after successful checkout
    clearCart();

    // Auto redirect to home after 30 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 30000);

    return () => clearTimeout(timer);
  }, [clearCart, navigate, location.state]);

  const handleContinueShopping = () => {
    navigate('/products');
  };

  const handleViewOrders = () => {
    // In a real app, this would navigate to an orders page
    alert('Order history feature coming soon!');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (!orderDetails) {
    return (
      <div className="checkout-success-page">
        <div className="success-container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-success-page">
      <div className="success-container">
        <div className="success-icon">
          <CheckCircle />
        </div>
        
        <h1 className="success-title">Order Successful!</h1>
        
        <p className="success-message">
          Thank you for your purchase! Your order has been confirmed and will be processed shortly.
        </p>

        <div className="order-details">
          <h3>
            <Package size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            Order Details
          </h3>
          
          <div className="order-info">
            <span>Order ID:</span>
            <strong>{orderDetails.orderId}</strong>
          </div>
          
          <div className="order-info">
            <span>Order Date:</span>
            <strong>{orderDetails.orderDate}</strong>
          </div>
          
          <div className="order-info">
            <span>Items:</span>
            <strong>{orderDetails.totalItems} item(s)</strong>
          </div>
          
          <div className="order-info">
            <span>Payment Method:</span>
            <strong>{orderDetails.paymentMethod}</strong>
          </div>
          
          <div className="order-total">
            Total Amount: ${orderDetails.totalAmount.toFixed(2)}
          </div>
        </div>

        {/* Order Items */}
        {orderDetails.items && orderDetails.items.length > 0 && (
          <div className="order-items">
            <h3>
              <Package size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Items Ordered
            </h3>
            <div className="items-list">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="no-image">
                        <Package size={24} />
                      </div>
                    )}
                  </div>
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: ${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="item-total">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="delivery-info">
          <h4>
            <Truck size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            Delivery Information
          </h4>
          <p>
            <Clock size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            Estimated delivery: {orderDetails.estimatedDelivery}
          </p>
          <p>
            <strong>Shipping to:</strong> {orderDetails.shippingAddress}
          </p>
        </div>

        <div className="action-buttons">
          <button 
            onClick={handleContinueShopping}
            className="btn btn-primary"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </button>
          
          <button 
            onClick={handleViewOrders}
            className="btn btn-secondary"
          >
            <Package size={18} />
            View Orders
          </button>
          
          {/* <button 
            onClick={handleGoHome}
            className="btn btn-success"
          >
            <Home size={18} />
            Go Home
          </button> */}
        </div>

        <p style={{ 
          marginTop: '2rem', 
          fontSize: '0.9rem', 
          color: '#9ca3af',
          fontStyle: 'italic'
        }}>
          You will receive an email confirmation shortly with tracking information.
        </p>
      </div>
    </div>
  );
};

export default CheckoutSuccess;

