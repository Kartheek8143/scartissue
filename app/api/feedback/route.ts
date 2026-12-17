import { HindsightClient } from '@vectorize-io/hindsight-client';

const client = new HindsightClient({
  baseUrl: 'https://api.hindsight.vectorize.io',
  apiKey: process.env.HINDSIGHT_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { error, action, result } = await req.json();
    const id = `INC-F${Date.now()}`;
    await client.retain('scartissue-feedback',
      `${id}: ${error}. Attempts: ${action} (${result}).`);
    return Response.json({ id });
  } catch (e) {
    console.error(e);
    return Response.json({ message: 'Could not save' }, { status: 500 });
  }
}