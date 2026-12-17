import fs from 'node:fs';
import { HindsightClient } from '@vectorize-io/hindsight-client';

const client = new HindsightClient({
  baseUrl: 'https://api.hindsight.vectorize.io',
  apiKey: process.env.HINDSIGHT_API_KEY,
});
const all = JSON.parse(fs.readFileSync('data/scartissue_incidents.json', 'utf8'));

for (const i of all.slice(0, -4)) {
  const tries = i.attempts.map(a => `${a.action} (${a.result})`).join('; ');
  await client.retain('scartissue',
    `${i.id} on ${i.date}, ${i.service}: ${i.symptom}. Log: ${i.error_log}. ` +
    `Root cause: ${i.root_cause}. Attempts: ${tries}.`);
  console.log('saved', i.id);
}