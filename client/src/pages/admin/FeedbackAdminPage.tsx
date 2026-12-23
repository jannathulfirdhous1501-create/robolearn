import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../../lib/api';
import { btn, card, input } from '../../components/ui';

interface Item {
  _id: string;
  overallRating: number;
  learningRating: number;
  simulatorRating: number;
  difficultyRating: number;
  averageRating?: number;
  suggestions?: string;
  comments?: string;
  projectTitle?: string;
  projectSlug?: string;
  createdAt?: string;
  studentId?: {
    name?: string;
    email?: string;
    phone?: string;
    institution?: string;
    yearOfStudy?: string;
  };
  practicalId?: { title?: string; slug?: string };
}

interface Stats {
  count: number;
  overall: number;
  learning: number;
  simulator: number;
  difficulty: number;
}

export default function FeedbackAdminPage() {
  const [d, setD] = useState<{ feedback: Item[]; stats: Stats | null }>({
    feedback: [],
    stats: null,
  });
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const res = await api<typeof d>(`/admin/feedback${query}`);
      setD({ feedback: res.feedback || [], stats: res.stats ?? null });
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

  const f = (n: number | undefined) => (typeof n === 'number' ? n.toFixed(1) : '-');

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student feedback</h1>
          <p className="text-sm text-slate-500">
            Feedback submitted by students and linked to their accounts.
          </p>
        </div>
        <span className="flex-1" />
        <input
          className={`${input} !w-64`}
          placeholder="Search student, email, project, message"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search feedback"
        />
        <button className={btn} onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {d.stats && (
        <div className={card}>
          <b>{d.stats.count}</b> responses • Overall {f(d.stats.overall)}/5 • Learning{' '}
          {f(d.stats.learning)}/5 • Simulator {f(d.stats.simulator)}/5 • Difficulty{' '}
          {f(d.stats.difficulty)}/5
        </div>
      )}

      {loading && d.feedback.length === 0 ? (
        <div className={card}>Loading feedback...</div>
      ) : d.feedback.length === 0 ? (
        <div className={`${card} text-slate-500`}>No feedback submitted yet.</div>
      ) : (
        <div className="space-y-3">
          {d.feedback.map((x) => {
            const title = x.practicalId?.title || x.projectTitle || x.projectSlug || 'Project';
            const avg =
              typeof x.averageRating === 'number' && x.averageRating > 0
                ? x.averageRating.toFixed(1)
                : ((x.overallRating + x.learningRating + x.simulatorRating + x.difficultyRating) / 4).toFixed(1);
            return (
              <div key={x._id} className={`${card} space-y-1.5`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {x.studentId?.name || 'Student'}{' '}
                      <span className="font-normal text-slate-500">on {title}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {x.studentId?.email || '-'}
                      {x.studentId?.institution ? ` • ${x.studentId.institution}` : ''}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div className="font-semibold text-slate-800">Rating: {avg}/5</div>
                    <div>{x.createdAt ? new Date(x.createdAt).toLocaleString() : '-'}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  Overall {x.overallRating}/5 • Learning {x.learningRating}/5 • Simulator{' '}
                  {x.simulatorRating}/5 • Difficulty {x.difficultyRating}/5
                </p>
                {x.suggestions && (
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">Suggestions:</span> {x.suggestions}
                  </p>
                )}
                {x.comments ? (
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">Feedback message:</span> {x.comments}
                  </p>
                ) : (
                  !x.suggestions && (
                    <p className="text-xs italic text-slate-400">No written notes provided.</p>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
