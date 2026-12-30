import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pendulum Drop',
  description: '클릭한 자리에 흔들리는 추가 매달리는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
