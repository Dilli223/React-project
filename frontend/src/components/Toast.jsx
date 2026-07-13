import React, { useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';
import './Toast.css';

const Toast = ({ message, type = 'info', onClose, duration = 4000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="toast-icon success-icon" size={20} />;
      case 'warning':
        return <AlertTriangle className="toast-icon warning-icon" size={20} />;
      case 'error':
        return <XCircle className="toast-icon error-icon" size={20} />;
      default:
        return null;
    }
  };

  return (
    <div className={`toast-banner glass-panel anim-slide ${type}`}>
      {getIcon()}
      <span className="toast-message">{message}</span>
      <button className="toast-close" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
