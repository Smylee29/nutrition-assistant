// models/Client.js
const mongoose = require('mongoose');

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,        // Little or no exercise
  lightly_active: 1.375, // Light exercise 1-3 days/week
  moderately_active: 1.55, // Moderate exercise 3-5 days/week
  very_active: 1.725,    // Hard exercise 6-7 days/week
  extra_active: 1.9,     // Very hard exercise & physical job
};

const ClientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be positive'],
      max: [120, 'Age seems invalid'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: [true, 'Gender is required'],
    },
    heightCm: {
      type: Number,
      required: [true, 'Height is required'],
      min: 50,
      max: 300,
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: 1,
      max: 500,
    },
    activityLevel: {
      type: String,
      enum: Object.keys(ACTIVITY_MULTIPLIERS),
      default: 'sedentary',
    },
    goalType: {
      type: String,
      enum: ['lose_weight', 'maintain', 'gain_muscle'],
      default: 'maintain',
    },
    targetCalories: {
      type: Number,
      default: null,
    },
    // Calculated fields (auto-computed on save)
    bmr: { type: Number, default: 0 },
    tdee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/**
 * Auto-calculate BMR (Mifflin-St Jeor equation) and TDEE before saving.
 *
 * Male:   BMR = 10×weight(kg) + 6.25×height(cm) − 5×age + 5
 * Female: BMR = 10×weight(kg) + 6.25×height(cm) − 5×age − 161
 */
ClientSchema.pre('save', function (next) {
  const { weightKg, heightCm, age, gender, activityLevel } = this;

  if (weightKg && heightCm && age && gender) {
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    this.bmr = Math.round(gender === 'male' ? base + 5 : base - 161);
    const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.2;
    this.tdee = Math.round(this.bmr * multiplier);

    // Auto-set target calories if not manually overridden
    if (!this.targetCalories) {
      if (this.goalType === 'lose_weight') this.targetCalories = this.tdee - 500;
      else if (this.goalType === 'gain_muscle') this.targetCalories = this.tdee + 300;
      else this.targetCalories = this.tdee;
    }
  }
  next();
});

module.exports = mongoose.model('Client', ClientSchema);
