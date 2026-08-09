import Profile from '../models/Profile.js';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';

export const submitOnboarding = async (req, res, next) => {
  try {
    const { age, gender, height, weight, fitnessGoal } = req.body;

    if (!age || !gender || !height || !weight || !fitnessGoal) {
      throw new HttpError('All profile fields are required', 400);
    }

    // Collect file paths if any were uploaded
    const progressPhotos = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    // Upsert: create if doesn't exist, update if it does (handles re-submission on network failure)
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        age: Number(age),
        gender,
        height: Number(height),
        weight: Number(weight),
        fitnessGoal,
        ...(progressPhotos.length > 0 && { progressPhotos }),
      },
      { new: true, upsert: true, runValidators: true }
    );

    // Update user to mark onboarding complete
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { isOnboarded: true },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Onboarding completed successfully',
      data: {
        profile,
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          isOnboarded: updatedUser.isOnboarded,
        }
      },
    });
  } catch (err) {
    next(err);
  }
};

