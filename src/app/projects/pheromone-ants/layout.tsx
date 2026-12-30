import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Pheromone Ants', description: '개미, 페로몬, 클릭한 먹이' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
