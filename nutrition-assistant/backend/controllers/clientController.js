// controllers/clientController.js
const { validationResult } = require('express-validator');
const Client = require('../models/Client');

// @desc    Create or update the client profile for the logged-in user
// @route   POST /api/clients/profile
// @access  Private (user)
exports.upsertProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { age, gender, heightCm, weightKg, activityLevel, goalType, targetCalories } = req.body;
    const data = { age, gender, heightCm, weightKg, activityLevel, goalType, targetCalories };

    // findOneAndUpdate with upsert — create if not exists, update if exists
    const client = await Client.findOneAndUpdate(
      { user: req.user._id },
      { ...data, user: req.user._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    // Trigger pre-save hooks by re-saving if we just upserted
    // (findOneAndUpdate bypasses pre-save, so we handle manually)
    const freshClient = await Client.findById(client._id);
    if (freshClient) {
      freshClient.set(data);
      await freshClient.save();
    }

    const result = await Client.findOne({ user: req.user._id });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// @desc    Get client profile for logged-in user
// @route   GET /api/clients/profile
// @access  Private
exports.getMyProfile = async (req, res, next) => {
  try {
    const client = await Client.findOne({ user: req.user._id }).populate('user', 'name email role');
    if (!client) {
      return res.status(404).json({ success: false, message: 'Profile not found. Please create one.' });
    }
    res.status(200).json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single client by client ID (dietitian/admin)
// @route   GET /api/clients/:id
// @access  Private (dietitian, admin)
exports.getClientById = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id).populate('user', 'name email');
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    res.status(200).json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all clients (dietitian/admin)
// @route   GET /api/clients
// @access  Private (dietitian, admin)
exports.getAllClients = async (req, res, next) => {
  try {
    const clients = await Client.find().populate('user', 'name email role createdAt');
    res.status(200).json({ success: true, count: clients.length, data: clients });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a client profile (admin)
// @route   DELETE /api/clients/:id
// @access  Private (admin)
exports.deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    res.status(200).json({ success: true, message: 'Client profile deleted.' });
  } catch (err) {
    next(err);
  }
};
