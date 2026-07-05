// src/pages/Admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
    } catch { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  const filteredUsers = roleFilter ? users.filter(u => u.role === roleFilter) : users;

  const toggleApproval = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/approve`);
      setUsers(users.map(u => u._id === userId ? { ...u, isApproved: data.data.isApproved } : u));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user and ALL their data? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const updateRole = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Role update failed');
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-danger" />
    </div>
  );

  const StatBox = ({ icon, label, value, color }) => (
    <div className="col-sm-6 col-lg-3">
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4 d-flex align-items-center gap-3">
          <div className="rounded-3 p-3" style={{ background: `${color}22` }}>
            <i className={`bi ${icon} fs-4`} style={{ color }}></i>
          </div>
          <div>
            <div className="fs-4 fw-bold">{value}</div>
            <div className="text-muted small">{label}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-4 py-4">
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="rounded-3 p-2" style={{ background: '#dc354522' }}>
          <i className="bi bi-shield-lock-fill fs-4 text-danger"></i>
        </div>
        <div>
          <h4 className="fw-bold mb-0">Admin Dashboard</h4>
          <p className="text-muted small mb-0">System overview and user management</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="row g-3 mb-4">
          <StatBox icon="bi-people-fill" label="Total Users" value={stats.totalUsers} color="#2d9e5f" />
          <StatBox icon="bi-person-badge" label="Dietitians" value={stats.totalDietitians} color="#8b5cf6" />
          <StatBox icon="bi-journal-richtext" label="Meal Plans" value={stats.totalMealPlans} color="#f59e0b" />
          <StatBox icon="bi-graph-up" label="Progress Logs" value={stats.totalProgressLogs} color="#3b82f6" />
        </div>
      )}

      {/* Alert: pending approvals */}
      {stats?.pendingDietitianApprovals > 0 && (
        <div className="alert alert-warning border-0 rounded-4 d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <strong>{stats.pendingDietitianApprovals}</strong> dietitian(s) pending your approval.
          <button className="btn btn-sm btn-warning ms-2" onClick={() => { setActiveTab('users'); setRoleFilter('dietitian'); }}>
            Review Now
          </button>
        </div>
      )}

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        {['overview', 'users'].map(tab => (
          <li key={tab} className="nav-item">
            <button
              className={`nav-link text-capitalize ${activeTab === tab ? 'active fw-semibold' : 'text-muted'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'overview' ? '📊 Overview' : '👥 User Management'}
            </button>
          </li>
        ))}
      </ul>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3">System Statistics</h6>
                <table className="table table-sm">
                  <tbody>
                    {[
                      ['Total Users', stats.totalUsers, '#2d9e5f'],
                      ['Total Dietitians', stats.totalDietitians, '#8b5cf6'],
                      ['Total Client Profiles', stats.totalClients, '#f59e0b'],
                      ['Total Meal Plans', stats.totalMealPlans, '#3b82f6'],
                      ['Total Progress Logs', stats.totalProgressLogs, '#ec4899'],
                      ['New Users This Week', stats.newUsersThisWeek, '#14b8a6'],
                      ['Pending Approvals', stats.pendingDietitianApprovals, '#ef4444'],
                    ].map(([label, val, color]) => (
                      <tr key={label}>
                        <td className="small text-muted">{label}</td>
                        <td className="text-end fw-bold" style={{ color }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3">User Distribution</h6>
                {[
                  { label: 'Regular Users', count: stats.totalUsers, total: stats.totalUsers + stats.totalDietitians, color: '#2d9e5f' },
                  { label: 'Dietitians', count: stats.totalDietitians, total: stats.totalUsers + stats.totalDietitians, color: '#8b5cf6' },
                ].map(({ label, count, total, color }) => (
                  <div key={label} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>{label}</span>
                      <span className="fw-semibold">{count}</span>
                    </div>
                    <div className="progress rounded-pill" style={{ height: 8 }}>
                      <div className="progress-bar rounded-pill"
                        style={{ width: `${total > 0 ? (count / total) * 100 : 0}%`, background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <>
          <div className="d-flex gap-2 mb-3 flex-wrap">
            {['', 'user', 'dietitian', 'admin'].map(r => (
              <button key={r} onClick={() => setRoleFilter(r)}
                className={`btn btn-sm ${roleFilter === r ? 'btn-dark' : 'btn-outline-secondary'} text-capitalize`}>
                {r || 'All'}
              </button>
            ))}
            <span className="badge bg-secondary align-self-center ms-2">{filteredUsers.length} users</span>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="small ps-4">Name / Email</th>
                    <th className="small">Role</th>
                    <th className="small">Status</th>
                    <th className="small">Joined</th>
                    <th className="small text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr><td colSpan={5} className="text-center text-muted py-4">No users found</td></tr>
                  ) : filteredUsers.map(u => (
                    <tr key={u._id}>
                      <td className="ps-4">
                        <div className="fw-semibold small">{u.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{u.email}</div>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm w-auto"
                          value={u.role}
                          onChange={e => updateRole(u._id, e.target.value)}
                        >
                          <option value="user">User</option>
                          <option value="dietitian">Dietitian</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        {u.role === 'dietitian' ? (
                          <span className={`badge ${u.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
                            {u.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        ) : (
                          <span className="badge bg-secondary">—</span>
                        )}
                      </td>
                      <td className="small text-muted">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="text-end pe-4">
                        <div className="d-flex gap-1 justify-content-end">
                          {u.role === 'dietitian' && (
                            <button
                              className={`btn btn-sm ${u.isApproved ? 'btn-outline-warning' : 'btn-success'}`}
                              onClick={() => toggleApproval(u._id)}
                            >
                              {u.isApproved ? 'Revoke' : 'Approve'}
                            </button>
                          )}
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(u._id)}>
                            <i className="bi bi-trash3"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
