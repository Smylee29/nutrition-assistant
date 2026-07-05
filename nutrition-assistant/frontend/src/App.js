// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Bootstrap CSS + Icons
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Global styles
import './index.css';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';

// Shared components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages — Auth
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Pages — App
import Dashboard from './pages/Dashboard/Dashboard';
import Profile from './pages/Profile/Profile';
import Clients from './pages/Profile/Clients';
import MealPlans from './pages/MealPlan/MealPlans';
import Progress from './pages/Progress/Progress';
import AdminDashboard from './pages/Admin/AdminDashboard';
import NotFound from './pages/NotFound';

// ── App shell: Navbar + Footer ────────────────────────────────
const AppShell = ({ children }) => {
  const { user } = useAuth();
  return (
    <div className="d-flex flex-column min-vh-100" style={{ background: '#f5f7fa' }}>
      {user && <Navbar />}
      <main className="flex-grow-1">{children}</main>
      {user && (
        <footer
          className="text-center text-muted border-top bg-white py-3"
          style={{ fontSize: '0.78rem' }}
        >
          <i className="bi bi-heart-pulse-fill text-success me-1" />
          NutriAssist &copy; {new Date().getFullYear()} &mdash; Your Nutrition Companion
        </footer>
      )}
    </div>
  );
};

// ── Smart root redirect ───────────────────────────────────────
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
};

// ── Route definitions ─────────────────────────────────────────
function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — any authenticated user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard"  element={<Dashboard />} />
          <Route path="/profile"    element={<Profile />} />
          <Route path="/meal-plans" element={<MealPlans />} />
          <Route path="/progress"   element={<Progress />} />
        </Route>

        {/* Protected — dietitian or admin */}
        <Route element={<ProtectedRoute allowedRoles={['dietitian', 'admin']} />}>
          <Route path="/clients" element={<Clients />} />
        </Route>

        {/* Protected — admin only */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>

      {/* Global toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: 12,
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.875rem',
            boxShadow: '0 4px 16px rgba(0,0,0,.12)',
          },
          success: { iconTheme: { primary: '#1a6b3c', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </AuthProvider>
  );
}

export default App;
