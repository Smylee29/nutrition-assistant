// controllers/progressController.js
const { validationResult } = require('express-validator');
const Progress = require('../models/Progress');

// @desc    Log today's progress
// @route   POST /api/progress
// @access  Private (user)
exports.logProgress = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { date, currentWeightKg, caloriesConsumed, proteinConsumedG, carbsConsumedG, fatsConsumedG, waterMl, notes } = req.body;

    // Normalize date to midnight UTC for uniqueness check
    const logDate = date ? new Date(date) : new Date();
    logDate.setUTCHours(0, 0, 0, 0);

    // Upsert: one log per user per day
    const log = await Progress.findOneAndUpdate(
      { user: req.user._id, date: logDate },
      { currentWeightKg, caloriesConsumed, proteinConsumedG, carbsConsumedG, fatsConsumedG, waterMl, notes },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

// @desc    Get my progress history
// @route   GET /api/progress
// @access  Private
exports.getMyProgress = async (req, res, next) => {
  try {
    const { limit = 30, startDate, endDate } = req.query;

    const query = { user: req.user._id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const logs = await Progress.find(query)
      .sort({ date: 1 })
      .limit(Number(limit));

    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};

// @desc    Get progress for a specific user (admin/dietitian)
// @route   GET /api/progress/user/:userId
// @access  Private (admin, dietitian)
exports.getUserProgress = async (req, res, next) => {
  try {
    const logs = await Progress.find({ user: req.params.userId })
      .sort({ date: 1 })
      .limit(90);

    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a specific progress log
// @route   DELETE /api/progress/:id
// @access  Private
exports.deleteLog = async (req, res, next) => {
  try {
    const log = await Progress.findById(req.params.id);
    if (!log) return res.status(404).json({ success: false, message: 'Log not found.' });

    if (log.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await log.deleteOne();
    res.status(200).json({ success: true, message: 'Progress log deleted.' });
  } catch (err) {
    next(err);
  }
};
