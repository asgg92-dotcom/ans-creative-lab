import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Curly Cursor', description: '커서를 말려 따라오는 색 리본' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
