import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    pinHash: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    state: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'ta', 'hi'],
      default: 'en',
    },
    skillLevel: {
      type: String,
      enum: ['unskilled', 'semi-skilled', 'skilled', 'highly-skilled'],
      default: 'unskilled',
    },
    employmentCategory: {
      type: String,
      trim: true,
      default: 'Construction / Building Operations',
      maxlength: 100,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

const User = mongoose.model('User', userSchema);

export default User;
