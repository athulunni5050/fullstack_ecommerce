import React from 'react';
import { CheckCircle } from 'lucide-react';
import './SuccessModal.css';

const SuccessModal = ({ title = 'Success', message = 'Action completed successfully.', onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal success-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
        <div className="modal-body success-body">
          <div className="success-icon-wrap">
            <CheckCircle />
          </div>
          <p className="success-text">{message}</p>
        </div>
        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-primary">OK</button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;


