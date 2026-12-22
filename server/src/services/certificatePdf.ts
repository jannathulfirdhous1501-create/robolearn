import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import PDFDocument from 'pdfkit';
import { certRoot, certTemplatePath } from '../config/env.js';
 
export interface CertificateData {
  certificateId: string;
  studentName: string;
  institution: string;
  course: string;
  department: string;
  projectTitle: string;
  score: number;
  totalMarks: number;
  completionDate: Date;
}
 
export const newCertificateId = () =>
  `RL-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
 
export const CERT_ID_RE = /^RL-\d{4}-[0-9A-F]{8}$/;
 
const W = 1024;
const H = 723; // same size as the existing template image, so percentages from the old UI map 1:1
 
const dmy = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
 
/** Draws one line of text centred in a box, shrinking the font until it fits. */
function fit(doc: PDFKit.PDFDocument, text: string, font: string, size: number, x: number, bottomY: number, w: number, color: string) {
  let s = size;
  doc.font(font);
  while (s > 7 && doc.fontSize(s).widthOfString(text) > w) s -= 0.5;
  doc.fillColor(color).fontSize(s).text(text, x, bottomY - s, { width: w, align: 'center', lineBreak: false });
}
 
/** Writes the PDF onto the ORIGINAL RoboLearn certificate template. Returns the file name. */
export async function generateCertificatePdf(data: CertificateData): Promise<string> {
  fs.mkdirSync(certRoot, { recursive: true });
  const fileName = `${data.certificateId}.pdf`; // derived from our own ID, never from user input
  const filePath = path.join(certRoot, fileName);
 
  await new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ size: [W, H], margin: 0, info: { Title: `RoboLearn Certificate ${data.certificateId}` } });
    const out = fs.createWriteStream(filePath);
    out.on('finish', () => resolve());
    out.on('error', reject);
    doc.on('error', reject);
    doc.pipe(out);
 
    doc.image(certTemplatePath, 0, 0, { width: W, height: H });
    const navy = '#0A1931';
    // Positions are the percentages used by the existing Certificate.jsx overlay.
    fit(doc, data.studentName.toUpperCase(), 'Times-Bold', 30, 0.21 * W, 0.477 * H, 0.58 * W, navy);
    fit(doc, data.course, 'Helvetica-Bold', 13, 0.243 * W, 0.539 * H, 0.11 * W, navy);
    fit(doc, data.institution, 'Helvetica-Bold', 13, 0.574 * W, 0.539 * H, 0.242 * W, navy);
    doc.font('Helvetica-Bold').fontSize(19).fillColor('#E67E22');
    fit(doc, data.projectTitle, 'Helvetica-Bold', 19, 0.515 * W, 0.609 * H, 0.3 * W, '#E67E22');
    fit(doc, dmy(data.completionDate), 'Helvetica-Bold', 12, 0.42 * W, 0.875 * H, 0.105 * W, navy);
    fit(doc, data.certificateId, 'Courier-Bold', 11, 0.648 * W, 0.875 * H, 0.108 * W, navy);
    // Extra facts required by the new spec, kept small and clear of the template artwork.
    const line = `${data.department ? data.department + '  |  ' : ''}Quiz score: ${data.score}/${data.totalMarks}`;
    fit(doc, line, 'Helvetica-Oblique', 10, 0.25 * W, 0.832 * H, 0.5 * W, navy);
    doc.end();
  });
  return fileName;
}
