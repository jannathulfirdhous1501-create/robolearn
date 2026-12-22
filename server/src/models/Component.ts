import { Schema, model, Types } from 'mongoose';
import { PIN_TYPES } from '@robolearn/circuit-core';

const pinSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, enum: PIN_TYPES, required: true },
    x: { type: Number, required: true, min: 0 },
    y: { type: Number, required: true, min: 0 },
    side: { type: String, enum: ['top', 'right', 'bottom', 'left'] },
    electrical: {
      voltage: Number,
      maxCurrentMa: Number,
    },
  },
  { _id: false },
);

const componentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    image: { type: String, default: '' },
    imageWidth: { type: Number, default: 100 },
    imageHeight: { type: Number, default: 100 },
    pins: { type: [pinSchema], default: [] },
    electrical: {
      nominalVoltage: Number,
      maxCurrentMa: Number,
      polarized: Boolean,
      internalNets: { type: [[String]], default: [] },
    },
    createdBy: { type: Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const Component = model('Component', componentSchema);
