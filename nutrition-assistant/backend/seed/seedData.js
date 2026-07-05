// seed/seedData.js
// ─────────────────────────────────────────────────────────────
// Run: npm run seed
// Populates the DB with 1 admin, 2 dietitians, 3 users,
// client profiles, meal plans, and 30 days of progress logs.
// ─────────────────────────────────────────────────────────────

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Client = require('../models/Client');
const MealPlan = require('../models/MealPlan');
const Progress = require('../models/Progress');

const seed = async () => {
  await connectDB();

  console.log('\n🌱 Seeding database — clearing existing data…');
  await Promise.all([
    User.deleteMany(),
    Client.deleteMany(),
    MealPlan.deleteMany(),
    Progress.deleteMany(),
  ]);

  // ── 1. Users ────────────────────────────────────────────────
  console.log('   Creating users…');
  const [admin, dietitian1, dietitian2, user1, user2, user3] = await User.create([
    {
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@nutrition.app',
      password: process.env.ADMIN_PASSWORD || 'Admin@1234',
      role: 'admin',
      isApproved: true,
    },
    {
      name: 'Dr. Priya Sharma',
      email: 'priya@nutrition.app',
      password: 'Dietitian@1234',
      role: 'dietitian',
      isApproved: true,
    },
    {
      name: 'Dr. Arjun Mehta',
      email: 'arjun@nutrition.app',
      password: 'Dietitian@1234',
      role: 'dietitian',
      isApproved: false, // Pending approval example
    },
    {
      name: 'Rahul Verma',
      email: 'rahul@nutrition.app',
      password: 'User@1234',
      role: 'user',
      isApproved: true,
    },
    {
      name: 'Sneha Patel',
      email: 'sneha@nutrition.app',
      password: 'User@1234',
      role: 'user',
      isApproved: true,
    },
    {
      name: 'Vikram Singh',
      email: 'vikram@nutrition.app',
      password: 'User@1234',
      role: 'user',
      isApproved: true,
    },
  ]);

  // ── 2. Client Profiles ──────────────────────────────────────
  console.log('   Creating client profiles (BMR/TDEE auto-calculated)…');
  const [client1, client2, client3] = await Client.create([
    {
      user: user1._id,
      age: 28,
      gender: 'male',
      heightCm: 175,
      weightKg: 80,
      activityLevel: 'moderately_active',
      goalType: 'lose_weight',
    },
    {
      user: user2._id,
      age: 24,
      gender: 'female',
      heightCm: 160,
      weightKg: 58,
      activityLevel: 'lightly_active',
      goalType: 'maintain',
    },
    {
      user: user3._id,
      age: 32,
      gender: 'male',
      heightCm: 182,
      weightKg: 75,
      activityLevel: 'very_active',
      goalType: 'gain_muscle',
    },
  ]);

  // ── 3. Meal Plans ───────────────────────────────────────────
  console.log('   Creating meal plans…');
  await MealPlan.create([
    {
      client: client1._id,
      dietitian: dietitian1._id,
      title: 'Rahul – Weight Loss Plan',
      day: 'monday',
      meals: [
        {
          mealTime: 'breakfast',
          items: [
            { name: 'Oats with low-fat milk', calories: 280, proteinG: 12, carbsG: 48, fatsG: 5, quantity: '1 bowl' },
            { name: 'Boiled egg', calories: 78, proteinG: 6, carbsG: 0.6, fatsG: 5, quantity: '1 large' },
          ],
        },
        {
          mealTime: 'lunch',
          items: [
            { name: 'Brown rice', calories: 215, proteinG: 5, carbsG: 45, fatsG: 2, quantity: '1 cup cooked' },
            { name: 'Dal tadka', calories: 180, proteinG: 10, carbsG: 22, fatsG: 6, quantity: '1 cup' },
            { name: 'Mixed salad', calories: 55, proteinG: 2, carbsG: 10, fatsG: 0.5, quantity: '1 plate' },
          ],
        },
        {
          mealTime: 'afternoon_snack',
          items: [
            { name: 'Apple', calories: 95, proteinG: 0.5, carbsG: 25, fatsG: 0.3, quantity: '1 medium' },
            { name: 'Almonds', calories: 82, proteinG: 3, carbsG: 3, fatsG: 7, quantity: '10 pieces' },
          ],
        },
        {
          mealTime: 'dinner',
          items: [
            { name: 'Grilled chicken breast', calories: 165, proteinG: 31, carbsG: 0, fatsG: 4, quantity: '100g' },
            { name: 'Steamed vegetables', calories: 85, proteinG: 3, carbsG: 15, fatsG: 0.5, quantity: '200g' },
            { name: 'Roti (whole wheat)', calories: 120, proteinG: 4, carbsG: 24, fatsG: 1, quantity: '2 small' },
          ],
        },
      ],
      notes: 'Maintain 500 kcal deficit. Drink 3L water daily.',
    },
    {
      client: client2._id,
      dietitian: dietitian1._id,
      title: 'Sneha – Maintenance Plan',
      day: 'monday',
      meals: [
        {
          mealTime: 'breakfast',
          items: [
            { name: 'Idli with sambar', calories: 250, proteinG: 9, carbsG: 45, fatsG: 4, quantity: '3 idlis' },
            { name: 'Green tea', calories: 2, proteinG: 0, carbsG: 0.5, fatsG: 0, quantity: '1 cup' },
          ],
        },
        {
          mealTime: 'lunch',
          items: [
            { name: 'Chapati', calories: 240, proteinG: 8, carbsG: 48, fatsG: 2, quantity: '3 medium' },
            { name: 'Paneer bhurji', calories: 220, proteinG: 14, carbsG: 6, fatsG: 16, quantity: '100g' },
            { name: 'Cucumber raita', calories: 80, proteinG: 4, carbsG: 8, fatsG: 3, quantity: '1 cup' },
          ],
        },
        {
          mealTime: 'dinner',
          items: [
            { name: 'Palak dal', calories: 200, proteinG: 12, carbsG: 28, fatsG: 5, quantity: '1 cup' },
            { name: 'Brown rice', calories: 215, proteinG: 5, carbsG: 45, fatsG: 2, quantity: '1 cup' },
          ],
        },
      ],
      notes: 'High fibre diet. Include seasonal fruits.',
    },
  ]);

  // ── 4. Progress Logs (30 days) ──────────────────────────────
  console.log('   Generating 30 days of progress logs for Rahul…');
  const progressLogs = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setUTCHours(0, 0, 0, 0);

    const weightTrend = 80 - (29 - i) * 0.07; // Losing ~0.07kg/day
    const calorieVariance = Math.floor(Math.random() * 200 - 100); // ±100 kcal random

    progressLogs.push({
      user: user1._id,
      date,
      currentWeightKg: Math.round(weightTrend * 10) / 10,
      caloriesConsumed: Math.max(1200, 1800 + calorieVariance),
      proteinConsumedG: 90 + Math.floor(Math.random() * 30),
      carbsConsumedG: 180 + Math.floor(Math.random() * 50),
      fatsConsumedG: 50 + Math.floor(Math.random() * 20),
      waterMl: 2500 + Math.floor(Math.random() * 500),
    });
  }
  await Progress.insertMany(progressLogs);

  // Sneha's logs
  const snehaLogs = [];
  for (let i = 14; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setUTCHours(0, 0, 0, 0);
    snehaLogs.push({
      user: user2._id,
      date,
      currentWeightKg: 58 + Math.round((Math.random() * 0.4 - 0.2) * 10) / 10,
      caloriesConsumed: 1750 + Math.floor(Math.random() * 150 - 75),
      proteinConsumedG: 70 + Math.floor(Math.random() * 20),
      carbsConsumedG: 200 + Math.floor(Math.random() * 40),
      fatsConsumedG: 55 + Math.floor(Math.random() * 15),
      waterMl: 2200 + Math.floor(Math.random() * 300),
    });
  }
  await Progress.insertMany(snehaLogs);

  console.log('\n✅ Seeding complete! Summary:');
  console.log('   Admin     : admin@nutrition.app / Admin@1234');
  console.log('   Dietitian : priya@nutrition.app / Dietitian@1234 (approved)');
  console.log('   Dietitian : arjun@nutrition.app / Dietitian@1234 (pending)');
  console.log('   User      : rahul@nutrition.app / User@1234');
  console.log('   User      : sneha@nutrition.app / User@1234');
  console.log('   User      : vikram@nutrition.app / User@1234\n');

  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
