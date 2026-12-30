import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Iso Cubes',
  description: '마우스가 지나가면 아이소메트릭 큐브가 솟는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
