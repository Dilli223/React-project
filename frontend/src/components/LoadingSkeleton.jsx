import React from 'react';
import './LoadingSkeleton.css';

const LoadingSkeleton = ({ 
  count = 1, 
  height = '16px', 
  width = '100%', 
  circle = false,
  className = ''
}) => {
  const skeletons = Array.from({ length: count });

  const style = {
    height,
    width,
    borderRadius: circle ? '50%' : 'var(--radius-sm)'
  };

  return (
    <>
      {skeletons.map((_, index) => (
        <div 
          key={index} 
          className={`skeleton-pulse ${className}`} 
          style={style}
        />
      ))}
    </>
  );
};

export default LoadingSkeleton;
