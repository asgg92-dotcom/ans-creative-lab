import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Particle Flow',
  description: 'Gemini 스타일 인터랙티브 파티클 플로우 실험',
};

export default function ParticleFlowLayout({ children }: { children: React.ReactNode }) {
  return children;
}
