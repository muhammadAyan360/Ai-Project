import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    calorieTarget: {
      type: Number,
      required: true,
    },
    dietPlan: [
      {
        mealName: String,
        description: String,
        calories: Number,
        protein: Number,
        carbs: Number,
        fat: Number,
      }
    ],
    workoutPlan: [
      {
        day: String,
        focus: String,
        exercises: [
          {
            name: String,
            sets: Number,
            reps: String,
          }
        ]
      }
    ],
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Plan = mongoose.model('Plan', planSchema);
export default Plan;
