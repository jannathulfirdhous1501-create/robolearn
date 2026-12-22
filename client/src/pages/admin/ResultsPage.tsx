import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorText } from '../../lib/api';
 
interface Row {
  studentId: string;
  name: string;
  email: string;
  completionStatus: 'not-started' | 'in-progress' | 'completed';
  connectionsDone: number;
  connectionsTotal: number;
  wrongAttempts: number;
  hintsUsed: number;
  compilationStatus: string;
  updatedAt: string;
}
interface Results {
  practical: { title: string };
  totals: { students: number; completed: number; inProgress: number };
  students: Row[];
}
 
const badge = {
  completed: 'bg-green-100 text-green-800',
  'in-progress': 'bg-amber-100 text-amber-800',
  'not-started': 'bg-slate-100 text-slate-700',
};
 
export default function ResultsPage() {
  const { id } = useParams();
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<Results>(`/practicals/${id}/results`)
      .then(setData)
      .catch((e) => setError(errorText(e)));
  }, [id]);
  if (error)
    return (
      <p role="alert" className="p-6 text-red-600">
        {error}
      </p>
    );
  if (!data) return <p className="p-6">Loading...</p>;
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <Link to="/admin" className="text-sm text-blue-700 hover:underline">
        All projects
      </Link>
      <h1 className="text-2xl font-bold">Results: {data.practical.title}</h1>
      <p className="text-slate-600">
        {data.totals.students} student(s) • {data.totals.completed} completed •{' '}
        {data.totals.inProgress} in progress
      </p>
      <table className="w-full rounded-lg border bg-white text-left text-sm">
        <thead>
          <tr className="border-b bg-slate-50 text-slate-600">
            <th className="p-2">Student</th>
            <th>Status</th>
            <th>Connections</th>
            <th>Wrong attempts</th>
            <th>Hints</th>
            <th>Compile</th>
            <th>Last activity</th>
          </tr>
        </thead>
        <tbody>
          {data.students.map((s) => (
            <tr key={s.studentId} className="border-b last:border-0">
              <td className="p-2">
                <div className="font-medium">{s.name}</div>
                <div className="text-xs text-slate-500">{s.email}</div>
              </td>
              <td>
                <span className={`rounded-full px-2 py-0.5 text-xs ${badge[s.completionStatus]}`}>
                  {s.completionStatus}
                </span>
              </td>
              <td>
                {s.connectionsDone}/{s.connectionsTotal}
              </td>
              <td>{s.wrongAttempts}</td>
              <td>{s.hintsUsed}</td>
              <td>{s.compilationStatus}</td>
              <td>{new Date(s.updatedAt).toLocaleString()}</td>
            </tr>
          ))}
          {data.students.length === 0 && (
            <tr>
              <td colSpan={7} className="p-4 text-slate-500">
                No student has opened this project yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
