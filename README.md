# ScarTissue
An on-call agent that remembers which fixes failed.

## How it uses Hindsight
- retain: stores past incidents and engineer feedback
- recall: finds similar incidents and feedback for a new error
- Feedback has its own memory bank and overrides older advice

## Run
1. npm install
2. Add HINDSIGHT_API_KEY and GROQ_API_KEY to .env.local
3. node --env-file=.env.local scripts/load.mjs
4. npm run dev

Stack: Next.js, TypeScript, Hindsight Cloud, Groq (openai/gpt-oss-120b).
Data is synthetic.