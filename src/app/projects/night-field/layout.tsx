import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Night Field', description: '흐름, 무리, 색 궤적, 마우스 흩어짐이 한 장면' };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
