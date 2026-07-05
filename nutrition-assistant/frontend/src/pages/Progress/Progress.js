// src/pages/Progress/Progress.js
import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Progress = () => {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    currentWeightKg: '', caloriesConsumed: '',
    proteinConsumedG: '', carbsConsumedG: '', fatsConsumedG: '',
    waterMl: '', notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/progress?limit=30');
      setLogs(data.data.sort((a, b) => new Date(a.date) - new Date(b.date)));
    } catch { toast.error('Failed to load progress'); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/progress', {
        ...form,
        currentWeightKg: Number(form.currentWeightKg),
        caloriesConsumed: Number(form.caloriesConsumed),
        proteinConsumedG: Number(form.proteinConsumedG) || 0,
        carbsConsumedG: Number(form.carbsConsumedG) || 0,
        fatsConsumedG: Number(form.fatsConsumedG) || 0,
        waterMl: Number(form.waterMl) || 0,
      });
      toast.success('Progress logged!');
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save log');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this log?')) return;
    try {
      await api.delete(`/progress/${id}`);
      toast.success('Log deleted');
      setLogs(logs.filter(l => l._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  const labels = logs.map(l => new Date(l.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));

  const weightChartData = {
    labels,
    datasets: [{
      label: 'Weight (kg)',
      data: logs.map(l => l.currentWeightKg),
      borderColor: '#1a6b3c',
      backgroundColor: 'rgba(26,107,60,0.08)',
      fill: true, tension: 0.4,
      pointBackgroundColor: '#1a6b3c', pointRadius: 5,
    }],
  };

  const calorieChartData = {
    labels,
    datasets: [{
      label: 'Calories Consumed',
      data: logs.map(l => l.caloriesConsumed),
      borderColor: '#f59e0b',
      backgroundColor: 'rgba(245,158,11,0.08)',
      fill: true, tension: 0.4,
      pointBackgroundColor: '#f59e0b', pointRadius: 5,
    }],
  };

  const chartOpts = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { grid: { color: '#f0f0f0' } },
      x: { grid: { display: false } },
    },
  };

  return (
    <div className="container-fluid px-4 py-4">
      <h4 className="fw-bold mb-4">
        <i className="bi bi-graph-up me-2 text-success"></i>Progress Tracker
      </h4>

      <div className="row g-4">
        {/* Log Form */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Log Today's Progress</h6>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Date</label>
                  <input type="date" name="date" className="form-control" value={form.date} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Weight (kg) *</label>
                  <input type="number" name="currentWeightKg" className="form-control" value={form.currentWeightKg}
                    onChange={handleChange} step="0.1" min="1" required placeholder="e.g. 78.5" />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Calories Consumed *</label>
                  <input type="number" name="caloriesConsumed" className="form-control" value={form.caloriesConsumed}
                    onChange={handleChange} min="0" required placeholder="e.g. 1800" />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Protein (g)</label>
                    <input type="number" name="proteinConsumedG" className="form-control form-control-sm"
                      value={form.proteinConsumedG} onChange={handleChange} min="0" placeholder="90" />
                  </div>
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Carbs (g)</label>
                    <input type="number" name="carbsConsumedG" className="form-control form-control-sm"
                      value={form.carbsConsumedG} onChange={handleChange} min="0" placeholder="200" />
                  </div>
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Fats (g)</label>
                    <input type="number" name="fatsConsumedG" className="form-control form-control-sm"
                      value={form.fatsConsumedG} onChange={handleChange} min="0" placeholder="60" />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Water (ml)</label>
                  <input type="number" name="waterMl" className="form-control" value={form.waterMl}
                    onChange={handleChange} min="0" placeholder="e.g. 2500" />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Notes</label>
                  <textarea name="notes" className="form-control" rows={2} value={form.notes}
                    onChange={handleChange} placeholder="How are you feeling today?" />
                </div>
                <button type="submit" className="btn w-100 text-white fw-semibold"
                  style={{ background: 'linear-gradient(135deg,#1a6b3c,#2d9e5f)' }} disabled={saving}>
                  {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : 'Save Log'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="col-lg-8">
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-3">
                  <h6 className="fw-bold mb-2 small">Weight Trend</h6>
                  {logs.length > 1
                    ? <Line data={weightChartData} options={chartOpts} height={180} />
                    : <p className="text-muted small text-center py-5">Log at least 2 days to see trend</p>}
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-3">
                  <h6 className="fw-bold mb-2 small">Calorie Trend</h6>
                  {logs.length > 1
                    ? <Line data={calorieChartData} options={chartOpts} height={180} />
                    : <p className="text-muted small text-center py-5">Log at least 2 days to see trend</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Log History Table */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Log History</h6>
              {loading ? (
                <div className="text-center py-3"><div className="spinner-border spinner-border-sm text-success" /></div>
              ) : logs.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-journal-x fs-2 opacity-25"></i>
                  <p className="small mt-2">No logs yet. Start tracking today!</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th className="small">Date</th>
                        <th className="small">Weight</th>
                        <th className="small">Calories</th>
                        <th className="small">Protein</th>
                        <th className="small">Carbs</th>
                        <th className="small">Fats</th>
                        <th className="small">Water</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...logs].reverse().map(log => (
                        <tr key={log._id}>
                          <td className="small">{new Date(log.date).toLocaleDateString('en-IN')}</td>
                          <td className="small fw-semibold">{log.currentWeightKg} kg</td>
                          <td className="small">{log.caloriesConsumed}</td>
                          <td className="small text-success">{log.proteinConsumedG}g</td>
                          <td className="small text-warning">{log.carbsConsumedG}g</td>
                          <td className="small text-danger">{log.fatsConsumedG}g</td>
                          <td className="small text-primary">{log.waterMl}ml</td>
                          <td>
                            <button className="btn btn-sm btn-outline-danger py-0 px-1"
                              onClick={() => handleDelete(log._id)}>
                              <i className="bi bi-trash3 small"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;
