import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Fireworks Burst', description: '클릭하면 불꽃이 터지는 실험' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
