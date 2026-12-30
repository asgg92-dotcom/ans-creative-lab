import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Clock Drag',
  description: '시계 둘레를 드래그해 시간을 움직이는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
