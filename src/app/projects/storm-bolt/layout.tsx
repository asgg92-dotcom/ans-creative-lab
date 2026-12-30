import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Storm Bolt', description: '번개 분기, 비, 잔광' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
