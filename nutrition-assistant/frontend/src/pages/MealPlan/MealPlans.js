// src/pages/MealPlan/MealPlans.js
import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MEAL_TIME_LABELS = {
  breakfast: '🌅 Breakfast',
  mid_morning_snack: '☕ Mid-Morning Snack',
  lunch: '🌞 Lunch',
  afternoon_snack: '🍎 Afternoon Snack',
  dinner: '🌙 Dinner',
  post_workout: '💪 Post-Workout',
};

const MealPlans = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState('monday');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    clientId: '', title: '', day: 'monday', notes: '',
    meals: [{ mealTime: 'breakfast', items: [{ name: '', calories: '', proteinG: '', carbsG: '', fatsG: '', quantity: '1 serving' }] }],
  });
  const [saving, setSaving] = useState(false);

  const isDietitianOrAdmin = user?.role === 'dietitian' || user?.role === 'admin';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const plansRes = isDietitianOrAdmin
          ? await api.get('/mealplans/mine').catch(() => ({ data: { data: [] } }))
          : await api.get('/mealplans/mine');
        setPlans(plansRes.data.data || []);
        if (isDietitianOrAdmin) {
          const clientsRes = await api.get('/clients').catch(() => ({ data: { data: [] } }));
          setClients(clientsRes.data.data || []);
        }
      } catch { toast.error('Failed to load meal plans'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [isDietitianOrAdmin]);

  const plansForDay = plans.filter(p => p.day === activeDay);

  const addItem = (mealIdx) => {
    const meals = [...form.meals];
    meals[mealIdx].items.push({ name: '', calories: '', proteinG: '', carbsG: '', fatsG: '', quantity: '1 serving' });
    setForm({ ...form, meals });
  };

  const updateItem = (mealIdx, itemIdx, field, val) => {
    const meals = [...form.meals];
    meals[mealIdx].items[itemIdx][field] = val;
    setForm({ ...form, meals });
  };

  const addMeal = () => {
    setForm({
      ...form,
      meals: [...form.meals, { mealTime: 'lunch', items: [{ name: '', calories: '', proteinG: '', carbsG: '', fatsG: '', quantity: '1 serving' }] }],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        meals: form.meals.map(m => ({
          ...m,
          items: m.items.map(i => ({
            ...i,
            calories: Number(i.calories),
            proteinG: Number(i.proteinG) || 0,
            carbsG: Number(i.carbsG) || 0,
            fatsG: Number(i.fatsG) || 0,
          })),
        })),
      };
      const { data } = await api.post('/mealplans', payload);
      setPlans([...plans, data.data]);
      toast.success('Meal plan created!');
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create meal plan');
    } finally {
      setSaving(false);
    }
  };

  const deletePlan = async (id) => {
    if (!window.confirm('Delete this meal plan?')) return;
    try {
      await api.delete(`/mealplans/${id}`);
      setPlans(plans.filter(p => p._id !== id));
      toast.success('Meal plan deleted');
    } catch { toast.error('Delete failed'); }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-success" />
    </div>
  );

  return (
    <div className="container-fluid px-4 py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <h4 className="fw-bold mb-0">
          <i className="bi bi-journal-richtext me-2 text-success"></i>Meal Plans
        </h4>
        {isDietitianOrAdmin && (
          <button className="btn text-white fw-semibold" style={{ background: '#1a6b3c' }}
            onClick={() => setShowForm(!showForm)}>
            <i className={`bi bi-${showForm ? 'x-lg' : 'plus-circle'} me-2`}></i>
            {showForm ? 'Cancel' : 'Create Meal Plan'}
          </button>
        )}
      </div>

      {/* Create Form */}
      {showForm && isDietitianOrAdmin && (
        <div className="card border-0 shadow rounded-4 mb-4">
          <div className="card-body p-4">
            <h6 className="fw-bold mb-3">Create New Meal Plan</h6>
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Client *</label>
                  <select className="form-select" value={form.clientId}
                    onChange={e => setForm({ ...form, clientId: e.target.value })} required>
                    <option value="">Select client…</option>
                    {clients.map(c => (
                      <option key={c._id} value={c._id}>{c.user?.name} ({c.user?.email})</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Title *</label>
                  <input type="text" className="form-control" placeholder="e.g. Weight Loss – Week 1"
                    value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Day *</label>
                  <select className="form-select" value={form.day}
                    onChange={e => setForm({ ...form, day: e.target.value })}>
                    {DAY_ORDER.map(d => <option key={d} value={d} className="text-capitalize">{d}</option>)}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Notes</label>
                  <input type="text" className="form-control" placeholder="Special instructions…"
                    value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>

              {form.meals.map((meal, mIdx) => (
                <div key={mIdx} className="card bg-light border-0 rounded-3 mb-3">
                  <div className="card-body p-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <select className="form-select form-select-sm w-auto"
                        value={meal.mealTime}
                        onChange={e => { const m = [...form.meals]; m[mIdx].mealTime = e.target.value; setForm({ ...form, meals: m }); }}>
                        {Object.entries(MEAL_TIME_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead><tr>
                          <th className="small">Food Item</th>
                          <th className="small">Cal</th>
                          <th className="small">Protein(g)</th>
                          <th className="small">Carbs(g)</th>
                          <th className="small">Fats(g)</th>
                          <th className="small">Qty</th>
                        </tr></thead>
                        <tbody>
                          {meal.items.map((item, iIdx) => (
                            <tr key={iIdx}>
                              <td><input type="text" className="form-control form-control-sm" placeholder="e.g. Oats"
                                value={item.name} onChange={e => updateItem(mIdx, iIdx, 'name', e.target.value)} required /></td>
                              <td><input type="number" className="form-control form-control-sm" placeholder="280"
                                value={item.calories} onChange={e => updateItem(mIdx, iIdx, 'calories', e.target.value)} required min="0" /></td>
                              <td><input type="number" className="form-control form-control-sm" placeholder="12"
                                value={item.proteinG} onChange={e => updateItem(mIdx, iIdx, 'proteinG', e.target.value)} min="0" /></td>
                              <td><input type="number" className="form-control form-control-sm" placeholder="45"
                                value={item.carbsG} onChange={e => updateItem(mIdx, iIdx, 'carbsG', e.target.value)} min="0" /></td>
                              <td><input type="number" className="form-control form-control-sm" placeholder="5"
                                value={item.fatsG} onChange={e => updateItem(mIdx, iIdx, 'fatsG', e.target.value)} min="0" /></td>
                              <td><input type="text" className="form-control form-control-sm" placeholder="1 bowl"
                                value={item.quantity} onChange={e => updateItem(mIdx, iIdx, 'quantity', e.target.value)} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button type="button" className="btn btn-sm btn-outline-secondary mt-2"
                      onClick={() => addItem(mIdx)}>
                      <i className="bi bi-plus me-1"></i>Add Item
                    </button>
                  </div>
                </div>
              ))}

              <div className="d-flex gap-2 mt-2">
                <button type="button" className="btn btn-outline-success btn-sm" onClick={addMeal}>
                  <i className="bi bi-plus-circle me-1"></i>Add Meal
                </button>
                <button type="submit" className="btn text-white btn-sm fw-semibold"
                  style={{ background: '#1a6b3c' }} disabled={saving}>
                  {saving ? 'Saving…' : 'Save Meal Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Day Tabs */}
      <ul className="nav nav-pills mb-4 flex-wrap gap-1">
        {DAY_ORDER.map(day => (
          <li key={day} className="nav-item">
            <button
              className={`nav-link text-capitalize ${activeDay === day ? 'active' : 'text-secondary'}`}
              style={activeDay === day ? { background: '#1a6b3c' } : {}}
              onClick={() => setActiveDay(day)}
            >
              {day.slice(0, 3)}
              {plans.filter(p => p.day === day).length > 0 && (
                <span className="badge rounded-pill bg-warning text-dark ms-1" style={{ fontSize: '0.6rem' }}>
                  {plans.filter(p => p.day === day).length}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {/* Plans for selected day */}
      {plansForDay.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-journal-x fs-1 opacity-25"></i>
          <p className="mt-2">No meal plans for {activeDay}.</p>
        </div>
      ) : (
        <div className="row g-4">
          {plansForDay.map(plan => (
            <div key={plan._id} className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 className="fw-bold mb-1">{plan.title}</h6>
                      <p className="text-muted small mb-0">By {plan.dietitian?.name}</p>
                    </div>
                    <div className="d-flex flex-column align-items-end gap-1">
                      <span className="badge bg-success">{plan.dailyCalories} kcal</span>
                      {isDietitianOrAdmin && (
                        <button className="btn btn-sm btn-outline-danger py-0"
                          onClick={() => deletePlan(plan._id)}>
                          <i className="bi bi-trash3 small"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Macro row */}
                  <div className="d-flex gap-3 mb-3">
                    {[
                      { label: 'Protein', val: plan.dailyProtein, color: '#2d9e5f' },
                      { label: 'Carbs', val: plan.dailyCarbs, color: '#f59e0b' },
                      { label: 'Fats', val: plan.dailyFats, color: '#ef4444' },
                    ].map(m => (
                      <span key={m.label} className="badge rounded-pill px-2" style={{ background: `${m.color}22`, color: m.color }}>
                        {m.label}: {m.val}g
                      </span>
                    ))}
                  </div>

                  {/* Meals accordion */}
                  {plan.meals.map((meal, i) => (
                    <div key={i} className="border-0 bg-light rounded-3 p-3 mb-2">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="fw-semibold small">{MEAL_TIME_LABELS[meal.mealTime] || meal.mealTime}</span>
                        <span className="text-muted small">{meal.totalCalories} kcal</span>
                      </div>
                      {meal.items.map((item, j) => (
                        <div key={j} className="d-flex justify-content-between align-items-center small text-muted py-1 border-top">
                          <span>{item.name} <em className="opacity-50">({item.quantity})</em></span>
                          <span>{item.calories} kcal</span>
                        </div>
                      ))}
                    </div>
                  ))}

                  {plan.notes && (
                    <div className="alert alert-light border-0 mt-2 py-2 small">
                      <i className="bi bi-sticky me-1"></i>{plan.notes}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MealPlans;
