// src/pages/Profile/Clients.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const activityLabels = {
  sedentary: 'Sedentary',
  lightly_active: 'Lightly Active',
  moderately_active: 'Moderately Active',
  very_active: 'Very Active',
  extra_active: 'Extra Active',
};

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/clients');
        setClients(data.data);
      } catch { toast.error('Failed to load clients'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = clients.filter(c =>
    c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-success" />
    </div>
  );

  return (
    <div className="container-fluid px-4 py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <h4 className="fw-bold mb-0">
          <i className="bi bi-people-fill me-2 text-success"></i>Client Profiles
        </h4>
        <div className="input-group" style={{ maxWidth: 300 }}>
          <span className="input-group-text bg-white border-end-0">
            <i className="bi bi-search text-muted"></i>
          </span>
          <input
            type="text"
            className="form-control border-start-0"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-people fs-1 opacity-25 d-block mb-2"></i>
          {search ? 'No clients match your search.' : 'No client profiles found.'}
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map(client => (
            <div key={client._id} className="col-md-6 col-xl-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  {/* Header */}
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                      style={{ width: 48, height: 48, fontSize: 18, background: 'linear-gradient(135deg,#1a6b3c,#2d9e5f)', flexShrink: 0 }}>
                      {client.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                      <div className="fw-bold text-truncate">{client.user?.name}</div>
                      <div className="text-muted small text-truncate">{client.user?.email}</div>
                    </div>
                  </div>

                  {/* Bio grid */}
                  <div className="row g-2 mb-3">
                    {[
                      { label: 'Age', value: `${client.age} yrs` },
                      { label: 'Gender', value: client.gender },
                      { label: 'Height', value: `${client.heightCm} cm` },
                      { label: 'Weight', value: `${client.weightKg} kg` },
                    ].map(({ label, value }) => (
                      <div key={label} className="col-6">
                        <div className="bg-light rounded-3 p-2 text-center">
                          <div className="small text-muted">{label}</div>
                          <div className="fw-semibold small text-capitalize">{value}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Calorie stats */}
                  <div className="d-flex justify-content-between mb-3">
                    {[
                      { label: 'BMR', value: client.bmr, color: '#2d9e5f' },
                      { label: 'TDEE', value: client.tdee, color: '#f59e0b' },
                      { label: 'Target', value: client.targetCalories, color: '#ef4444' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center flex-fill">
                        <div className="fw-bold" style={{ color }}>{value}</div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>{label} kcal</div>
                      </div>
                    ))}
                  </div>

                  {/* Activity + Goal */}
                  <div className="d-flex gap-2 flex-wrap mb-3">
                    <span className="badge bg-success-subtle text-success rounded-pill">
                      {activityLabels[client.activityLevel] || client.activityLevel}
                    </span>
                    <span className="badge bg-primary-subtle text-primary rounded-pill text-capitalize">
                      {client.goalType?.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Actions */}
                  <Link
                    to={`/meal-plans`}
                    className="btn btn-sm w-100 text-white"
                    style={{ background: '#1a6b3c' }}
                  >
                    <i className="bi bi-journal-richtext me-2"></i>View / Assign Meal Plans
                  </Link>
                </div>
                <div className="card-footer border-0 bg-transparent px-4 pb-3">
                  <small className="text-muted">
                    <i className="bi bi-calendar3 me-1"></i>
                    Joined {new Date(client.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Clients;
