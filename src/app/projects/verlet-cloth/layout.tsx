import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Verlet Cloth', description: '중력이 있는 천을 드래그하는 실험' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
