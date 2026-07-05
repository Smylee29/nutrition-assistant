// src/pages/Dashboard/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

// ── Reusable stat card ──────────────────────────────────────
const StatCard = ({ icon, title, value, sub, color, link }) => (
  <div className="col-sm-6 col-xl-3">
    <div className="card border-0 shadow-sm h-100 rounded-4 hover-shadow">
      <div className="card-body p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="rounded-3 p-2" style={{ background: `${color}22` }}>
            <i className={`bi ${icon} fs-4`} style={{ color }}></i>
          </div>
          {link && (
            <Link to={link} className="btn btn-sm btn-light rounded-3">
              <i className="bi bi-arrow-right"></i>
            </Link>
          )}
        </div>
        <div className="fs-3 fw-bold mb-0">{value}</div>
        <div className="text-muted small">{title}</div>
        {sub && <div className="small mt-1" style={{ color }}>{sub}</div>}
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, progressRes, plansRes] = await Promise.allSettled([
          api.get('/clients/profile'),
          api.get('/progress?limit=30'),
          api.get('/mealplans/mine'),
        ]);
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data.data);
        if (progressRes.status === 'fulfilled') setProgress(progressRes.value.data.data);
        if (plansRes.status === 'fulfilled') setMealPlans(plansRes.value.data.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success" />
      </div>
    );
  }

  // Chart data
  const last7Progress = progress.slice(-7);
  const weightLabels = last7Progress.map(p => new Date(p.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
  const weightData = last7Progress.map(p => p.currentWeightKg);
  const calorieData = last7Progress.map(p => p.caloriesConsumed);

  const latestProgress = progress[progress.length - 1];
  const targetCalories = profile?.targetCalories || 2000;
  const todayCalories = latestProgress?.caloriesConsumed || 0;
  const caloriePercent = Math.min(100, Math.round((todayCalories / targetCalories) * 100));

  // Macro doughnut (latest log)
  const macroData = {
    labels: ['Protein (g)', 'Carbs (g)', 'Fats (g)'],
    datasets: [{
      data: [
        latestProgress?.proteinConsumedG || 0,
        latestProgress?.carbsConsumedG || 0,
        latestProgress?.fatsConsumedG || 0,
      ],
      backgroundColor: ['#2d9e5f', '#f59e0b', '#ef4444'],
      borderWidth: 0,
    }],
  };

  // Weekly calorie bar chart
  const calorieBarData = {
    labels: weightLabels,
    datasets: [
      {
        label: 'Calories Consumed',
        data: calorieData,
        backgroundColor: 'rgba(45, 158, 95, 0.7)',
        borderRadius: 6,
      },
      {
        label: 'Target',
        data: Array(weightLabels.length).fill(targetCalories),
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: '#ef4444',
        borderWidth: 2,
        type: 'line',
        fill: false,
        pointRadius: 0,
        tension: 0,
      },
    ],
  };

  // Weight trend line chart
  const weightLineData = {
    labels: weightLabels,
    datasets: [{
      label: 'Weight (kg)',
      data: weightData,
      borderColor: '#1a6b3c',
      backgroundColor: 'rgba(26, 107, 60, 0.08)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#1a6b3c',
      pointRadius: 4,
    }],
  };

  const chartOptions = (label) => ({
    responsive: true,
    plugins: { legend: { display: false }, title: { display: false } },
    scales: {
      y: { grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
    },
  });

  return (
    <div className="container-fluid px-4 py-4">

      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
        <div>
          <h4 className="fw-bold mb-1">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span style={{ color: '#1a6b3c' }}>{user?.name?.split(' ')[0]}</span> 👋
          </h4>
          <p className="text-muted mb-0 small">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/progress" className="btn btn-sm text-white" style={{ background: '#1a6b3c' }}>
          <i className="bi bi-plus-circle me-2"></i>Log Today's Progress
        </Link>
      </div>

      {/* Setup Banner */}
      {!profile && (
        <div className="alert border-0 rounded-4 mb-4 d-flex align-items-center gap-3"
          style={{ background: 'linear-gradient(135deg, #fff7ed, #fed7aa)' }}>
          <i className="bi bi-exclamation-triangle-fill fs-4 text-warning"></i>
          <div>
            <strong>Complete your profile</strong> to unlock BMR/TDEE calculations and personalized targets.{' '}
            <Link to="/profile" className="fw-semibold">Set up now →</Link>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <StatCard
          icon="bi-fire"
          title="Daily Calorie Target"
          value={`${targetCalories} kcal`}
          sub={profile ? `BMR: ${profile.bmr} | TDEE: ${profile.tdee}` : 'Set profile to calculate'}
          color="#ef4444"
          link="/profile"
        />
        <StatCard
          icon="bi-lightning-charge-fill"
          title="Calories Today"
          value={`${todayCalories} kcal`}
          sub={latestProgress ? `${caloriePercent}% of daily target` : 'No log today'}
          color="#f59e0b"
          link="/progress"
        />
        <StatCard
          icon="bi-speedometer2"
          title="Current Weight"
          value={latestProgress ? `${latestProgress.currentWeightKg} kg` : '—'}
          sub={profile ? `Goal: ${profile.goalType?.replace('_', ' ')}` : 'Log your weight'}
          color="#2d9e5f"
          link="/progress"
        />
        <StatCard
          icon="bi-journal-check"
          title="Active Meal Plans"
          value={mealPlans.length}
          sub={mealPlans.length > 0 ? `Latest: ${mealPlans[0]?.title?.slice(0, 20)}…` : 'No plans assigned yet'}
          color="#8b5cf6"
          link="/meal-plans"
        />
      </div>

      {/* Calorie Progress Bar */}
      {latestProgress && (
        <div className="card border-0 shadow-sm rounded-4 mb-4 p-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold">Today's Calorie Progress</span>
              <span className="text-muted small">{todayCalories} / {targetCalories} kcal</span>
            </div>
            <div className="progress rounded-pill" style={{ height: 12 }}>
              <div
                className={`progress-bar rounded-pill ${caloriePercent > 100 ? 'bg-danger' : 'bg-success'}`}
                style={{ width: `${caloriePercent}%`, transition: 'width 0.6s ease' }}
              />
            </div>
            <div className="d-flex justify-content-between mt-2 small text-muted">
              <span>0 kcal</span>
              <span className={caloriePercent > 100 ? 'text-danger fw-semibold' : 'text-success fw-semibold'}>
                {caloriePercent > 100 ? `${caloriePercent - 100}% over target` : `${100 - caloriePercent}% remaining`}
              </span>
              <span>{targetCalories} kcal</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        {/* Weight Trend */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">
                <i className="bi bi-graph-up me-2 text-success"></i>Weight Trend (7 Days)
              </h6>
              {weightData.length > 1 ? (
                <Line data={weightLineData} options={chartOptions('Weight')} height={160} />
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center text-muted py-5">
                  <i className="bi bi-graph-up fs-1 mb-2 opacity-25"></i>
                  <p className="small mb-0">Log weight for at least 2 days to see trend</p>
                  <Link to="/progress" className="btn btn-sm btn-outline-success mt-2">Start Logging</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Macro Doughnut */}
        <div className="col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">
                <i className="bi bi-pie-chart me-2 text-warning"></i>Today's Macros
              </h6>
              {latestProgress ? (
                <>
                  <Doughnut
                    data={macroData}
                    options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 10 } } }, cutout: '65%' }}
                    height={200}
                  />
                  <div className="mt-3 d-flex flex-column gap-1">
                    {[
                      { label: 'Protein', val: latestProgress.proteinConsumedG, color: '#2d9e5f', unit: 'g' },
                      { label: 'Carbs', val: latestProgress.carbsConsumedG, color: '#f59e0b', unit: 'g' },
                      { label: 'Fats', val: latestProgress.fatsConsumedG, color: '#ef4444', unit: 'g' },
                    ].map(m => (
                      <div key={m.label} className="d-flex justify-content-between align-items-center">
                        <span className="small d-flex align-items-center gap-1">
                          <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: m.color }} />
                          {m.label}
                        </span>
                        <span className="small fw-semibold">{m.val}{m.unit}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center text-muted py-5">
                  <i className="bi bi-pie-chart fs-1 mb-2 opacity-25"></i>
                  <p className="small mb-0">No macro data for today</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calorie Bar Chart */}
        <div className="col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">
                <i className="bi bi-bar-chart me-2 text-danger"></i>Weekly Calories
              </h6>
              {calorieData.length > 0 ? (
                <Bar data={calorieBarData} options={{ ...chartOptions(), plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#f5f5f5' } }, x: { grid: { display: false } } } }} height={200} />
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center text-muted py-5">
                  <i className="bi bi-bar-chart fs-1 mb-2 opacity-25"></i>
                  <p className="small mb-0">No data yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Meal Plans */}
      {mealPlans.length > 0 && (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className="bi bi-journal-richtext me-2 text-primary"></i>Your Meal Plans
              </h6>
              <Link to="/meal-plans" className="btn btn-sm btn-outline-primary">View All</Link>
            </div>
            <div className="row g-3">
              {mealPlans.slice(0, 3).map(plan => (
                <div key={plan._id} className="col-md-4">
                  <div className="card border-0 bg-light rounded-3">
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge bg-success text-capitalize">{plan.day}</span>
                        <span className="small text-muted">{plan.dailyCalories} kcal</span>
                      </div>
                      <h6 className="fw-semibold small mb-1 text-truncate">{plan.title}</h6>
                      <p className="text-muted mb-0" style={{ fontSize: '0.75rem' }}>
                        {plan.meals.length} meals · By {plan.dietitian?.name}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
