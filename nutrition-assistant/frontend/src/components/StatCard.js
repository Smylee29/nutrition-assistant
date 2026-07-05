// src/components/StatCard.js
import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable metric card used on Dashboard and Admin pages.
 *
 * @param {string} icon        Bootstrap-icons class, e.g. 'bi-people-fill'
 * @param {string} title       Label beneath the value
 * @param {string|number} value  Main displayed number/text
 * @param {string} sub         Secondary line (optional)
 * @param {string} color       Hex or CSS colour for icon background tint
 * @param {string} link        React Router path for arrow button (optional)
 * @param {boolean} loading    Show skeleton shimmer instead of content
 */
const StatCard = ({ icon, title, value, sub, color = '#2d9e5f', link, loading = false }) => {
  if (loading) {
    return (
      <div className="col-sm-6 col-xl-3">
        <div className="card border-0 shadow-sm h-100 rounded-4">
          <div className="card-body p-4">
            <div className="skeleton rounded-3 mb-3" style={{ width: 44, height: 44 }} />
            <div className="skeleton rounded-2 mb-2" style={{ width: '60%', height: 28 }} />
            <div className="skeleton rounded-2" style={{ width: '80%', height: 14 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-sm-6 col-xl-3">
      <div className="card border-0 shadow-sm h-100 rounded-4 hover-shadow">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center"
              style={{ background: `${color}22`, width: 44, height: 44 }}
            >
              <i className={`bi ${icon} fs-5`} style={{ color }} />
            </div>
            {link && (
              <Link
                to={link}
                className="btn btn-sm btn-light rounded-3 border-0"
                title={`Go to ${title}`}
              >
                <i className="bi bi-arrow-right" />
              </Link>
            )}
          </div>
          <div className="fs-3 fw-bold lh-1 mb-1">{value}</div>
          <div className="text-muted small fw-medium">{title}</div>
          {sub && (
            <div className="small mt-1 fw-semibold" style={{ color }}>
              {sub}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
