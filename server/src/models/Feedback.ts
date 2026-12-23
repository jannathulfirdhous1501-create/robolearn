import { Schema, model, Types } from 'mongoose';

const rating = { type: Number, required: true, min: 1, max: 5 };

const responseItemSchema = new Schema(
  {
    questionId: { type: Number, required: true },
    question: { type: String, default: '', maxlength: 500 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 1000 },
  },
  { _id: false },
);

const feedbackSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: false },
    projectSlug: { type: String, default: '', trim: true },
    projectTitle: { type: String, default: '', trim: true },
    overallRating: rating,
    learningRating: rating,
    simulatorRating: rating,
    difficultyRating: rating,
    averageRating: { type: Number, min: 1, max: 5, default: 0 },
    suggestions: { type: String, default: '', maxlength: 2000 },
    comments: { type: String, default: '', maxlength: 4000 },
    responses: { type: [responseItemSchema], default: [] },
  },
  { timestamps: true },
);

feedbackSchema.index(
  { studentId: 1, practicalId: 1 },
  { unique: true, partialFilterExpression: { practicalId: { $exists: true } } },
);
feedbackSchema.index(
  { studentId: 1, projectSlug: 1 },
  { unique: true, partialFilterExpression: { projectSlug: { $gt: '' } } },
);

export const Feedback = model('Feedback', feedbackSchema);
