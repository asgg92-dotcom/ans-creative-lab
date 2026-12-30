import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Stamp Press',
  description: '클릭할 때마다 도장이 각도 있게 찍히는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
