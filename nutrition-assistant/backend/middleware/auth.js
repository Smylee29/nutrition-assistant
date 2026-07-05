// middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — Verifies Bearer JWT and attaches req.user
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User belonging to this token no longer exists.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

/**
 * authorize — Role-based access control gate.
 * Usage: authorize('admin') or authorize('admin', 'dietitian')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not permitted to access this resource.`,
      });
    }
    // Extra check: dietitians must be approved by admin
    if (req.user.role === 'dietitian' && !req.user.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your dietitian account is pending admin approval.',
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
