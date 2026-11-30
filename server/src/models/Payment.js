import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    workLog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkLog',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [1, 'Payment amount must be at least ₹1'],
    },
    paymentDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque', 'other'],
      default: 'cash',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ user: 1, workLog: 1 });
paymentSchema.index({ user: 1, paymentDate: -1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
