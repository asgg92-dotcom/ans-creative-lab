import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Flocking Boids', description: '분리, 정렬, 응집으로 움직이는 무리' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
