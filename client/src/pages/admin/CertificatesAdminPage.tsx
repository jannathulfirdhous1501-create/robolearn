import { useEffect, useState } from 'react';
import { api, errorText, post } from '../../lib/api';
import { btn } from '../../components/ui';
 
interface C { certificateId: string; studentName: string; email: string; projectTitle: string; emailStatus: string; emailError: string; emailSentAt?: string }
 
export default function CertificatesAdminPage() {
  const [list, setList] = useState<C[]>([]);
  const [msg, setMsg] = useState('');
  const load = () => api<{ certificates: C[] }>('/admin/certificates').then((r) => setList(r.certificates));
  useEffect(() => { void load(); }, []);
  async function resend(id: string) {
    try { await post(`/certificates/${id}/resend`, {}); setMsg(`Resent ${id}.`); } catch (e) { setMsg(errorText(e)); }
    void load();
  }
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-2xl font-bold">Issued certificates</h1>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      <table className="min-w-full bg-white text-sm">
        <thead className="bg-slate-100 text-left"><tr><th className="p-2">ID</th><th>Student</th><th>Project</th><th>Email status</th><th /></tr></thead>
        <tbody>{list.map((c) => (
          <tr key={c.certificateId} className="border-t">
            <td className="p-2 font-mono">{c.certificateId}</td><td>{c.studentName}<br /><span className="text-xs text-slate-500">{c.email}</span></td>
            <td>{c.projectTitle}</td><td>{c.emailStatus}{c.emailError && <span className="block text-xs text-red-600">{c.emailError}</span>}</td>
            <td><button className={btn} onClick={() => void resend(c.certificateId)}>Resend email</button></td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}
