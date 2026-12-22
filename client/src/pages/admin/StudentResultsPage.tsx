import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../../lib/api';
import { downloadFile } from '../../lib/download';
import { btn, input } from '../../components/ui';
 
interface Row {
  studentId: string; studentName: string; email: string; institution: string; department: string; course: string;
  yearOfStudy: string; practicalId: string; projectName: string; projectStatus: string; circuitStatus: string;
  quizScore: number | null; totalMarks: number | null; passFail: string; certificateStatus: string;
  certificateEmailStatus: string; completionDate: string;
}
const COLS: [string, (r: Row) => string][] = [
  ['Student', (r) => r.studentName], ['Email', (r) => r.email], ['Institution', (r) => r.institution], ['Department', (r) => r.department],
  ['Course', (r) => r.course], ['Year', (r) => r.yearOfStudy], ['Project', (r) => r.projectName], ['Project status', (r) => r.projectStatus],
  ['Circuit', (r) => r.circuitStatus], ['Score', (r) => (r.quizScore === null ? '-' : String(r.quizScore))], ['Total', (r) => (r.totalMarks === null ? '-' : String(r.totalMarks))],
  ['Result', (r) => r.passFail], ['Certificate', (r) => r.certificateStatus], ['Email', (r) => r.certificateEmailStatus], ['Date', (r) => r.completionDate],
];
 
export default function StudentResultsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [f, setF] = useState({ q: '', institution: '', course: '', status: '' });
  const [error, setError] = useState('');
  const qs = useCallback(() => new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString(), [f]);
  const load = useCallback(() => api<{ rows: Row[] }>(`/admin/results?${qs()}`).then((r) => setRows(r.rows)).catch((e) => setError(errorText(e))), [qs]);
  useEffect(() => { const t = setTimeout(() => void load(), 300); return () => clearTimeout(t); }, [load]); // debounce typing
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-2xl font-bold">Student results</h1>
      <div className="flex flex-wrap gap-2">
        <input className={`${input} !w-56`} placeholder="Search name or email" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        <input className={`${input} !w-48`} placeholder="Institution (exact)" value={f.institution} onChange={(e) => setF({ ...f, institution: e.target.value })} />
        <input className={`${input} !w-40`} placeholder="Course (exact)" value={f.course} onChange={(e) => setF({ ...f, course: e.target.value })} />
        <select className={`${input} !w-40`} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
          <option value="">Any status</option><option value="completed">Completed</option><option value="in-progress">In progress</option>
        </select>
        <button className={btn} onClick={() => void downloadFile(`/admin/results/export.csv?${qs()}`, 'robolearn-student-results.csv')}>Export CSV</button>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <div className="overflow-auto rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-left"><tr>{COLS.map(([h], i) => <th key={i} className="whitespace-nowrap px-2 py-1">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t">{COLS.map(([, g], j) => <td key={j} className="whitespace-nowrap px-2 py-1">{g(r)}</td>)}</tr>)}
            {rows.length === 0 && <tr><td className="p-3 text-slate-500" colSpan={COLS.length}>No student activity matches these filters yet.</td></tr>}</tbody>
        </table>
      </div>
    </div>
  );
}
