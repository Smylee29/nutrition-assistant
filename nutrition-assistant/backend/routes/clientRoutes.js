// routes/clientRoutes.js
const express = require('express');
const { body } = require('express-validator');
const {
  upsertProfile,
  getMyProfile,
  getClientById,
  getAllClients,
  deleteClient,
} = require('../controllers/clientController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation
const profileValidation = [
  body('age').isInt({ min: 1, max: 120 }).withMessage('Valid age required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Valid gender required'),
  body('heightCm').isFloat({ min: 50, max: 300 }).withMessage('Valid height in cm required'),
  body('weightKg').isFloat({ min: 1, max: 500 }).withMessage('Valid weight in kg required'),
  body('activityLevel')
    .isIn(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'])
    .withMessage('Valid activity level required'),
];

router.route('/profile')
  .get(protect, getMyProfile)
  .post(protect, profileValidation, upsertProfile);

router.get('/', protect, authorize('dietitian', 'admin'), getAllClients);

router.route('/:id')
  .get(protect, authorize('dietitian', 'admin'), getClientById)
  .delete(protect, authorize('admin'), deleteClient);

module.exports = router;
