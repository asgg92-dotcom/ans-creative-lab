import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Game of Life', description: '칸을 칠하고 속도를 조절하는 생명 게임' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
