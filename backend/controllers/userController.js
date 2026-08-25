const User = require('../models/User');

/**
 * @route   PATCH /api/v1/users/fcm-token
 * @desc    Update user's FCM push notification token
 * @access  Protected
 */
const updateFcmToken = async (req, res, next) => {
  try {
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return res.status(400).json({ success: false, message: 'fcmToken is required.' });
    }

    const user = await User.findOneAndUpdate(
      { uid: req.user.uid },
      { fcmToken },
      { new: true, select: 'name email fcmToken' }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({ success: true, message: 'FCM token updated.', user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/v1/users/fcm-token
 * @desc    Clear FCM token on logout so server stops sending notifications
 * @access  Protected
 */
const clearFcmToken = async (req, res, next) => {
  try {
    await User.findOneAndUpdate(
      { uid: req.user.uid },
      { $unset: { fcmToken: '' } }
    );
    res.status(200).json({ success: true, message: 'FCM token cleared.' });
  } catch (error) {
    next(error);
  }
};


/**
 * @route   PUT /api/v1/users/profile
 * @desc    Update user profile (height, weight, age, preferences)
 * @access  Protected
 */
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'age', 'gender', 'height', 'weight', 'preferences'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findOneAndUpdate(
      { uid: req.user.uid },
      { $set: updates },
      { new: true, runValidators: true, select: '-googleFitToken' }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({ success: true, message: 'Profile updated.', user });
  } catch (error) {
    next(error);
  }
};

module.exports = { updateFcmToken, clearFcmToken, updateProfile };
