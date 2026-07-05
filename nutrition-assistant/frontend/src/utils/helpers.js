// src/utils/helpers.js
// ─────────────────────────────────────────────────────────────
// Shared utility functions used across the frontend
// ─────────────────────────────────────────────────────────────

/**
 * Format a Date object or ISO string to a readable locale string.
 * @param {string|Date} date
 * @param {object} options — Intl.DateTimeFormat options
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '—';
  const defaults = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(date).toLocaleDateString('en-IN', { ...defaults, ...options });
};

/**
 * Format a number as a calorie string, e.g. 1850 → "1,850 kcal"
 */
export const formatCalories = (kcal) => {
  if (kcal == null) return '—';
  return `${Number(kcal).toLocaleString('en-IN')} kcal`;
};

/**
 * Calculate percentage, clamped to 0–999 to avoid wild progress bars.
 */
export const pct = (value, total) => {
  if (!total) return 0;
  return Math.min(999, Math.round((value / total) * 100));
};

/**
 * Bootstrap colour class for a calorie progress bar.
 * Green < 95%, Yellow 95–110%, Red > 110%
 */
export const calorieProgressColor = (consumed, target) => {
  const ratio = target ? consumed / target : 0;
  if (ratio > 1.1) return 'bg-danger';
  if (ratio > 0.95) return 'bg-warning';
  return 'bg-success';
};

/**
 * Get a greeting based on the current hour.
 */
export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

/**
 * Convert snake_case / underscore strings to Title Case.
 * e.g. "lose_weight" → "Lose Weight"
 */
export const toTitleCase = (str) => {
  if (!str) return '';
  return str
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

/**
 * Truncate a string to maxLen characters, appending "…" if trimmed.
 */
export const truncate = (str, maxLen = 40) => {
  if (!str) return '';
  return str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;
};

/**
 * Return the first letter of a name, uppercased (for avatars).
 */
export const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : '?');

/**
 * Generate a consistent hex colour from a string (for avatar backgrounds).
 */
export const stringToColor = (str = '') => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 42%)`;
};

/**
 * Day order for consistent weekly sorting.
 */
export const DAY_ORDER = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
];

/**
 * Human-readable meal time labels.
 */
export const MEAL_TIME_LABELS = {
  breakfast:          '🌅 Breakfast',
  mid_morning_snack:  '☕ Mid-Morning Snack',
  lunch:              '🌞 Lunch',
  afternoon_snack:    '🍎 Afternoon Snack',
  dinner:             '🌙 Dinner',
  post_workout:       '💪 Post-Workout',
};

/**
 * Activity level descriptions.
 */
export const ACTIVITY_LABELS = {
  sedentary:         'Sedentary (little/no exercise)',
  lightly_active:    'Lightly Active (1–3 days/week)',
  moderately_active: 'Moderately Active (3–5 days/week)',
  very_active:       'Very Active (6–7 days/week)',
  extra_active:      'Extra Active (physical job + exercise)',
};

/**
 * Goal type descriptions.
 */
export const GOAL_LABELS = {
  lose_weight:  'Lose Weight',
  maintain:     'Maintain Weight',
  gain_muscle:  'Gain Muscle',
};

/**
 * Role badge colours (Bootstrap bg classes).
 */
export const ROLE_BADGE_COLOR = {
  admin:     'danger',
  dietitian: 'warning',
  user:      'success',
};

/**
 * Build Chart.js gradient fill for line charts.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} color  — hex or rgb colour
 */
export const buildGradient = (ctx, color) => {
  if (!ctx) return color;
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, `${color}55`);
  gradient.addColorStop(1, `${color}00`);
  return gradient;
};

/**
 * Default Chart.js options (axes, legend, responsive).
 */
export const defaultChartOptions = (yLabel = '') => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(17,24,39,0.9)',
      titleFont: { size: 12, weight: '600' },
      bodyFont: { size: 11 },
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    y: {
      grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
      ticks: { font: { size: 11 }, color: '#9ca3af' },
      ...(yLabel ? { title: { display: true, text: yLabel, font: { size: 11 }, color: '#9ca3af' } } : {}),
    },
    x: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: '#9ca3af' },
    },
  },
});
