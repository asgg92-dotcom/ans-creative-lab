import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Radar Sweep',
  description: '회전하는 레이더. 클릭하면 점이 남는다',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
