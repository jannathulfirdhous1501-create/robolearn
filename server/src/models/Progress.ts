import { Schema, model, Types } from 'mongoose';

const progressSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: 'User', required: true },
    practicalId: { type: Types.ObjectId, ref: 'Practical', required: true },
    placedComponents: {
      type: [
        new Schema(
          { instanceKey: String, x: { type: Number, default: 0 }, y: { type: Number, default: 0 } },
          { _id: false },
        ),
      ],
      default: [],
    },
    correctConnections: {
      type: [
        new Schema(
          { from: String, to: String, connectionId: String, kind: String },
          { _id: false },
        ),
      ],
      default: [],
    },
    wrongAttempts: { type: Number, default: 0 },
    attemptLog: {
      type: [new Schema({ from: String, to: String, code: String, at: Date }, { _id: false })],
      default: [],
    },
    hintsUsed: { type: Number, default: 0 },
    code: { type: String, default: '' },
    compilationStatus: {
      type: String,
      enum: ['not-compiled', 'success', 'failed'],
      default: 'not-compiled',
    },
    completionStatus: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed'],
      default: 'not-started',
    },
    completedAt: Date,
  },
  { timestamps: true },
);
progressSchema.index({ studentId: 1, practicalId: 1 }, { unique: true });

export const Progress = model('Progress', progressSchema);
