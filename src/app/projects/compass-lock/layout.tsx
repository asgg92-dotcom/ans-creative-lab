import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Compass Lock',
  description: '바늘이 커서를 향하고, 클릭하면 그 각도가 고정된다',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
