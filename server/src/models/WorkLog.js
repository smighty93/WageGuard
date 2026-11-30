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
      index: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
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
      default: 0,
    },
    shortfall: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    overpaid: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['unpaid', 'partial', 'paid'],
      required: true,
      default: 'unpaid',
      index: true,
    },
    contractorName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
      index: true,
    },
    site: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

workLogSchema.index({ user: 1, date: -1 });
workLogSchema.index({ user: 1, contractorName: 1 });
workLogSchema.index({ user: 1, status: 1 });

const WorkLog = mongoose.model('WorkLog', workLogSchema);

export default WorkLog;
