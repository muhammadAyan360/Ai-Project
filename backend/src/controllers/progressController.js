import ProgressLog from '../models/ProgressLog.js';
import HttpError from '../utils/httpError.js';

// Get all progress logs for the user (can add date filtering later if needed)
export const getProgressLogs = async (req, res, next) => {
  try {
    const logs = await ProgressLog.find({ user: req.user._id }).sort({ date: 1 });
    
    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (err) {
    next(err);
  }
};

// Create or update a progress log for a specific date
export const logProgress = async (req, res, next) => {
  try {
    const { date, weight, water, sleep, workoutCompleted } = req.body;

    if (!date) {
      throw new HttpError('Date is required in YYYY-MM-DD format', 400);
    }

    const log = await ProgressLog.findOneAndUpdate(
      { user: req.user._id, date },
      {
        user: req.user._id,
        date,
        weight,
        water,
        sleep,
        workoutCompleted,
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Progress logged successfully',
      data: log,
    });
  } catch (err) {
    next(err);
  }
};
