import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kaleidoscope Draw',
  description: '드래그하면 8방향으로 대칭되는 선이 남는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
