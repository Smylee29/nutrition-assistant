// routes/progressRoutes.js
const express = require('express');
const { body } = require('express-validator');
const {
  logProgress,
  getMyProgress,
  getUserProgress,
  deleteLog,
} = require('../controllers/progressController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const logValidation = [
  body('currentWeightKg').isFloat({ min: 1, max: 500 }).withMessage('Valid weight required'),
  body('caloriesConsumed').isFloat({ min: 0 }).withMessage('Valid calorie count required'),
];

router.route('/')
  .post(protect, logValidation, logProgress)
  .get(protect, getMyProgress);

router.get('/user/:userId', protect, authorize('admin', 'dietitian'), getUserProgress);

router.delete('/:id', protect, deleteLog);

module.exports = router;
