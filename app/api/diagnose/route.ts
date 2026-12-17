import { HindsightClient } from '@vectorize-io/hindsight-client';

const client = new HindsightClient({
  baseUrl: 'https://api.hindsight.vectorize.io',
  apiKey: process.env.HINDSIGHT_API_KEY,
});

async function search(bank: string, query: string) {
  try {
    const found = await client.recall(bank, query, { budget: 'low' });
    return found.results.map(r => r.text).join('\n');
  } catch (e) {
    console.error(bank, e);
    return '';
  }
}

export async function POST(req: Request) {
  try {
    const { error, useMemory = true } = await req.json();
    if (!error?.trim()) {
      return Response.json({ message: 'Enter an error' }, { status: 400 });
    }

    const [past, feedback] = useMemory
      ? await Promise.all([search('scartissue', error), search('scartissue-feedback', error)])
      : ['', ''];

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are an on-call assistant. Reply in JSON with keys "do", "dont", "evidence", each an array of short strings. ' +
              'ENGINEER FEEDBACK is newer than PAST INCIDENTS and overrides it. ' +
              'An action marked failed in feedback for a similar error must appear in "dont" and never in "do", even if it worked before. ' +
              'Also put failed attempts from similar past incidents in "dont". ' +
              'If ENGINEER FEEDBACK affects your answer, include "Engineer feedback" in "evidence". ' +
	      'Never repeat the same warning in different words. ' +
	      'Cite only incident IDs that appear in the text given. ' +
              'If nothing is similar, give general advice and leave "dont" and "evidence" empty.',
          },
          {
            role: 'user',
            content: `Error: ${error}\n\nENGINEER FEEDBACK:\n${feedback || 'none'}\n\nPAST INCIDENTS:\n${past || 'none'}`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Groq error ${res.status}`);

    const data = await res.json();
    return Response.json(JSON.parse(data.choices[0].message.content));
  } catch (e) {
    console.error(e);
    return Response.json({ message: 'Diagnosis failed' }, { status: 500 });
  }
}