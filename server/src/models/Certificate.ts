
import { Schema, model, Types } from 'mongoose';

export const certificateSchema = new Schema(
  {
    certificateId: { type: String, required: true, unique: true },
    studentId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: false },
    quizAttemptId: { type: Types.ObjectId, ref: 'QuizAttempt', required: false },
    studentName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    institution: { type: String, required: true, trim: true },
    course: { type: String, default: '', trim: true },
    department: { type: String, default: '', trim: true },
    grade: { type: String, default: '', trim: true },
    projectTitle: { type: String, required: true },
    projectSlug: { type: String, default: '', trim: true },
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    completionDate: { type: Date, required: true },
    generationDate: { type: String, default: '' },
    generationTime: { type: String, default: '' },
    pdfFile: { type: String, default: '' },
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

certificateSchema.index(
  { studentId: 1, practicalId: 1 },
  { unique: true, partialFilterExpression: { practicalId: { $exists: true } } },
);
certificateSchema.index(
  { studentId: 1, projectSlug: 1 },
  { unique: true, partialFilterExpression: { projectSlug: { $gt: '' } } },
);

export const Certificate = model('Certificate', certificateSchema);
