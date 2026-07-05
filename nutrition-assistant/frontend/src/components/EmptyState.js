// src/components/EmptyState.js
import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Generic empty-state placeholder with optional CTA button.
 *
 * @param {string} icon        Bootstrap-icons class, e.g. 'bi-journal-x'
 * @param {string} title       Heading text
 * @param {string} message     Sub-text description
 * @param {string} actionLabel CTA button label (optional)
 * @param {string} actionLink  React Router path for CTA (optional)
 * @param {function} onAction  Click handler for CTA (optional, alternative to actionLink)
 */
const EmptyState = ({
  icon = 'bi-inbox',
  title = 'Nothing here yet',
  message = '',
  actionLabel,
  actionLink,
  onAction,
}) => (
  <div className="d-flex flex-column align-items-center justify-content-center text-center py-5 px-3">
    <div
      className="rounded-circle d-flex align-items-center justify-content-center mb-3"
      style={{ width: 72, height: 72, background: '#f1f5f9' }}
    >
      <i className={`bi ${icon} fs-2 text-muted opacity-50`} />
    </div>
    <h6 className="fw-bold mb-1 text-dark">{title}</h6>
    {message && <p className="text-muted small mb-3 mw-100" style={{ maxWidth: 320 }}>{message}</p>}
    {(actionLabel && actionLink) && (
      <Link
        to={actionLink}
        className="btn btn-sm text-white fw-semibold px-4"
        style={{ background: 'linear-gradient(135deg,#1a6b3c,#2d9e5f)' }}
      >
        <i className="bi bi-plus-circle me-2" />{actionLabel}
      </Link>
    )}
    {(actionLabel && onAction && !actionLink) && (
      <button
        className="btn btn-sm text-white fw-semibold px-4"
        style={{ background: 'linear-gradient(135deg,#1a6b3c,#2d9e5f)' }}
        onClick={onAction}
      >
        <i className="bi bi-plus-circle me-2" />{actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
