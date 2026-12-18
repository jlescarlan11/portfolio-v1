import Image from 'next/image';
import type { ProjectHeroVisual } from '@/features/projects/types';
import { Typography } from '@/shared/components/Typography';
import { SURFACE } from '@/shared/styles/shared';

interface ProjectHeroProps {
  visual?: ProjectHeroVisual;
  fallbackSrc: string;
  title: string;
}

export function ProjectHero({ visual, fallbackSrc, title }: ProjectHeroProps) {
  if (visual) {
    return (
      <figure>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-surface-muted">
          <Image
            src={visual.src}
            alt={visual.alt}
            fill
            sizes="(max-width: 768px) calc(100vw - 2.5rem), 1152px"
            className="object-cover transition-transform duration-700 hover:scale-[1.02]"
            priority
          />
        </div>
        {visual.caption && (
          <Typography
            variant="body-sm"
            as="figcaption"
            className="pt-4 leading-relaxed text-muted-foreground"
          >
            {visual.caption}
          </Typography>
        )}
      </figure>
    );
  }

  if (fallbackSrc) {
    return (
      <div
        className={`relative flex aspect-video w-full items-center justify-center overflow-hidden border ${SURFACE.hairline} bg-surface-tint`}
      >
        <div
          className="surface-grid-mask absolute inset-0 opacity-50"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-center justify-center px-12 py-16">
          <Image
            src={fallbackSrc}
            alt={`${title} logo`}
            width={280}
            height={140}
            className="max-h-28 w-auto object-contain opacity-80"
            priority
          />
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${title} preview unavailable`}
      className={`relative flex aspect-video w-full items-center justify-center overflow-hidden border ${SURFACE.hairline} bg-surface-tint`}
    >
      <div
        className="surface-grid-mask absolute inset-0 opacity-50"
        aria-hidden="true"
      />
      <span
        aria-hidden="true"
        className="relative z-10 select-none font-medium leading-none tracking-tighter text-foreground/[0.06]"
      >
        {title}
      </span>
    </div>
  );
}
