import Plan from '../models/Plan.js';
import Profile from '../models/Profile.js';
import { generatePersonalizedPlan } from '../services/aiService.js';
import HttpError from '../utils/httpError.js';

export const getPlan = async (req, res, next) => {
  try {
    const plan = await Plan.findOne({ user: req.user._id });
    
    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (err) {
    next(err);
  }
};

export const generatePlan = async (req, res, next) => {
  try {
    // 1. Fetch user profile
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      throw new HttpError('Profile not found. Please complete onboarding first.', 400);
    }

    // 2. Call AI service to generate plan
    const generatedData = await generatePersonalizedPlan(profile);

    // 3. Save or update the plan in DB
    const plan = await Plan.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        calorieTarget: generatedData.calorieTarget,
        dietPlan: generatedData.dietPlan,
        workoutPlan: generatedData.workoutPlan,
        generatedAt: new Date(),
      },
      { new: true, upsert: true } // Create if doesn't exist, update if it does
    );

    res.status(200).json({
      success: true,
      message: 'Plan generated successfully',
      data: plan,
    });
  } catch (err) {
    next(err);
  }
};
