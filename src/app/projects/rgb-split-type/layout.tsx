import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RGB Split Type',
  description: '마우스에 따라 RGB 채널이 어긋나는 타이포그래피 실험',
};

export default function RgbSplitTypeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
