import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Flashlight Reveal',
  description: '손전등이 지나가야 문장이 보이는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
