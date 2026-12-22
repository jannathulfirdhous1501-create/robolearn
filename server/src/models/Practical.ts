
import { Schema, model, Types } from 'mongoose';

const practicalSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },

    slug: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    order: { type: Number, default: 0 },
    image: { type: String, default: '' },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedTime: { type: String, default: '' },
    objective: { type: String, default: '' },
    workingPrinciple: { type: String, default: '' },
    learningOutcomes: { type: [String], default: [] },
    requiredComponentsText: { type: [String], default: [] },
    hardwareInfo: { type: String, default: '' },

    referenceImage: {
      type: new Schema(
        { url: String, mimeType: String, originalName: String },
        { _id: false },
      ),
      default: null,
    },
    components: {
      type: [
        new Schema(
          {
            instanceKey: { type: String, required: true },
            component: { type: Types.ObjectId, ref: 'Component', required: true },
            label: String,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    expectedConnections: {
      type: [
        new Schema(
          {
            id: { type: String, required: true },
            from: { type: String, required: true },
            to: { type: String, required: true },
            hint: { type: String, default: '' },
            net: { type: String, default: '' },
            allowBranches: { type: Boolean, default: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    rules: { allowBranching: { type: Boolean, default: true } },
    programmingLanguage: {
      type: String,
      enum: ['arduino-cpp', 'micropython'],
      default: 'arduino-cpp',
    },
    starterCode: { type: String, default: '' },
    solutionCode: { type: String, default: '' },
    requiredLibraries: { type: [String], default: [] },
    compilationSettings: {
      fqbn: { type: String, default: '' },
      extraFlags: { type: [String], default: [] },
      boardInstanceKey: { type: String, default: '' },
    },
    expectedOutput: {
      description: { type: String, default: '' },
      behaviours: {
        type: [
          new Schema(
            { componentKey: String, description: String },
            { _id: false },
          ),
        ],
        default: [],
      },
      serialOutput: { type: String, default: '' },
      completionConditions: {
        type: [
          new Schema(
            {
              type: { type: String, enum: ['all-connections', 'code-compiles'] },
              description: String,
            },
            { _id: false },
          ),
        ],
        default: [
          { type: 'all-connections', description: 'All connections are correct' },
        ],
      },
    },
    simulationConfiguration: {
      engine: { type: String, enum: ['none', 'basic', 'avr8js'], default: 'none' },
      options: { type: Schema.Types.Mixed, default: {} },
    },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    publishedAt: Date,
    createdBy: { type: Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, minimize: false },
);

export const Practical = model('Practical', practicalSchema);
