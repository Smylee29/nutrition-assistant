// src/pages/NotFound.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center text-center px-3"
      style={{ minHeight: '80vh' }}
    >
      {/* Animated number */}
      <div
        className="fw-black mb-2 lh-1"
        style={{
          fontSize: 'clamp(80px, 18vw, 160px)',
          background: 'linear-gradient(135deg, #1a6b3c, #2d9e5f)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          userSelect: 'none',
        }}
      >
        404
      </div>

      <i
        className="bi bi-compass mb-3"
        style={{ fontSize: 48, color: '#d1d5db' }}
      />

      <h3 className="fw-bold mb-2">Page Not Found</h3>
      <p className="text-muted mb-4" style={{ maxWidth: 380 }}>
        Looks like you wandered off the nutrition path. The page you're looking
        for doesn't exist or may have been moved.
      </p>

      <div className="d-flex gap-2 flex-wrap justify-content-center">
        <button
          className="btn btn-outline-secondary px-4"
          onClick={() => navigate(-1)}
        >
          <i className="bi bi-arrow-left me-2" />Go Back
        </button>
        <Link
          to={user ? '/dashboard' : '/login'}
          className="btn text-white fw-semibold px-4"
          style={{ background: 'linear-gradient(135deg, #1a6b3c, #2d9e5f)' }}
        >
          <i className="bi bi-house-fill me-2" />
          {user ? 'Dashboard' : 'Home'}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
