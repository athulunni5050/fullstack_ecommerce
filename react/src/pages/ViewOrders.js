import React, { useState, useEffect } from 'react';
import { Package, Calendar, DollarSign, Truck, CheckCircle, Clock, AlertCircle, Eye } from 'lucide-react';
import './ViewOrders.css';

const ViewOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  useEffect(() => {
    // Generate dummy order data
    const generateDummyOrders = () => {
      const statuses = ['Delivered', 'Shipped', 'Processing', 'Cancelled'];
      const statusColors = {
        'Delivered': '#10b981',
        'Shipped': '#3b82f6', 
        'Processing': '#f59e0b',
        'Cancelled': '#ef4444'
      };
      
      const statusIcons = {
        'Delivered': CheckCircle,
        'Shipped': Truck,
        'Processing': Clock,
        'Cancelled': AlertCircle
      };

      const dummyOrders = [];
      for (let i = 1; i <= 8; i++) {
        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 30));
        
        const deliveryDate = new Date(orderDate);
        deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 7) + 1);
        
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const StatusIcon = statusIcons[status];
        
        const items = [];
        const itemCount = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < itemCount; j++) {
          items.push({
            id: `item-${i}-${j}`,
            name: `Product ${String.fromCharCode(65 + j)}`,
            quantity: Math.floor(Math.random() * 3) + 1,
            price: Math.floor(Math.random() * 100) + 10
          });
        }
        
        const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        dummyOrders.push({
          id: `ORD-${String(i).padStart(6, '0')}`,
          orderDate: orderDate.toLocaleDateString(),
          deliveryDate: deliveryDate.toLocaleDateString(),
          status,
          statusColor: statusColors[status],
          StatusIcon,
          totalAmount,
          items,
          shippingAddress: `${Math.floor(Math.random() * 9999) + 1} Main Street, City, State ${Math.floor(Math.random() * 90000) + 10000}`,
          paymentMethod: ['Credit Card', 'PayPal', 'Debit Card'][Math.floor(Math.random() * 3)]
        });
      }
      
      return dummyOrders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
    };

    // Simulate API call
    setTimeout(() => {
      setOrders(generateDummyOrders());
      setLoading(false);
    }, 1000);
  }, []);

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const handleCloseDetails = () => {
    setShowOrderDetails(false);
    setSelectedOrder(null);
  };

  const getStatusBadge = (order) => {
    const StatusIcon = order.StatusIcon;
    return (
      <span 
        className="status-badge" 
        style={{ backgroundColor: order.statusColor }}
      >
        <StatusIcon size={14} />
        {order.status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="view-orders-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading"></div>
            <p>Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-orders-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <Package size={32} />
            <div>
              <h1>My Orders</h1>
              <p>Track and manage your order history</p>
            </div>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="no-orders">
            <Package size={48} />
            <h3>No orders yet</h3>
            <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
          </div>
        ) : (
          <div className="orders-container">
            <div className="orders-grid">
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-info">
                      <h3 className="order-id">{order.id}</h3>
                      <p className="order-date">
                        <Calendar size={14} />
                        Ordered on {order.orderDate}
                      </p>
                    </div>
                    {getStatusBadge(order)}
                  </div>

                  <div className="order-details">
                    <div className="order-item">
                      <Package size={16} />
                      <span>{order.items.length} item(s)</span>
                    </div>
                    <div className="order-item">
                      <DollarSign size={16} />
                      <span>${order.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="order-item">
                      <Truck size={16} />
                      <span>Delivers by {order.deliveryDate}</span>
                    </div>
                  </div>

                  <div className="order-actions">
                    <button 
                      onClick={() => handleViewOrder(order)}
                      className="btn btn-primary"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order Details Modal */}
        {showOrderDetails && selectedOrder && (
          <div className="modal-overlay" onClick={handleCloseDetails}>
            <div className="modal order-details-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Order Details - {selectedOrder.id}</h2>
                <button onClick={handleCloseDetails} className="close-btn">
                  ×
                </button>
              </div>

              <div className="modal-body">
                <div className="order-status-section">
                  <h3>Order Status</h3>
                  {getStatusBadge(selectedOrder)}
                  <p className="delivery-info">
                    Expected delivery: {selectedOrder.deliveryDate}
                  </p>
                </div>

                <div className="order-items-section">
                  <h3>Order Items</h3>
                  <div className="items-list">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="item-row">
                        <div className="item-info">
                          <span className="item-name">{item.name}</span>
                          <span className="item-quantity">Qty: {item.quantity}</span>
                        </div>
                        <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="order-summary-section">
                  <h3>Order Summary</h3>
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping:</span>
                    <span>Free</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="shipping-info-section">
                  <h3>Shipping Information</h3>
                  <p><strong>Address:</strong> {selectedOrder.shippingAddress}</p>
                  <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                </div>
              </div>

              <div className="modal-footer">
                <button onClick={handleCloseDetails} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewOrders;
