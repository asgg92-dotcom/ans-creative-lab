import Link from 'next/link';
import { ExperimentList } from '@/components/ExperimentList';
import { PasscodeGate } from '@/components/PasscodeGate';
import { experiments } from '@/data/experiments';

export const metadata = {
  title: 'Experiments - LinkHub',
  description: '실험 중인 프로젝트 목록',
};

export default function ExperimentsPage() {
  return (
    <PasscodeGate>
    <main className="min-h-screen bg-black text-white pt-24 pb-16 px-6 md:px-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 md:mb-12 text-center">
          <h1 className="text-2xl md:text-3xl font-bold">실험 페이지</h1>
          <p className="mt-2 text-sm text-white/50">
            메인에 아직 올리지 않은 작업입니다.{' '}
            <Link href="/projects" className="text-white/70 underline-offset-4 hover:underline">
              완료 목록은 /projects
            </Link>
          </p>
        </header>

        {experiments.length === 0 ? (
          <p className="text-center text-white/40">등록된 실험이 없습니다.</p>
        ) : (
          <ExperimentList experiments={experiments} />
        )}
      </div>
    </main>
    </PasscodeGate>
  );
}