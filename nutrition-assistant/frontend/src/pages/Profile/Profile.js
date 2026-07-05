// src/pages/Profile/Profile.js
import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const activityLabels = {
  sedentary: 'Sedentary (little/no exercise)',
  lightly_active: 'Lightly Active (1-3 days/week)',
  moderately_active: 'Moderately Active (3-5 days/week)',
  very_active: 'Very Active (6-7 days/week)',
  extra_active: 'Extra Active (physical job + exercise)',
};

const Profile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    age: '', gender: 'male', heightCm: '', weightKg: '',
    activityLevel: 'sedentary', goalType: 'maintain', targetCalories: '',
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/clients/profile');
        const p = data.data;
        setProfile(p);
        setForm({
          age: p.age, gender: p.gender, heightCm: p.heightCm,
          weightKg: p.weightKg, activityLevel: p.activityLevel,
          goalType: p.goalType, targetCalories: p.targetCalories || '',
        });
      } catch (err) {
        if (err.response?.status !== 404) toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.targetCalories) delete payload.targetCalories;
      const { data } = await api.post('/clients/profile', payload);
      setProfile(data.data);
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" />
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: 900 }}>
      <h4 className="fw-bold mb-4">
        <i className="bi bi-person-circle me-2 text-success"></i>My Profile
      </h4>

      <div className="row g-4">
        {/* BMR/TDEE Summary Cards */}
        {profile && (
          <div className="col-12">
            <div className="row g-3">
              {[
                { label: 'BMR', value: `${profile.bmr} kcal`, desc: 'Basal Metabolic Rate', icon: 'bi-activity', color: '#2d9e5f' },
                { label: 'TDEE', value: `${profile.tdee} kcal`, desc: 'Total Daily Energy Expenditure', icon: 'bi-lightning-charge', color: '#f59e0b' },
                { label: 'Target', value: `${profile.targetCalories} kcal`, desc: 'Daily Calorie Target', icon: 'bi-bullseye', color: '#ef4444' },
                { label: 'Goal', value: profile.goalType?.replace('_', ' '), desc: 'Your fitness goal', icon: 'bi-trophy', color: '#8b5cf6' },
              ].map((item) => (
                <div key={item.label} className="col-6 col-md-3">
                  <div className="card border-0 shadow-sm rounded-4 text-center p-3">
                    <i className={`bi ${item.icon} fs-3 mb-1`} style={{ color: item.color }}></i>
                    <div className="fw-bold fs-5 text-capitalize">{item.value}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Profile Form */}
        <div className="col-12">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4">
                {profile ? 'Update Your Bio-Data' : 'Complete Your Profile'}
                <span className="badge bg-success ms-2 small">Auto-calculates BMR & TDEE</span>
              </h6>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input type="text" className="form-control" value={user?.name} disabled />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email</label>
                    <input type="email" className="form-control" value={user?.email} disabled />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Age (years)</label>
                    <input
                      type="number" name="age" className="form-control"
                      value={form.age} onChange={handleChange}
                      min={1} max={120} required placeholder="e.g. 28"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Gender</label>
                    <select name="gender" className="form-select" value={form.gender} onChange={handleChange}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Activity Level</label>
                    <select name="activityLevel" className="form-select" value={form.activityLevel} onChange={handleChange}>
                      {Object.entries(activityLabels).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Height (cm)</label>
                    <input
                      type="number" name="heightCm" className="form-control"
                      value={form.heightCm} onChange={handleChange}
                      min={50} max={300} step="0.1" required placeholder="e.g. 175"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Current Weight (kg)</label>
                    <input
                      type="number" name="weightKg" className="form-control"
                      value={form.weightKg} onChange={handleChange}
                      min={1} max={500} step="0.1" required placeholder="e.g. 75"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Fitness Goal</label>
                    <select name="goalType" className="form-select" value={form.goalType} onChange={handleChange}>
                      <option value="lose_weight">Lose Weight (−500 kcal)</option>
                      <option value="maintain">Maintain Weight</option>
                      <option value="gain_muscle">Gain Muscle (+300 kcal)</option>
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Custom Calorie Target{' '}
                      <span className="text-muted fw-normal">(optional — auto-set if blank)</span>
                    </label>
                    <input
                      type="number" name="targetCalories" className="form-control"
                      value={form.targetCalories} onChange={handleChange}
                      min={500} max={8000} placeholder="Auto-calculated"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="submit"
                    className="btn text-white fw-semibold px-4"
                    style={{ background: 'linear-gradient(135deg, #1a6b3c, #2d9e5f)' }}
                    disabled={saving}
                  >
                    {saving ? (
                      <><span className="spinner-border spinner-border-sm me-2" />Saving…</>
                    ) : (
                      <><i className="bi bi-check-circle me-2"></i>{profile ? 'Update Profile' : 'Save Profile'}</>
                    )}
                  </button>
                  <p className="text-muted small mt-2 mb-0">
                    <i className="bi bi-info-circle me-1"></i>
                    BMR and TDEE are auto-calculated using the Mifflin-St Jeor equation.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
