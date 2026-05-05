const User = require('../models/User');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user (called after Firebase Auth signup)
 * @access  Protected (requires Firebase JWT)
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, age, gender, height, weight } = req.body;
    const uid = req.user.uid;

    // Check if user already exists
    const existing = await User.findOne({ uid });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'User already registered.',
        user: existing,
      });
    }

    const user = await User.create({
      uid,
      name: name || req.user.name || 'User',
      email: email || req.user.email,
      age,
      gender,
      height,
      weight,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        _id: user._id,
        uid: user.uid,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current authenticated user
 * @access  Protected
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findOne({ uid: req.user.uid }).select('-googleFitToken');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please register first.',
      });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, getMe };
