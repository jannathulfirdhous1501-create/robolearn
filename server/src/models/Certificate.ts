
import { Schema, model, Types } from 'mongoose';

export const certificateSchema = new Schema(
  {
    certificateId: { type: String, required: true, unique: true },
    studentId: { type: Types.ObjectId, ref: 'User', required: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: true },
    quizAttemptId: { type: Types.ObjectId, ref: 'QuizAttempt', required: true },
    studentName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    institution: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    department: { type: String, default: '', trim: true },
    projectTitle: { type: String, required: true },
    score: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    completionDate: { type: Date, required: true },
    pdfFile: { type: String, required: true },
    emailStatus: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
    },
    emailRecipient: { type: String, default: '' },
    emailSentAt: Date,
    emailError: { type: String, default: '' },
  },
  { timestamps: true },
);

certificateSchema.index({ studentId: 1, practicalId: 1 }, { unique: true });

export const Certificate = model('Certificate', certificateSchema);
