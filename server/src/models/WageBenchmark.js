import mongoose from 'mongoose';

const wageBenchmarkSchema = new mongoose.Schema(
  {
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    employmentCategory: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    skillLevel: {
      type: String,
      enum: ['unskilled', 'semi-skilled', 'skilled', 'highly-skilled', 'all'],
      required: true,
      default: 'unskilled',
      index: true,
    },
    zone: {
      type: String,
      trim: true,
      default: 'All',
    },
    dailyWageRate: {
      type: Number,
      required: true,
      min: 0,
    },
    hourlyWageRate: {
      type: Number,
      required: true,
      min: 0,
    },
    effectiveDate: {
      type: String,
      required: true,
    },
    publicationDate: {
      type: String,
      required: true,
    },
    officialSource: {
      type: String,
      required: true,
      trim: true,
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    gazetteNotificationNumber: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

wageBenchmarkSchema.index({ state: 1, employmentCategory: 1, skillLevel: 1 });

const WageBenchmark = mongoose.model('WageBenchmark', wageBenchmarkSchema);

export default WageBenchmark;
