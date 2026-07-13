import React from 'react';
import LoadingSkeleton from './LoadingSkeleton';
import './Card.css';

const Card = ({ 
  title, 
  subtitle, 
  loading = false, 
  className = '', 
  headerActions = null, 
  children 
}) => {
  return (
    <div className={`glass-panel card-container ${className}`}>
      {(title || subtitle || headerActions) && (
        <div className="card-header">
          <div className="card-header-text">
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {headerActions && <div className="card-actions">{headerActions}</div>}
        </div>
      )}
      <div className="card-body">
        {loading ? (
          <div className="card-loading">
            <LoadingSkeleton count={3} height="20px" />
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default Card;
