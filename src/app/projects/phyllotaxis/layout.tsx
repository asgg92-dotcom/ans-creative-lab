import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Phyllotaxis', description: '황금각으로 씨앗이 배치되는 해바라기' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
