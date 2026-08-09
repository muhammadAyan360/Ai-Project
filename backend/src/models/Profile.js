import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [13, 'Must be at least 13 years old'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    },
    height: {
      type: Number,
      required: [true, 'Height is required'],
      min: [50, 'Height must be valid (cm)'],
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [20, 'Weight must be valid (kg)'],
    },
    fitnessGoal: {
      type: String,
      required: [true, 'Fitness goal is required'],
      enum: ['lose-weight', 'build-muscle', 'maintain', 'improve-endurance'],
    },
    progressPhotos: [
      {
        type: String, // Store the URL or path to the photo
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;
