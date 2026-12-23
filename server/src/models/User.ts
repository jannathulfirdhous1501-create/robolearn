import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 25, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', required: true },
    institution: { type: String, trim: true, maxlength: 120, default: '', index: true },
    department: { type: String, trim: true, maxlength: 80, default: '' },
    course: { type: String, trim: true, maxlength: 80, default: '', index: true },
    yearOfStudy: { type: String, trim: true, maxlength: 20, default: '' },
 

  },
  { timestamps: true },
);

export const User = model('User', userSchema);
