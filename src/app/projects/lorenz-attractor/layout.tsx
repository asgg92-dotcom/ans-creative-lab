import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Lorenz Attractor', description: '계수에 따라 궤적이 바뀌는 로렌츠 끌개' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
