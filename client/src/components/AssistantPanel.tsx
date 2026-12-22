import { useEffect, useRef, useState } from 'react';
import { useSimulator } from '../store/simulatorStore';
import { btnPrimary, input } from './ui';
 
export default function AssistantPanel() {
  const chat = useSimulator((s) => s.chat);
  const asking = useSimulator((s) => s.asking);
  const ask = useSimulator((s) => s.ask);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
  end.current?.scrollIntoView({ block: 'end' });
}, [chat]);
  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="border-b px-3 py-1.5 text-sm font-semibold">AI assistant</div>
      <div className="min-h-0 flex-1 space-y-2 overflow-auto p-2 text-sm" aria-live="polite">
        {chat.map((m, i) => (
          <div
            key={i}
            className={`max-w-[92%] whitespace-pre-wrap rounded-lg px-3 py-2 ${m.role === 'user' ? 'ml-auto bg-blue-600 text-white' : 'border bg-slate-50'}`}
          >
            {m.content}
          </div>
        ))}
        {asking && <div className="text-slate-500">Thinking...</div>}
        <div ref={end} />
      </div>
      <form
        className="flex gap-2 border-t p-2"
        onSubmit={(e) => {
          e.preventDefault();
          const q = text.trim();
          if (!q) return;
          setText('');
          void ask(q);
        }}
      >
        <input
          className={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about the circuit or your code"
          aria-label="Ask the assistant"
          maxLength={1000}
        />
        <button className={btnPrimary} disabled={asking}>
          Ask
        </button>
      </form>
    </div>
  );
}
