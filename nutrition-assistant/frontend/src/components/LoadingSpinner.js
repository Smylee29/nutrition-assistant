// src/components/LoadingSpinner.js
import React from 'react';

/**
 * Full-page or inline loading spinner.
 * @param {boolean} fullPage  — centres in the full viewport
 * @param {string}  size      — 'sm' | 'md' | 'lg'
 * @param {string}  color     — Bootstrap text-color class, default 'text-success'
 * @param {string}  message   — optional label below the spinner
 */
const LoadingSpinner = ({
  fullPage = false,
  size = 'md',
  color = 'text-success',
  message = '',
}) => {
  const sizeMap = { sm: '1.2rem', md: '2.5rem', lg: '4rem' };
  const borderMap = { sm: '2px', md: '3px', lg: '4px' };

  const spinner = (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3">
      <div
        className={`spinner-border ${color}`}
        role="status"
        style={{ width: sizeMap[size], height: sizeMap[size], borderWidth: borderMap[size] }}
      >
        <span className="visually-hidden">Loading…</span>
      </div>
      {message && <p className="text-muted small mb-0">{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ minHeight: '70vh' }}
      >
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
