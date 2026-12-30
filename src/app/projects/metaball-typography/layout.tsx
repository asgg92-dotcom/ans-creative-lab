import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Metaball Typography',
  description: '키보드 타이핑으로 WebGL 메타볼 타이포그래피를 생성하는 실험',
};

export default function MetaballTypographyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
