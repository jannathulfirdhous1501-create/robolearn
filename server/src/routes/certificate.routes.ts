import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { HydratedDocument, InferSchemaType } from 'mongoose';
import { Certificate, certificateSchema } from '../models/Certificate.js';
import { CertificateEmailLog } from '../models/CertificateEmailLog.js';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { certRoot } from '../config/env.js';
import { CERT_ID_RE, generateCertificatePdf, newCertificateId } from '../services/certificatePdf.js';
import { sendCertificateEmail } from '../services/mailer.js';
 
const router = Router();
 
/** PUBLIC verification: confirms a certificate exists, reveals nothing private (no email, no score). */
router.get('/verify/:certificateId', async (req, res) => {
  if (!CERT_ID_RE.test(req.params.certificateId)) return res.json({ valid: false });
  const c = await Certificate.findOne({ certificateId: req.params.certificateId }).lean();
  if (!c) return res.json({ valid: false });
  res.json({ valid: true, certificateId: c.certificateId, studentName: c.studentName, projectTitle: c.projectTitle, institution: c.institution, completionDate: c.completionDate });
});
 
router.use(authenticate);
 
type CertDoc = HydratedDocument<InferSchemaType<typeof certificateSchema>>;
 
/**
 * Hosts such as Render have an ephemeral disk: files vanish on redeploy. The PDF is fully
 * determined by the stored certificate fields, so rebuild it under the same ID when it is missing.
 */
async function ensurePdf(cert: CertDoc) {
  if (!cert.pdfFile) {
    throw new ApiError(404, 'PDF file is not available for this certificate record.');
  }
  const file = path.join(certRoot, path.basename(cert.pdfFile));
  if (fs.existsSync(file)) return file;
  await generateCertificatePdf({
    certificateId: cert.certificateId, studentName: cert.studentName, institution: cert.institution,
    course: cert.course || cert.grade || '', department: cert.department || '', projectTitle: cert.projectTitle,
    score: cert.score ?? 0, totalMarks: cert.totalMarks ?? 0, completionDate: cert.completionDate,
  });
  return file;
}
 
/** Sends the email, writes a CertificateEmailLog row and updates the certificate's latest status. */
async function deliver(cert: CertDoc, to: string) {
  await ensurePdf(cert);
  const result = await sendCertificateEmail({
    to, studentName: cert.studentName, projectName: cert.projectTitle,
    pdfPath: path.join(certRoot, cert.pdfFile), certificateId: cert.certificateId,
  });
  const now = new Date();
  await CertificateEmailLog.create({
    certificate: cert._id, recipient: to, status: result.ok ? 'sent' : 'failed',
    providerMessageId: result.messageId ?? '', error: result.error ?? '', attemptedAt: now, sentAt: result.ok ? now : undefined,
  });
  cert.emailRecipient = to;
  cert.emailStatus = result.ok ? 'sent' : 'failed';
  cert.emailError = result.error ?? '';
  if (result.ok) cert.emailSentAt = now;
  await cert.save();
  return result;
}
 
const publicCert = (c: CertDoc) => ({
  certificateId: c.certificateId,
  practicalId: c.practicalId,
  studentName: c.studentName,
  email: c.email,
  institution: c.institution,
  course: c.course ?? '',
  department: c.department ?? '',
  grade: c.grade ?? '',
  projectTitle: c.projectTitle,
  projectSlug: c.projectSlug ?? '',
  score: c.score ?? 0,
  totalMarks: c.totalMarks ?? 0,
  completionDate: c.completionDate,
  generationDate: c.generationDate ?? '',
  generationTime: c.generationTime ?? '',
  pdfFile: c.pdfFile ?? '',
  emailStatus: c.emailStatus,
  emailRecipient: c.emailRecipient,
  emailSentAt: c.emailSentAt,
  emailError: c.emailError,
  createdAt: (c as { createdAt?: Date }).createdAt,
});

const recordSchema = z.object({
  certificateId: z.string().trim().min(3).max(80),
  studentName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  institution: z.string().trim().min(1).max(120),
  grade: z.string().trim().min(1).max(40),
  projectTitle: z.string().trim().min(1).max(200),
  projectSlug: z.string().trim().min(1).max(120),
  generationDate: z.string().trim().max(40).optional().default(''),
  generationTime: z.string().trim().max(40).optional().default(''),
});

/** Save a generated certificate record directly to MongoDB associated with the logged-in student. */
router.post('/record', async (req, res) => {
  const body = recordSchema.parse(req.body);
  const studentId = req.user!.id;

  const practical = await Practical.findOne({ slug: body.projectSlug.toLowerCase() })
    .select('_id title slug')
    .lean();

  // Prevent duplicate certificates for the same student and project.
  const existing = await Certificate.findOne(
    practical
      ? { studentId, $or: [{ practicalId: practical._id }, { projectSlug: body.projectSlug }] }
      : { studentId, projectSlug: body.projectSlug },
  );
  if (existing) {
    return res.status(200).json({ certificate: publicCert(existing), existing: true });
  }

  let cert: CertDoc;
  try {
    cert = await Certificate.create({
      certificateId: body.certificateId,
      studentId,
      ...(practical ? { practicalId: practical._id } : {}),
      studentName: body.studentName,
      email: body.email,
      institution: body.institution,
      course: body.grade,
      grade: body.grade,
      projectTitle: body.projectTitle || practical?.title || body.projectSlug,
      projectSlug: body.projectSlug,
      completionDate: new Date(),
      generationDate: body.generationDate,
      generationTime: body.generationTime,
      pdfFile: '',
      emailStatus: 'pending',
    });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      const again = await Certificate.findOne(
        practical
          ? { studentId, $or: [{ practicalId: practical._id }, { projectSlug: body.projectSlug }] }
          : { studentId, projectSlug: body.projectSlug },
      );
      if (again) return res.status(200).json({ certificate: publicCert(again), existing: true });
    }
    throw err;
  }

  res.status(201).json({ certificate: publicCert(cert), existing: false });
});
 
const createSchema = z.object({
  studentName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  institution: z.string().trim().min(2).max(120),
  course: z.string().trim().min(2).max(80),
  department: z.string().trim().max(80).default(''),
});
 
router.post('/practical/:practicalId', async (req, res) => {
  const body = createSchema.parse(req.body);
  const { practicalId } = req.params;
  const studentId = req.user!.id;
 
  // Idempotent: a second click returns the existing certificate instead of creating another.
  const existing = await Certificate.findOne({ studentId, practicalId });
  if (existing) return res.status(200).json({ certificate: publicCert(existing), existing: true });
 
  const progress = await Progress.findOne({ studentId, practicalId }).lean();
  if (progress?.completionStatus !== 'completed') throw new ApiError(403, 'Complete the circuit before requesting a certificate.');
  const attempt = await QuizAttempt.findOne({ studentId, practicalId, passed: true }).sort({ score: -1 }).lean();
  if (!attempt) throw new ApiError(403, 'Pass the project quiz before requesting a certificate.');
  const practical = await Practical.findById(practicalId).select('title').lean();
  if (!practical) throw new ApiError(404, 'Project not found');
 
  const certificateId = newCertificateId();
  const completionDate = new Date();
  const pdfFile = await generateCertificatePdf({
    certificateId, studentName: body.studentName, institution: body.institution, course: body.course,
    department: body.department, projectTitle: practical.title, score: attempt.score, totalMarks: attempt.totalMarks, completionDate,
  });
 
  let cert: CertDoc;
  try {
    cert = await Certificate.create({
      certificateId, studentId, practicalId, quizAttemptId: attempt._id, ...body,
      projectTitle: practical.title, score: attempt.score, totalMarks: attempt.totalMarks, completionDate, pdfFile,
    });
  } catch (err) {
    fs.rmSync(path.join(certRoot, pdfFile), { force: true }); // lost a race: drop the orphan PDF
    if ((err as { code?: number }).code === 11000) {
      const again = await Certificate.findOne({ studentId, practicalId });
      if (again) return res.status(200).json({ certificate: publicCert(again), existing: true });
    }
    throw err;
  }
  await deliver(cert, body.email); // outcome is stored; the response reports it honestly
  res.status(201).json({ certificate: publicCert(cert), existing: false });
});
 
router.get('/mine', async (req, res) => {
  const list = await Certificate.find({ studentId: req.user!.id }).sort({ createdAt: -1 });
  res.json({ certificates: list.map(publicCert) });
});
 
async function ownedCert(req: { params: { certificateId?: string }; user?: { id: string; role: string } }) {
  const id = req.params.certificateId ?? '';
  if (!CERT_ID_RE.test(id)) throw new ApiError(404, 'Certificate not found');
  const cert = await Certificate.findOne({ certificateId: id });
  if (!cert || (req.user!.role !== 'admin' && String(cert.studentId) !== req.user!.id)) throw new ApiError(404, 'Certificate not found');
  return cert;
}
 
router.get('/:certificateId/download', async (req, res) => {
  const cert = await ownedCert(req);
  const file = await ensurePdf(cert);
  res.download(file, `RoboLearn-Certificate-${cert.certificateId}.pdf`);
});
 
router.post('/:certificateId/resend', async (req, res) => {
  const cert = await ownedCert(req);
  const { email } = z.object({ email: z.string().trim().toLowerCase().email().optional() }).parse(req.body ?? {});
  const result = await deliver(cert, email ?? cert.email);
  res.status(result.ok ? 200 : 502).json({ ok: result.ok, error: result.error, certificate: publicCert(cert) });
});
 
export default router;
