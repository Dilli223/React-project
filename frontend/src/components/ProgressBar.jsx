import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ value = 0, max = 100, color = 'primary', showLabel = true }) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className="progress-bar-wrapper">
      <div className="progress-bar-track">
        <div 
          className={`progress-bar-fill fill-${color}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && <span className="progress-bar-label">{percentage}%</span>}
    </div>
  );
};

export default ProgressBar;
