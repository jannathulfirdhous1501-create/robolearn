import { Types } from 'mongoose';
import { User } from '../models/User.js';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Certificate } from '../models/Certificate.js';
 
export interface ResultRow {
  studentId: string; studentName: string; email: string; institution: string; department: string;
  course: string; yearOfStudy: string; practicalId: string; projectName: string;
  projectStatus: string; circuitStatus: string; quizScore: number | null; totalMarks: number | null;
  passFail: string; certificateStatus: string; certificateId: string; certificateEmailStatus: string;
  completionDate: string;
}
 
export interface ResultFilter {
  q?: string; institution?: string; course?: string; practicalId?: string; status?: string;
}
 
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 
/** One row per student per project the student has started. All values come from MongoDB. */
export async function buildResultRows(f: ResultFilter): Promise<ResultRow[]> {
  const userQuery: Record<string, unknown> = { role: 'student' };
  if (f.institution) userQuery.institution = f.institution;
  if (f.course) userQuery.course = f.course;
  if (f.q) {
    const rx = new RegExp(esc(f.q.slice(0, 60)), 'i'); // escaped: no regex injection
    userQuery.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(userQuery).lean();
  const ids = users.map((u) => u._id);
  const progressQuery: Record<string, unknown> = { studentId: { $in: ids } };
  if (f.practicalId) progressQuery.practicalId = new Types.ObjectId(f.practicalId);
  const [progress, practicals, attempts, certs] = await Promise.all([
    Progress.find(progressQuery).lean(),
    Practical.find().select('title').lean(),
    QuizAttempt.find({ studentId: { $in: ids } }).sort({ score: -1, attemptedAt: -1 }).lean(),
    Certificate.find({ studentId: { $in: ids } }).lean(),
  ]);
  const uById = new Map(users.map((u) => [String(u._id), u]));
  const pById = new Map(practicals.map((p) => [String(p._id), p.title]));
  const key = (s: unknown, p: unknown) => `${String(s)}|${String(p)}`;
  const best = new Map<string, (typeof attempts)[number]>();
  for (const a of attempts) if (!best.has(key(a.studentId, a.practicalId))) best.set(key(a.studentId, a.practicalId), a); // sorted: best first
  const certBy = new Map(certs.map((c) => [key(c.studentId, c.practicalId), c]));
 
  const rows: ResultRow[] = progress.map((pr) => {
    const u = uById.get(String(pr.studentId))!;
    const k = key(pr.studentId, pr.practicalId);
    const a = best.get(k);
    const c = certBy.get(k);
    const projectDone = pr.completionStatus === 'completed' && !!c;
    return {
      studentId: String(u._id), studentName: u.name, email: u.email, institution: u.institution ?? '',
      department: u.department ?? '', course: u.course ?? '', yearOfStudy: u.yearOfStudy ?? '',
      practicalId: String(pr.practicalId), projectName: pById.get(String(pr.practicalId)) ?? '(deleted project)',
      projectStatus: projectDone ? 'completed' : pr.completionStatus === 'not-started' ? 'not-started' : 'in-progress',
      circuitStatus: pr.completionStatus === 'completed' ? 'completed' : pr.completionStatus,
      quizScore: a ? a.score : null, totalMarks: a ? a.totalMarks : null,
      passFail: a ? (a.passed ? 'Pass' : 'Fail') : '-',
      certificateStatus: c ? 'issued' : 'not-issued', certificateId: c?.certificateId ?? '',
      certificateEmailStatus: c ? c.emailStatus : '-',
      completionDate: (c?.completionDate ?? pr.completedAt)?.toISOString().slice(0, 10) ?? '',
    };
  });
  return f.status ? rows.filter((r) => r.projectStatus === f.status) : rows;
}
 
/** Spreadsheet apps run cells starting with = + - @ as formulas, so neutralise them. */
export const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
 
export function toCsv(rows: ResultRow[]): string {
  const head = ['Student Name','Email','Institution','Department','Course','Year of Study','Project','Project Status','Circuit Status','Quiz Score','Total Marks','Pass/Fail','Certificate Status','Certificate ID','Certificate Email Status','Completion Date'];
  const body = rows.map((r) => [r.studentName,r.email,r.institution,r.department,r.course,r.yearOfStudy,r.projectName,r.projectStatus,r.circuitStatus,r.quizScore,r.totalMarks,r.passFail,r.certificateStatus,r.certificateId,r.certificateEmailStatus,r.completionDate].map(csvCell).join(','));
  return '\uFEFF' + [head.map(csvCell).join(','), ...body].join('\r\n'); // BOM so Excel reads UTF-8
}
