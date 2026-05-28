import mongoose, { Document, Schema } from 'mongoose';

export interface IVerification extends Document {
  workerId: mongoose.Types.ObjectId;
  verifierName: string;
  verifierEmail: string;
  verifierType: 'individual' | 'company';
  companyName?: string;
  position?: string;
  workProvided: string;
  behaviorNote: string;
  skillsNote: string;
  rating: number; // 1–5
  paidAmount?: number;
  paymentMethod?: 'cash' | 'sorina_momo';
  paymentPhone?: string;
  sorinaCommission?: number;
  workerReceivedAmount?: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

const VerificationSchema = new Schema<IVerification>(
  {
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    verifierName: { type: String, required: true },
    verifierEmail: { type: String, required: true, lowercase: true },
    verifierType: { type: String, enum: ['individual', 'company'], required: true },
    companyName: { type: String },
    position: { type: String },
    workProvided: { type: String, required: true },
    behaviorNote: { type: String, required: true },
    skillsNote: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    paidAmount: { type: Number },
    paymentMethod: { type: String, enum: ['cash', 'sorina_momo'] },
    paymentPhone: { type: String },
    sorinaCommission: { type: Number },
    workerReceivedAmount: { type: Number },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

// Recalculate trustScore whenever a new verification is approved
VerificationSchema.post('save', async function () {
  if (this.status === 'approved') {
    const { WorkerProfile } = await import('./WorkerProfile');
    const verifications = await mongoose.model('Verification').find({
      workerId: this.workerId,
      status: 'approved',
    });
    const avgRating = verifications.reduce((sum: number, v: any) => sum + v.rating, 0) / verifications.length;
    const trustScore = Math.round((avgRating / 5) * 100);
    await WorkerProfile.findOneAndUpdate(
      { userId: this.workerId },
      { trustScore, jobsCompleted: verifications.length }
    );
  }
});

export const Verification = mongoose.model<IVerification>('Verification', VerificationSchema);
