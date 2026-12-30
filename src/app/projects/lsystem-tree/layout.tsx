import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'L-System Tree', description: '바람에 기울어지는 재귀 나무' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
