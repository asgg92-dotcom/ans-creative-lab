import Link from 'next/link';
import { PasscodeGate } from '@/components/PasscodeGate';
import { ProjectCard } from '@/components/ProjectCard';
import { links } from '@/data/links';
import { slugFromProjectUrl } from '@/lib/projectThumbnail';

export const metadata = {
  title: 'Projects - LinkHub',
  description: '완료된 프로젝트 목록',
};

export default function ProjectsIndexPage() {
  return (
    <PasscodeGate>
    <main className="min-h-screen bg-black text-white pt-24 pb-16 px-6 md:px-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 md:mb-12 text-center">
          <h1 className="text-2xl md:text-3xl font-bold">Projects</h1>
          <p className="mt-2 text-sm text-white/50">
            메인에 노출되는 완료 작품입니다.{' '}
            <Link href="/ex" className="text-white/70 underline-offset-4 hover:underline">
              실험 중인 작업은 /ex
            </Link>
          </p>
        </header>

        {links.length === 0 ? (
          <p className="text-center text-white/40">등록된 프로젝트가 없습니다.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 list-none p-0 m-0">
            {links.map((item) => {
              const slug = slugFromProjectUrl(item.url);
              return (
                <li key={item.id}>
                  <ProjectCard
                    href={item.url}
                    slug={slug}
                    title={item.title}
                    description={item.description}
                    thumbnail={item.thumbnail}
                    tags={item.tags}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
    </PasscodeGate>
  );
}