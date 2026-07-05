// src/components/Navbar.js
import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const roleBadgeColor = {
    admin: 'danger',
    dietitian: 'warning',
    user: 'success',
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top" style={{ background: 'linear-gradient(135deg, #1a6b3c 0%, #2d9e5f 100%)' }}>
      <div className="container-fluid px-4">
        {/* Brand */}
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/dashboard">
          <i className="bi bi-heart-pulse-fill fs-4"></i>
          <span>NutriAssist</span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMain">
          {user && (
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/dashboard">
                  <i className="bi bi-grid-fill me-1"></i>Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/profile">
                  <i className="bi bi-person-fill me-1"></i>My Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/meal-plans">
                  <i className="bi bi-journal-richtext me-1"></i>Meal Plans
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/progress">
                  <i className="bi bi-graph-up me-1"></i>Progress
                </NavLink>
              </li>
              {(user.role === 'admin' || user.role === 'dietitian') && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/clients">
                    <i className="bi bi-people-fill me-1"></i>Clients
                  </NavLink>
                </li>
              )}
              {user.role === 'admin' && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin">
                    <i className="bi bi-shield-lock-fill me-1"></i>Admin
                  </NavLink>
                </li>
              )}
            </ul>
          )}

          {user && (
            <div className="d-flex align-items-center gap-3">
              <span className={`badge bg-${roleBadgeColor[user.role] || 'secondary'} text-uppercase`}>
                {user.role}
              </span>
              <div className="dropdown">
                <button
                  className="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-circle"></i>
                  <span className="d-none d-md-inline">{user.name.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li><h6 className="dropdown-header">{user.email}</h6></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link className="dropdown-item" to="/profile">
                      <i className="bi bi-person me-2"></i>My Profile
                    </Link>
                  </li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
