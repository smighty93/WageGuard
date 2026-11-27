import mongoose from 'mongoose';

const workLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
    },
    hours: {
      type: Number,
      required: true,
      min: 0.1,
      max: 24,
    },
    promisedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    receivedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    shortfall: {
      type: Number,
      required: true,
      min: 0,
    },
    overpaid: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['unpaid', 'partial', 'paid'],
      required: true,
    },
    contractorName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    site: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
  },
  {
    timestamps: true,
  }
);

workLogSchema.index({ user: 1, date: 1 }, { unique: true });

const WorkLog = mongoose.model('WorkLog', workLogSchema);

export default WorkLog;
