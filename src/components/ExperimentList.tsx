'use client';

import { useEffect, useState } from 'react';
import { ProjectCard } from '@/components/ProjectCard';
import type { ExperimentItem } from '@/data/experiments';

const STORAGE_KEY = 'linkhub-experiment-checks';

export function ExperimentList({ experiments }: { experiments: ExperimentItem[] }) {
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setChecked(parsed.filter((slug) => typeof slug === 'string'));
          return;
        }
      } catch {
        // 저장된 값이 깨졌으면 서버 목록을 사용한다.
      }
    }
    fetch('/api/experiment-checks')
      .then((res) => res.json())
      .then((slugs: string[]) => {
        if (Array.isArray(slugs)) setChecked(slugs);
      })
      .catch(() => {});
  }, []);

  const toggle = (slug: string) => {
    setChecked((prev) => {
      const next = prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      fetch('/api/experiment-checks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      }).catch(() => {});
      return next;
    });
  };

  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {experiments.map((exp) => (
        <li key={exp.slug}>
          <ProjectCard
            href={`/projects/${exp.slug}`}
            slug={exp.slug}
            title={exp.title ?? exp.slug.replace(/-/g, ' ')}
            description={exp.description}
            thumbnail={exp.thumbnail}
            badge="WIP"
            checked={checked.includes(exp.slug)}
            onToggleCheck={() => toggle(exp.slug)}
          />
        </li>
      ))}
    </ul>
  );
}
