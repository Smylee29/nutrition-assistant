// controllers/adminController.js
const User = require('../models/User');
const Client = require('../models/Client');
const MealPlan = require('../models/MealPlan');
const Progress = require('../models/Progress');

// @desc    Get system-wide analytics
// @route   GET /api/admin/stats
// @access  Private (admin)
exports.getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalDietitians, totalClients, totalMealPlans, totalLogs, pendingApproval] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'dietitian' }),
        Client.countDocuments(),
        MealPlan.countDocuments(),
        Progress.countDocuments(),
        User.countDocuments({ role: 'dietitian', isApproved: false }),
      ]);

    // New registrations in the last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newUsersThisWeek = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalDietitians,
        totalClients,
        totalMealPlans,
        totalProgressLogs: totalLogs,
        pendingDietitianApprovals: pendingApproval,
        newUsersThisWeek,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve or revoke a dietitian
// @route   PATCH /api/admin/users/:id/approve
// @access  Private (admin)
exports.toggleApproval = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (user.role !== 'dietitian') {
      return res.status(400).json({ success: false, message: 'Only dietitian accounts can be approved/revoked.' });
    }

    user.isApproved = !user.isApproved;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Dietitian ${user.isApproved ? 'approved' : 'revoked'} successfully.`,
      data: { _id: user._id, name: user.name, email: user.email, isApproved: user.isApproved },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a user's role
// @route   PATCH /api/admin/users/:id/role
// @access  Private (admin)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'dietitian', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a user and their associated data
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Prevent self-deletion
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }

    // Cascade delete associated records
    const client = await Client.findOne({ user: user._id });
    if (client) {
      await MealPlan.deleteMany({ client: client._id });
      await client.deleteOne();
    }
    await Progress.deleteMany({ user: user._id });
    await user.deleteOne();

    res.status(200).json({ success: true, message: 'User and all associated data deleted.' });
  } catch (err) {
    next(err);
  }
};
