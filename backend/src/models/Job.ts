import mongoose, { Document, Schema } from 'mongoose';

export interface IJob extends Document {
  title: string;
  clientId: mongoose.Types.ObjectId;
  location: string;
  budget: string;
  category: string;
  urgency: 'Low' | 'Medium' | 'High';
  description: string;
  status: 'open' | 'active' | 'completed' | 'cancelled';
  assignedWorkerId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: String, required: true },
    budget: { type: String, required: true },
    category: { type: String, required: true },
    urgency: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    description: { type: String, required: true },
    status: { type: String, enum: ['open', 'active', 'completed', 'cancelled'], default: 'open' },
    assignedWorkerId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Job = mongoose.model<IJob>('Job', JobSchema);
