import React from 'react';
import { X, CheckCircle, AlertCircle, ShoppingCart, CreditCard } from 'lucide-react';
import './Modal.css';

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  type = 'info', 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  showCancel = true,
  isLoading = false
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="modal-icon success" size={48} />;
      case 'error':
        return <AlertCircle className="modal-icon error" size={48} />;
      case 'warning':
        return <AlertCircle className="modal-icon warning" size={48} />;
      case 'checkout':
        return <CreditCard className="modal-icon checkout" size={48} />;
      case 'cart':
        return <ShoppingCart className="modal-icon cart" size={48} />;
      default:
        return <AlertCircle className="modal-icon info" size={48} />;
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="modal-body">
          <div className="modal-icon-container">
            {getIcon()}
          </div>
          <p className="modal-message">{message}</p>
        </div>
        
        <div className="modal-footer">
          {showCancel && (
            <button 
              className="btn btn-secondary modal-btn" 
              onClick={handleCancel}
              disabled={isLoading}
            >
              {cancelText}
            </button>
          )}
          <button 
            className={`btn ${type === 'error' ? 'btn-danger' : 'btn-primary'} modal-btn`}
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
