import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
 
export interface MailResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}
 
export const mailConfigured = () =>
  Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.SMTP_FROM);
 
let transport: Transporter | null = null;
const getTransport = () =>
  (transport ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === 'true', // true for 465, false for 587 (STARTTLS)
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
  }));
 
export const certificateEmail = (studentName: string, projectName: string) => ({
  subject: 'Congratulations! Your RoboLearn Certificate is Ready.',
  text: `Dear ${studentName},
 
Congratulations on successfully completing the ${projectName} robotics project.
 
Your RoboLearn certificate has been generated successfully.
 
Please find your certificate attached to this email.
 
Thank you for learning with RoboLearn!
 
Best Regards,
RoboLearn Team`,
});
 
/**
 * Sends the certificate PDF. Returns ok:true ONLY when the SMTP server accepted the
 * recipient; every other outcome is ok:false with a readable error. Never throws.
 */
export async function sendCertificateEmail(opts: {
  to: string;
  studentName: string;
  projectName: string;
  pdfPath: string;
  certificateId: string;
}): Promise<MailResult> {
  if (!mailConfigured()) return { ok: false, error: 'Email service is not configured on the server.' };
  try {
    const { subject, text } = certificateEmail(opts.studentName, opts.projectName);
    const info = await getTransport().sendMail({
      from: env.SMTP_FROM,
      to: opts.to,
      subject,
      text,
      attachments: [{ filename: `RoboLearn-Certificate-${opts.certificateId}.pdf`, path: opts.pdfPath }],
    });
    const accepted = (info.accepted as string[]).map((a) => a.toLowerCase());
    if (!accepted.includes(opts.to.toLowerCase()))
      return { ok: false, error: 'The email provider did not accept the recipient address.' };
    return { ok: true, messageId: info.messageId };
  } catch (err) {
    return { ok: false, error: (err as Error).message.slice(0, 300) };
  }
}
