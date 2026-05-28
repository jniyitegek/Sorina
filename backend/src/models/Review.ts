import mongoose, { Document, Schema } from 'mongoose';

export interface IReview extends Document {
  workerId: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  jobId?: mongoose.Types.ObjectId;
  rating: number; // 1–5
  comment: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
