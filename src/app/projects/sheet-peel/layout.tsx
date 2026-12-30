import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sheet Peel',
  description: '오른쪽으로 드래그하면 종이 한 장이 벗겨진다',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
