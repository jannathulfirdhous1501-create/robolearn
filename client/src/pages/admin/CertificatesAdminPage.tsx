import { useCallback, useEffect, useState } from 'react';
import { api, errorText, post } from '../../lib/api';
import { btn, card, input } from '../../components/ui';

interface C {
  certificateId: string;
  studentName: string;
  email: string;
  institution?: string;
  grade?: string;
  course?: string;
  projectTitle: string;
  projectSlug?: string;
  completionDate?: string;
  generationDate?: string;
  generationTime?: string;
  createdAt?: string;
  pdfFile?: string;
  emailStatus: string;
  emailError: string;
  emailSentAt?: string;
  studentId?: {
    name?: string;
    email?: string;
    phone?: string;
    institution?: string;
    yearOfStudy?: string;
  };
}

export default function CertificatesAdminPage() {
  const [list, setList] = useState<C[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [selected, setSelected] = useState<C | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const r = await api<{ certificates: C[] }>(`/admin/certificates${query}`);
      setList(r.certificates || []);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
  }, [load]);

  async function resend(id: string) {
    setMsg('');
    try {
      await post(`/certificates/${id}/resend`, {});
      setMsg(`Resent ${id}.`);
    } catch (e) {
      setMsg(errorText(e));
    }
    void load();
  }

  const formatIssueDate = (c: C) => {
    if (c.generationDate) {
      return c.generationTime ? `${c.generationDate} ${c.generationTime}` : c.generationDate;
    }
    const dt = c.completionDate || c.createdAt;
    return dt ? new Date(dt).toLocaleString() : '-';
  };

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Issued certificates</h1>
          <p className="text-sm text-slate-500">
            Unique certificate records linked to student accounts ({list.length} shown).
          </p>
        </div>
        <span className="flex-1" />
        <input
          className={`${input} !w-64`}
          placeholder="Search student, email, project, ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search certificates"
        />
        <button className={btn} onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      {msg && (
        <p role="status" className="text-sm text-slate-700">
          {msg}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {loading && list.length === 0 ? (
        <div className={card}>Loading certificates...</div>
      ) : (
        <div className="overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Certificate ID</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Student</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Certificate / Project</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Issue Date</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Email Status</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.certificateId} className="border-t border-slate-200 hover:bg-slate-50">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-slate-800">
                    {c.certificateId}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="font-medium text-slate-900">{c.studentName}</div>
                    <div className="text-xs text-slate-500">{c.email}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-800">{c.projectTitle}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {formatIssueDate(c)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {c.emailStatus}
                    {c.emailError && (
                      <span className="block text-xs text-red-600">{c.emailError}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex items-center gap-2">
                      <button className={btn} onClick={() => setSelected(c)}>
                        View details
                      </button>
                      {c.pdfFile && (
                        <button className={btn} onClick={() => void resend(c.certificateId)}>
                          Resend email
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                    No certificates have been issued yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl text-slate-900 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-bold">Certificate Details</h2>
                <p className="font-mono text-xs text-slate-500">{selected.certificateId}</p>
              </div>
              <button className={btn} onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Student Name</dt>
                <dd className="font-medium">{selected.studentName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Email Address</dt>
                <dd>{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">School Name</dt>
                <dd>{selected.institution || selected.studentId?.institution || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Grade / Class</dt>
                <dd>
                  {selected.grade ||
                    selected.course ||
                    selected.studentId?.yearOfStudy ||
                    '-'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">Certificate Name / Project</dt>
                <dd className="font-medium">{selected.projectTitle}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Issue Date</dt>
                <dd>{formatIssueDate(selected)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Email Status</dt>
                <dd>{selected.emailStatus}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
