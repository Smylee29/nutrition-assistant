// routes/mealPlanRoutes.js
const express = require('express');
const { body } = require('express-validator');
const {
  createMealPlan,
  getMyMealPlans,
  getMealPlansForClient,
  getMealPlanById,
  updateMealPlan,
  deleteMealPlan,
} = require('../controllers/mealPlanController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const mealPlanValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('day')
    .isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
    .withMessage('Valid day of the week required'),
  body('meals').isArray({ min: 1 }).withMessage('At least one meal is required'),
];

router.get('/mine', protect, getMyMealPlans);

router.get('/client/:clientId', protect, authorize('dietitian', 'admin'), getMealPlansForClient);

router.route('/')
  .post(protect, authorize('dietitian', 'admin'), mealPlanValidation, createMealPlan);

router.route('/:id')
  .get(protect, getMealPlanById)
  .put(protect, authorize('dietitian', 'admin'), updateMealPlan)
  .delete(protect, authorize('dietitian', 'admin'), deleteMealPlan);

module.exports = router;
