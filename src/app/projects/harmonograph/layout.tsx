import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Harmonograph', description: '감쇠하는 진자 그림, 위상' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
