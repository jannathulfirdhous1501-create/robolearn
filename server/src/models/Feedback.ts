import { Schema, model, Types } from 'mongoose';
 
const rating = { type: Number, required: true, min: 1, max: 5 };
 
const feedbackSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: 'User', required: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: true },
    overallRating: rating,
    learningRating: rating,
    simulatorRating: rating,
    difficultyRating: rating,
    suggestions: { type: String, default: '', maxlength: 2000 },
    comments: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true },
);
feedbackSchema.index({ studentId: 1, practicalId: 1 }, { unique: true });
 
export const Feedback = model('Feedback', feedbackSchema);
