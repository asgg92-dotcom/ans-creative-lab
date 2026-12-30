import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const filePath = path.join(process.cwd(), 'src/data/experiment-checks.json');

export async function GET() {
  try {
    const raw = await readFile(filePath, 'utf8');
    const slugs = JSON.parse(raw);
    return Response.json(Array.isArray(slugs) ? slugs : []);
  } catch {
    return Response.json([]);
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const slugs = Array.isArray(body) ? body.filter((slug) => typeof slug === 'string') : [];
  await writeFile(filePath, `${JSON.stringify(slugs, null, 2)}\n`);
  return Response.json(slugs);
}
