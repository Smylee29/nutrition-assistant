// src/__tests__/helpers.test.js
// Basic unit tests for utility functions — runs with: npm test

import {
  formatDate,
  formatCalories,
  pct,
  calorieProgressColor,
  getGreeting,
  toTitleCase,
  truncate,
  getInitial,
} from '../utils/helpers';

describe('helpers.js', () => {
  test('formatDate returns dash for null', () => {
    expect(formatDate(null)).toBe('—');
  });

  test('formatDate formats ISO date string', () => {
    const result = formatDate('2024-01-15');
    expect(result).toMatch(/Jan/);
    expect(result).toMatch(/2024/);
  });

  test('formatCalories formats number with kcal suffix', () => {
    expect(formatCalories(1850)).toContain('kcal');
    expect(formatCalories(null)).toBe('—');
  });

  test('pct calculates percentage correctly', () => {
    expect(pct(180, 200)).toBe(90);
    expect(pct(0, 0)).toBe(0);
    expect(pct(2000, 100)).toBe(999); // clamped
  });

  test('calorieProgressColor returns correct classes', () => {
    expect(calorieProgressColor(1500, 2000)).toBe('bg-success');   // 75%
    expect(calorieProgressColor(2000, 2000)).toBe('bg-warning');   // 100% > 95%
    expect(calorieProgressColor(2300, 2000)).toBe('bg-danger');    // 115% > 110%
  });

  test('toTitleCase converts snake_case', () => {
    expect(toTitleCase('lose_weight')).toBe('Lose Weight');
    expect(toTitleCase('gain_muscle')).toBe('Gain Muscle');
  });

  test('truncate clips long strings', () => {
    const long = 'a'.repeat(60);
    const result = truncate(long, 40);
    expect(result.length).toBeLessThanOrEqual(43); // 40 + '…'
    expect(result.endsWith('…')).toBe(true);
  });

  test('truncate does not clip short strings', () => {
    expect(truncate('Short text', 40)).toBe('Short text');
  });

  test('getInitial returns first letter uppercased', () => {
    expect(getInitial('rahul')).toBe('R');
    expect(getInitial('')).toBe('?');
  });

  test('getGreeting returns a non-empty string', () => {
    const greeting = getGreeting();
    expect(['Good morning', 'Good afternoon', 'Good evening']).toContain(greeting);
  });
});
