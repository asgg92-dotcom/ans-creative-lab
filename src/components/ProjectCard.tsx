'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { resolveThumbnailPath, thumbnailPlaceholderHue } from '@/lib/projectThumbnail';

export interface ProjectCardProps {
  href: string;
  slug: string;
  title: string;
  description?: string;
  thumbnail?: string;
  tags?: string[];
  badge?: string;
  checked?: boolean;
  onToggleCheck?: () => void;
}

export function ProjectCard({
  href,
  slug,
  title,
  description,
  thumbnail,
  tags,
  badge,
  checked = false,
  onToggleCheck,
}: ProjectCardProps) {
  const src = resolveThumbnailPath(slug, thumbnail);
  const [imgFailed, setImgFailed] = useState(false);
  const hue = thumbnailPlaceholderHue(slug);

  const showPlaceholder = !src || imgFailed;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl border border-white/10 overflow-hidden bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06] transition-colors"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {!showPlaceholder && src ? (
          <Image
            src={src}
            alt=""
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, hsl(${hue} 45% 18%) 0%, hsl(${(hue + 40) % 360} 55% 12%) 50%, #0a0a0a 100%)`,
            }}
          >
            <span className="text-4xl md:text-5xl font-black text-white/20 tracking-tighter select-none">
              {title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
        {badge && (
          <span className="absolute top-3 left-3 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-orange-500/90 text-black">
            {badge}
          </span>
        )}
        {onToggleCheck && (
          <button
            type="button"
            aria-label={checked ? '선택 해제' : '선택'}
            aria-pressed={checked}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleCheck();
            }}
            className={`absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded border-2 ${
              checked ? 'border-orange-500 bg-orange-500 text-black' : 'border-white/80 bg-black/50 text-transparent'
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
              <path d="M3 8.2 6.2 11.5 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
            </svg>
          </button>
        )}
      </div>
      <div className="p-4 md:p-5">
        <h2 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm text-white/55 line-clamp-2 leading-relaxed">{description}</p>
        )}
        {tags && tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="text-[11px] px-2 py-0.5 rounded-full border border-white/10 text-white/45"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}