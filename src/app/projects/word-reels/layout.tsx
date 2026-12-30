import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Word Reels',
  description: '클릭하면 세 개의 단어 릴이 따로 멈추는 실험',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
