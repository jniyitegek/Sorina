import mongoose, { Document, Schema } from 'mongoose';

export interface IWorkerProfile extends Document {
  userId: mongoose.Types.ObjectId;
  specialization: string;
  location: string;
  bio: string;
  skills: string[];
  trustScore: number;
  jobsCompleted: number;
  successRate: number;
  memberSince: Date;
  verified: boolean;
  nationalIdVerified: boolean;
  nationalIdNumber: string;
  nationalIdDocument: string;
  skillsVerified: boolean;
  backgroundChecked: boolean;
  referencesVerified: boolean;
  verifiedDate?: Date;
  isPublicCV: boolean;
  onboardingComplete: boolean;
}

const WorkerProfileSchema = new Schema<IWorkerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, default: '' },
    location: { type: String, default: '' },
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    trustScore: { type: Number, default: 0, min: 0, max: 100 },
    jobsCompleted: { type: Number, default: 0 },
    successRate: { type: Number, default: 100 },
    memberSince: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false },
    nationalIdVerified: { type: Boolean, default: false },
    nationalIdNumber: { type: String, default: '' },
    nationalIdDocument: { type: String, default: '' },
    skillsVerified: { type: Boolean, default: false },
    backgroundChecked: { type: Boolean, default: false },
    referencesVerified: { type: Boolean, default: false },
    verifiedDate: { type: Date },
    isPublicCV: { type: Boolean, default: true },
    onboardingComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const WorkerProfile = mongoose.model<IWorkerProfile>('WorkerProfile', WorkerProfileSchema);
