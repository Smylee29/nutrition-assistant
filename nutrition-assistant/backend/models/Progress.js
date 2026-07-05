// models/Progress.js
const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: () => new Date().setHours(0, 0, 0, 0), // Normalize to day start
    },
    currentWeightKg: {
      type: Number,
      required: [true, 'Weight log is required'],
      min: 1,
      max: 500,
    },
    caloriesConsumed: {
      type: Number,
      required: [true, 'Calories consumed is required'],
      min: 0,
    },
    proteinConsumedG: { type: Number, default: 0 },
    carbsConsumedG: { type: Number, default: 0 },
    fatsConsumedG: { type: Number, default: 0 },
    waterMl: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Compound index: one log per user per day
ProgressSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Progress', ProgressSchema);
