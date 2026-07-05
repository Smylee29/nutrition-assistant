// models/MealPlan.js
const mongoose = require('mongoose');

const MealItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    calories: { type: Number, required: true, min: 0 },
    proteinG: { type: Number, default: 0, min: 0 },
    carbsG: { type: Number, default: 0, min: 0 },
    fatsG: { type: Number, default: 0, min: 0 },
    quantity: { type: String, default: '1 serving' }, // e.g. "200g", "1 cup"
  },
  { _id: true }
);

const MealSchema = new mongoose.Schema(
  {
    mealTime: {
      type: String,
      enum: ['breakfast', 'mid_morning_snack', 'lunch', 'afternoon_snack', 'dinner', 'post_workout'],
      required: true,
    },
    items: [MealItemSchema],
    // Totals — auto-computed
    totalCalories: { type: Number, default: 0 },
    totalProtein: { type: Number, default: 0 },
    totalCarbs: { type: Number, default: 0 },
    totalFats: { type: Number, default: 0 },
  },
  { _id: true }
);

const MealPlanSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    dietitian: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Meal plan title is required'],
      trim: true,
    },
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true,
    },
    meals: [MealSchema],
    notes: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    // Daily totals — auto-computed
    dailyCalories: { type: Number, default: 0 },
    dailyProtein: { type: Number, default: 0 },
    dailyCarbs: { type: Number, default: 0 },
    dailyFats: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/** Auto-aggregate per-meal and daily totals before saving */
MealPlanSchema.pre('save', function (next) {
  let dayCalories = 0, dayProtein = 0, dayCarbs = 0, dayFats = 0;

  this.meals.forEach((meal) => {
    let mCal = 0, mPro = 0, mCar = 0, mFat = 0;
    meal.items.forEach((item) => {
      mCal += item.calories;
      mPro += item.proteinG;
      mCar += item.carbsG;
      mFat += item.fatsG;
    });
    meal.totalCalories = Math.round(mCal);
    meal.totalProtein = Math.round(mPro * 10) / 10;
    meal.totalCarbs = Math.round(mCar * 10) / 10;
    meal.totalFats = Math.round(mFat * 10) / 10;
    dayCalories += mCal;
    dayProtein += mPro;
    dayCarbs += mCar;
    dayFats += mFat;
  });

  this.dailyCalories = Math.round(dayCalories);
  this.dailyProtein = Math.round(dayProtein * 10) / 10;
  this.dailyCarbs = Math.round(dayCarbs * 10) / 10;
  this.dailyFats = Math.round(dayFats * 10) / 10;
  next();
});

module.exports = mongoose.model('MealPlan', MealPlanSchema);
