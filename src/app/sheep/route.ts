// 낙서 양: 한 파일로 묶은 작품을 사이트 메뉴 없이 그대로 내보낸다.
// sheep.html은 영상미디어/미디어아트/붉은 양 2027/배포/낙서양_묶기.py로 다시 만든다.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const dynamic = 'force-static';

export async function GET() {
  const html = await readFile(path.join(process.cwd(), 'src/app/sheep/sheep.html'), 'utf8');
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
