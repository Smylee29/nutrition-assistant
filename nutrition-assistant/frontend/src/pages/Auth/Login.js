// src/pages/Auth/Login.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill demo credentials
  const fillDemo = (role) => {
    const creds = {
      admin: { email: 'admin@nutrition.app', password: 'Admin@1234' },
      dietitian: { email: 'priya@nutrition.app', password: 'Dietitian@1234' },
      user: { email: 'rahul@nutrition.app', password: 'User@1234' },
    };
    setForm(creds[role]);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">

            {/* Logo */}
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                style={{ width: 72, height: 72, background: 'linear-gradient(135deg, #1a6b3c, #2d9e5f)' }}>
                <i className="bi bi-heart-pulse-fill text-white fs-2"></i>
              </div>
              <h2 className="fw-bold" style={{ color: '#1a6b3c' }}>NutriAssist</h2>
              <p className="text-muted mb-0">Your personal nutrition companion</p>
            </div>

            {/* Card */}
            <div className="card border-0 shadow-lg rounded-4 p-2">
              <div className="card-body p-4">
                <h5 className="fw-bold mb-1">Sign in</h5>
                <p className="text-muted small mb-4">Welcome back! Please enter your details.</p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Email address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-envelope text-muted"></i>
                      </span>
                      <input
                        type="email"
                        name="email"
                        className="form-control border-start-0 ps-0"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-lock text-muted"></i>
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        className="form-control border-start-0 border-end-0 ps-0"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="input-group-text bg-light"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className={`bi bi-eye${showPassword ? '-slash' : ''} text-muted`}></i>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn w-100 text-white fw-semibold py-2 mb-3"
                    style={{ background: 'linear-gradient(135deg, #1a6b3c, #2d9e5f)' }}
                    disabled={loading}
                  >
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2" />Signing in…</>
                    ) : 'Sign in'}
                  </button>
                </form>

                {/* Demo login buttons */}
                <div className="text-center mb-3">
                  <p className="text-muted small mb-2">Quick demo login:</p>
                  <div className="d-flex gap-2 justify-content-center flex-wrap">
                    {['admin', 'dietitian', 'user'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        className="btn btn-outline-secondary btn-sm text-capitalize"
                        onClick={() => fillDemo(r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <hr />
                <p className="text-center small mb-0">
                  Don't have an account?{' '}
                  <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: '#1a6b3c' }}>
                    Sign up
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
