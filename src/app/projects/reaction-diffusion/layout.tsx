import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Reaction Diffusion', description: 'Gray-Scott 반응 확산 패턴' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
