import React from 'react';
import '../styles/Loading.css';

export const Loading = ({ fullScreen = false }) => {
  return (
    <div className={`loading-container ${fullScreen ? 'fullscreen' : ''}`}>
      <div className="spinner"></div>
      <p>Loading...</p>
    </div>
  );
};

export const ErrorMessage = ({ message, onClose }) => {
  return (
    <div className="error-message">
      <span>{message}</span>
      {onClose && <button onClick={onClose}>×</button>}
    </div>
  );
};

export const SuccessMessage = ({ message, onClose }) => {
  return (
    <div className="success-message">
      <span>{message}</span>
      {onClose && <button onClick={onClose}>×</button>}
    </div>
  );
};
