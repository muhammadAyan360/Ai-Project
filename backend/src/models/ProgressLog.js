import mongoose from 'mongoose';

const progressLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: true,
    },
    weight: {
      type: Number,
    },
    water: {
      type: Number, // In glasses or liters
      default: 0,
    },
    sleep: {
      type: Number, // In hours
      default: 0,
    },
    workoutCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one log per user per day
progressLogSchema.index({ user: 1, date: 1 }, { unique: true });

const ProgressLog = mongoose.model('ProgressLog', progressLogSchema);
export default ProgressLog;
