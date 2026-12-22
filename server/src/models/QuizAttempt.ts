import { Schema, model, Types } from 'mongoose';
 
const attemptSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: 'User', required: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: true },
    quizId: { type: Types.ObjectId, ref: 'Quiz', required: true },
    answers: { type: [Number], default: [] }, // chosen option index per question, -1 = unanswered
    correctAnswers: { type: [Number], default: [] }, // correct option index per question (snapshot)
    score: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    percent: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    completionStatus: { type: String, enum: ['passed', 'failed'], required: true },
    attemptedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);
attemptSchema.index({ studentId: 1, practicalId: 1, attemptedAt: -1 });
 
export const QuizAttempt = model('QuizAttempt', attemptSchema);
