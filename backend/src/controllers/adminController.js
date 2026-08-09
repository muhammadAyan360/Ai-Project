import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Chat from '../models/Chat.js';

export const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const onboardedUsers = await User.countDocuments({ isOnboarded: true });
    const totalPlans = await Plan.countDocuments();
    const totalChats = await Chat.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        onboardedUsers,
        totalPlans,
        totalChats,
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

export const getPlans = async (req, res, next) => {
  try {
    const plans = await Plan.find().populate('user', 'name email').sort({ generatedAt: -1 }).limit(20).lean();
    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (err) {
    next(err);
  }
};

export const getChats = async (req, res, next) => {
  try {
    const chats = await Chat.find().populate('user', 'name email').sort({ updatedAt: -1 }).limit(20).lean();
    res.status(200).json({
      success: true,
      data: chats,
    });
  } catch (err) {
    next(err);
  }
};
