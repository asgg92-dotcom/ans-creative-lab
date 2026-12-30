import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Horizon Shift',
  description: '마우스에 따라 지평선 레이어가 어긋나는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
