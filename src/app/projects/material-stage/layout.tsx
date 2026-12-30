import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Material Stage',
  description: '조형, 질감, 조명을 한 장면에서 고르는 3D 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
