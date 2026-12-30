import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Hex Ripple', description: '육각 격자 위를 지나가는 파동' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
