import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, errorText } from '../../lib/api';
import { card } from '../../components/ui';
import { useAuthStore } from '../../store/authStore';

interface Stats {
  totalStudents: number;
  totalProjects: number;
  totalComponents: number;
  completedProjects: number;
  certificatesIssued: number;
  averageQuizPercent: number;
  institutionWise: { institution: string; count: number }[];
  courseWise: { course: string; count: number }[];
  projectWise: { project: string; completed: number }[];
}

export default function AdminDashboardPage() {
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const logout = useAuthStore((st) => st.logout);
  const navigate = useNavigate();

  useEffect(() => {
    api<Stats>('/admin/stats')
      .then(setS)
      .catch((e) => setError(errorText(e)));
  }, []);

  if (error) {
    const isAuthErr =
      error.toLowerCase().includes('token') ||
      error.toLowerCase().includes('auth') ||
      error.toLowerCase().includes('permission');

    return (
      <div className="max-w-md mx-auto my-16 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xl mx-auto mb-3">
          !
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">
          {isAuthErr ? 'Authentication Required' : 'Failed to Load'}
        </h2>
        <p role="alert" className="text-sm text-slate-500 mb-6">
          {error}
        </p>
        <button
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
          className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm"
        >
          Return to Sign In
        </button>
      </div>
    );
  }

  if (!s) return <p className="p-6">Loading...</p>;

  const stat = (l: string, v: string | number) => (
    <div className={card}>
      <p className="text-sm text-slate-500">{l}</p>
      <p className="text-2xl font-bold">{v}</p>
    </div>
  );

  const list = (title: string, rows: [string, number][]) => (
    <section className={card}>
      <h2 className="mb-1 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">No data yet.</p>
      ) : (
        <ul className="text-sm">
          {rows.map(([k, v]) => (
            <li key={k} className="flex justify-between">
              <span>{k}</span>
              <b>{v}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stat('Students', s.totalStudents)}
        {stat('Projects', s.totalProjects)}
        {stat('Components', s.totalComponents)}
        {stat('Completed projects', s.completedProjects)}
        {stat('Certificates', s.certificatesIssued)}
        {stat('Avg quiz', `${s.averageQuizPercent}%`)}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {list(
          'Students by institution',
          s.institutionWise.map((x) => [x.institution, x.count]),
        )}
        {list(
          'Students by course',
          s.courseWise.map((x) => [x.course, x.count]),
        )}
        {list(
          'Completions by project',
          s.projectWise.map((x) => [x.project, x.completed]),
        )}
      </div>
    </div>
  );
}
