import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../../lib/api';
import { btn, card, input } from '../../components/ui';

interface StudentRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  institution: string;
  yearOfStudy: string;
  passwordStatus: string;
  createdAt?: string;
}

export default function StudentsAdminPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const res = await api<{ students: StudentRecord[] }>(`/admin/students${query}`);
      setStudents(res.students || []);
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

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student management</h1>
          <p className="text-sm text-slate-500">
            All registered student accounts stored in MongoDB ({students.length} shown).
          </p>
        </div>
        <span className="flex-1" />
        <input
          className={`${input} !w-64`}
          placeholder="Search name, email, phone, school"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search students"
        />
        <button className={btn} onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      <p className="text-xs text-slate-500">
        For student privacy and security, passwords are stored as one-way bcrypt hashes and are never displayed in plaintext.
      </p>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {loading && students.length === 0 ? (
        <div className={card}>Loading students...</div>
      ) : (
        <div className="overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Student Name</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Email Address</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Phone Number</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">School Name</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Grade / Class</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Password</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-t border-slate-200 hover:bg-slate-50">
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">
                    {s.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">{s.email}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {s.phone || '-'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {s.institution || '-'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {s.yearOfStudy || '-'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {s.passwordStatus || 'Encrypted (bcrypt)'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {s.createdAt ? new Date(s.createdAt).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                    No registered students match your search yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
