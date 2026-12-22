import { Schema, model, Types } from 'mongoose';
 
const questionSchema = new Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: [(v: string[]) => v.length === 4, 'Each question needs exactly 4 options'],
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, default: '' },
  },
  { _id: true },
);
 
const quizSchema = new Schema(
  {
    practical: { type: Types.ObjectId, ref: 'Practical', required: true, unique: true },
    questions: { type: [questionSchema], default: [] },
    marksPerQuestion: { type: Number, default: 1, min: 1 },
    passMarkPercent: { type: Number, default: 60, min: 1, max: 100 },
  },
  { timestamps: true },
);
 
export const Quiz = model('Quiz', quizSchema);
