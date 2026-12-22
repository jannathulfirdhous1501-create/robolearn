import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { card } from '../../components/ui';
 
interface Item { _id: string; overallRating: number; learningRating: number; simulatorRating: number; difficultyRating: number; suggestions: string; comments: string; studentId?: { name: string; email: string }; practicalId?: { title: string } }
interface Stats { count: number; overall: number; learning: number; simulator: number; difficulty: number }
 
export default function FeedbackAdminPage() {
  const [d, setD] = useState<{ feedback: Item[]; stats: Stats | null }>({ feedback: [], stats: null });
  useEffect(() => { api<typeof d>('/admin/feedback').then(setD); }, []);
  const f = (n: number) => n.toFixed(1);
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-2xl font-bold">Student feedback</h1>
      {d.stats && <div className={card}>{d.stats.count} responses • overall {f(d.stats.overall)} • learning {f(d.stats.learning)} • simulator {f(d.stats.simulator)} • difficulty {f(d.stats.difficulty)}</div>}
      {d.feedback.map((x) => (
        <div key={x._id} className={card}>
          <p className="font-medium">{x.studentId?.name} on {x.practicalId?.title}</p>
          <p className="text-sm">Overall {x.overallRating}/5 • Learning {x.learningRating}/5 • Simulator {x.simulatorRating}/5 • Difficulty {x.difficultyRating}/5</p>
          {x.suggestions && <p className="text-sm">Suggestions: {x.suggestions}</p>}{x.comments && <p className="text-sm">Comments: {x.comments}</p>}
        </div>))}
    </div>
  );
}
