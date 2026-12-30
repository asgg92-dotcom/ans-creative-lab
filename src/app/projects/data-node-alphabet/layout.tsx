import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '추상적 데이터-노드 그래픽 알파벳',
  description: '키보드로 A–Z를 데이터 그래픽 스타일로 렌더링하는 실험',
};

export default function DataNodeAlphabetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
