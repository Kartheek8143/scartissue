'use client';
import { useState } from 'react';

type Result = { do: string[]; dont: string[]; evidence: string[] };

const post = async (url: string, body: object) => {
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export default function Home() {
  const [error, setError] = useState('');
  const [useMemory, setUseMemory] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState('');
  const [log, setLog] = useState<string[]>([]);

  async function diagnose() {
    setStatus('Thinking...');
    setResult(null);
    try {
      setResult(await post('/api/diagnose', { error, useMemory }));
      setStatus('');
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  async function feedback(action: string, outcome: string) {
    setStatus('Saving...');
    try {
      const { id } = await post('/api/feedback', { error, action, result: outcome });
      setLog(l => [`${id}: "${action}" ${outcome}`, ...l]);
      setStatus('Saved to memory');
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">ScarTissue</h1>
      <p>Know what to try, and what not to.</p>
      <textarea className="w-full rounded border p-3" rows={4} value={error}
        onChange={e => setError(e.target.value)} placeholder="Paste your error" />
      <label className="flex gap-2">
        <input type="checkbox" checked={useMemory}
          onChange={e => { setUseMemory(e.target.checked); setResult(null); }} />
        Memory ON
      </label>
      <button className="rounded border px-4 py-2" onClick={diagnose}>Diagnose</button>
      <p>{status}</p>

      {result && (
        <div className="space-y-3">
          <section className="rounded border border-red-500 p-3">
            <h2 className="font-bold">Don&apos;t</h2>
            {result.dont.map(t => <p key={t}>{t}</p>)}
          </section>
          <section className="rounded border border-green-500 p-3">
            <h2 className="font-bold">Do</h2>
            {result.do.map(t => (
              <div key={t} className="flex items-center gap-2 py-1">
                <span className="flex-1">{t}</span>
                <button className="rounded border px-2" onClick={() => feedback(t, 'worked')}>Worked</button>
                <button className="rounded border px-2" onClick={() => feedback(t, 'failed')}>Failed</button>
              </div>
            ))}
          </section>
          <p>Evidence: {result.evidence.join(', ') || 'none'}</p>
        </div>
      )}

      <h2 className="font-bold">Learned this session</h2>
      {log.map(l => <p key={l}>{l}</p>)}
    </main>
  );
}