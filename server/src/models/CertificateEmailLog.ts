import { Schema, model, Types } from 'mongoose';
 
const logSchema = new Schema(
  {
    certificate: { type: Types.ObjectId, ref: 'Certificate', required: true, index: true },
    recipient: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed'], required: true },
    providerMessageId: { type: String, default: '' },
    error: { type: String, default: '' },
    attemptedAt: { type: Date, default: Date.now },
    sentAt: Date,
  },
  { timestamps: true },
);
 
export const CertificateEmailLog = model('CertificateEmailLog', logSchema);
