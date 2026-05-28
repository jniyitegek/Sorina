import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  googleId?: string;
  email: string;
  name: string;
  password?: string;
  phone?: string;
  avatar?: string;
  role: 'worker' | 'client' | 'admin';
  sorinaId?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    googleId: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    password: { type: String },
    phone: { type: String },
    avatar: { type: String },
    role: { type: String, enum: ['worker', 'client', 'admin'], default: 'worker' },
    sorinaId: { type: String, unique: true, sparse: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
