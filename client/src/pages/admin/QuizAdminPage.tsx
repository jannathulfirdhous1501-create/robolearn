import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, errorText, put } from '../../lib/api';
import { btn, btnPrimary, card, input } from '../../components/ui';
 
interface Q { text: string; options: string[]; correctIndex: number; explanation: string }
const blank = (): Q => ({ text: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' });
 
export default function QuizAdminPage() {
  const { id } = useParams(); // practical id
  const [qs, setQs] = useState<Q[]>([]);
  const [pass, setPass] = useState(60);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    api<{ quiz: { questions: Q[]; passMarkPercent: number } | null }>(`/admin/quizzes/${id}`).then((r) => {
      if (r.quiz) { setQs(r.quiz.questions); setPass(r.quiz.passMarkPercent); }
    });
  }, [id]);
  const edit = (i: number, patch: Partial<Q>) => setQs(qs.map((q, k) => (k === i ? { ...q, ...patch } : q)));
  async function save() {
    try {
      await put(`/admin/quizzes/${id}`, { passMarkPercent: pass, marksPerQuestion: 1, questions: qs.map(({ text, options, correctIndex, explanation }) => ({ text, options, correctIndex, explanation })) });
      setMsg('Quiz saved.');
    } catch (e) { setMsg(errorText(e)); }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">Quiz management</h1>
      <label className="text-sm">Passing mark % <input className={`${input} !w-20`} type="number" min={1} max={100} value={pass} onChange={(e) => setPass(+e.target.value)} /></label>
      {qs.map((q, i) => (
        <div key={i} className={`${card} space-y-2`}>
          <input className={input} placeholder="Question" value={q.text} onChange={(e) => edit(i, { text: e.target.value })} />
          {q.options.map((o, oi) => (
            <label key={oi} className="flex items-center gap-2">
              <input type="radio" checked={q.correctIndex === oi} onChange={() => edit(i, { correctIndex: oi })} aria-label={`Option ${oi + 1} is correct`} />
              <input className={input} placeholder={`Option ${oi + 1}`} value={o} onChange={(e) => edit(i, { options: q.options.map((x, k) => (k === oi ? e.target.value : x)) })} />
            </label>
          ))}
          <input className={input} placeholder="Explanation" value={q.explanation} onChange={(e) => edit(i, { explanation: e.target.value })} />
          <button className={btn} onClick={() => setQs(qs.filter((_, k) => k !== i))}>Delete question</button>
        </div>
      ))}
      <div className="flex gap-2"><button className={btn} onClick={() => setQs([...qs, blank()])}>Add question</button><button className={btnPrimary} onClick={() => void save()}>Save quiz</button></div>
      {msg && <p role="status">{msg}</p>}
    </div>
  );
}
