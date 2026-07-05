// controllers/mealPlanController.js
const { validationResult } = require('express-validator');
const MealPlan = require('../models/MealPlan');
const Client = require('../models/Client');

// @desc    Create a meal plan
// @route   POST /api/mealplans
// @access  Private (dietitian, admin)
exports.createMealPlan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { clientId, title, day, meals, notes } = req.body;

    // Verify client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }

    const mealPlan = await MealPlan.create({
      client: clientId,
      dietitian: req.user._id,
      title,
      day,
      meals,
      notes,
    });

    res.status(201).json({ success: true, data: mealPlan });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all meal plans for the logged-in user's client profile
// @route   GET /api/mealplans/mine
// @access  Private (user)
exports.getMyMealPlans = async (req, res, next) => {
  try {
    const client = await Client.findOne({ user: req.user._id });
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client profile not found.' });
    }

    const plans = await MealPlan.find({ client: client._id, isActive: true })
      .populate('dietitian', 'name email')
      .sort({ day: 1 });

    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (err) {
    next(err);
  }
};

// @desc    Get meal plans for a specific client (dietitian/admin)
// @route   GET /api/mealplans/client/:clientId
// @access  Private (dietitian, admin)
exports.getMealPlansForClient = async (req, res, next) => {
  try {
    const plans = await MealPlan.find({ client: req.params.clientId })
      .populate('dietitian', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single meal plan
// @route   GET /api/mealplans/:id
// @access  Private
exports.getMealPlanById = async (req, res, next) => {
  try {
    const plan = await MealPlan.findById(req.params.id)
      .populate('client')
      .populate('dietitian', 'name email');

    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }
    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a meal plan
// @route   PUT /api/mealplans/:id
// @access  Private (dietitian, admin)
exports.updateMealPlan = async (req, res, next) => {
  try {
    let plan = await MealPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }

    // Only the creating dietitian or an admin can edit
    if (
      req.user.role !== 'admin' &&
      plan.dietitian.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this meal plan.' });
    }

    const allowedUpdates = ['title', 'day', 'meals', 'notes', 'isActive'];
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) plan[field] = req.body[field];
    });

    await plan.save(); // triggers pre-save totals calculation
    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a meal plan
// @route   DELETE /api/mealplans/:id
// @access  Private (dietitian, admin)
exports.deleteMealPlan = async (req, res, next) => {
  try {
    const plan = await MealPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found.' });
    }

    if (
      req.user.role !== 'admin' &&
      plan.dietitian.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this meal plan.' });
    }

    await plan.deleteOne();
    res.status(200).json({ success: true, message: 'Meal plan deleted.' });
  } catch (err) {
    next(err);
  }
};
