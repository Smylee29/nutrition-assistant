// src/components/PageHeader.js
import React from 'react';

/**
 * Consistent page heading with optional subtitle and action slot.
 *
 * @param {string}      icon        Bootstrap-icons class (e.g. 'bi-graph-up')
 * @param {string}      iconColor   CSS colour string (default brand green)
 * @param {string}      title       Main heading text
 * @param {string}      subtitle    Optional secondary text
 * @param {ReactNode}   actions     Right-side buttons / controls
 */
const PageHeader = ({
  icon,
  iconColor = '#1a6b3c',
  title,
  subtitle,
  actions,
}) => (
  <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
    <div className="d-flex align-items-center gap-3">
      {icon && (
        <div
          className="rounded-3 p-2 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ background: `${iconColor}18`, width: 48, height: 48 }}
        >
          <i className={`bi ${icon} fs-4`} style={{ color: iconColor }} />
        </div>
      )}
      <div>
        <h4 className="fw-bold mb-0">{title}</h4>
        {subtitle && <p className="text-muted small mb-0 mt-1">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
  </div>
);

export default PageHeader;
