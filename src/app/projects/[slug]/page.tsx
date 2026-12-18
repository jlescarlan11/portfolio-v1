import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getNextProject,
  getProjectBySlug,
  getProjectSlugs
} from '@/features/projects';
import { isRenderableExternalUrl } from '@/shared/lib/project';
import { NewTabNotice } from '@/shared/components/NewTabNotice';
import { ProjectHero } from '@/features/projects/components/ProjectHero';
import type { ProjectHeroVisual } from '@/features/projects/types';
import { FadeIn } from '@/shared/components/FadeIn';
import { Typography } from '@/shared/components/Typography';
import { siteConfig } from '@/shared/site/config';
import { SURFACE } from '@/shared/styles/shared';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return getProjectSlugs().map(slug => ({ slug }));
}

export async function generateMetadata({
  params
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const heroVisual = project.caseStudy.visuals.find(
    (visual): visual is ProjectHeroVisual => visual.kind === 'hero'
  );
  const socialImage = heroVisual
    ? { url: heroVisual.src, alt: heroVisual.alt }
    : {
        url: siteConfig.seo.socialImage.path,
        alt: siteConfig.seo.socialImage.alt
      };

  return {
    title: project.title,
    description: project.caseStudy.summary,
    openGraph: {
      title: project.title,
      description: project.caseStudy.summary,
      url: `${siteConfig.seo.siteUrl}/projects/${project.slug}`,
      siteName: siteConfig.seo.siteName,
      images: [socialImage]
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.caseStudy.summary,
      images: [socialImage]
    }
  };
}

export default async function ProjectPage({
  params
}: ProjectPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const heroVisual = project.caseStudy.visuals.find(
    (visual): visual is ProjectHeroVisual => visual.kind === 'hero'
  );
  const nextProject = getNextProject(project.slug);
  const { evidence, impact, roleScope } = project.caseStudy;
  const leadImpact = impact.find(item => item.showInLead);
  const projectLinks = [
    { kind: 'live-product', url: project.links.liveUrl, defaultLabel: 'Visit website' },
    { kind: 'public-repository', url: project.links.githubUrl, defaultLabel: 'View code' },
    { kind: 'organizer-announcement', url: project.links.announcementUrl, defaultLabel: 'View announcement' }
  ].flatMap(({ kind, url, defaultLabel }) => {
    if (!isRenderableExternalUrl(url)) return [];
    const item = evidence.find(item => item.kind === kind);
    return [{ kind, url, label: item?.linkLabel ?? defaultLabel }];
  });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="px-5 pb-24 pt-28 sm:px-8 md:px-12 md:pb-32 md:pt-32"
    >
      <article className="mx-auto max-w-4xl">
        <FadeIn as="header" className="mb-10 md:mb-12">
          <div className="mb-12 flex items-center justify-between">
            <Link
              href="/projects"
              prefetch={false}
              className="group flex items-center gap-2 text-base font-medium uppercase tracking-[0.15em] text-foreground transition-colors hover:text-muted-foreground"
            >
              <span
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-1"
              >
                ←
              </span>
              Back to projects
            </Link>
          </div>

          <div className="max-w-[720px]">
            <Typography
              variant="display"
              as="h1"
              className="case-study-title mb-5 font-medium"
            >
              {project.title}
            </Typography>

            <Typography variant="body-sm" className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-muted-foreground">
              <span className="font-medium text-foreground">{roleScope.role}</span>
              {roleScope.team && <span>{roleScope.team}</span>}
              {roleScope.duration && <span>{roleScope.duration}</span>}
            </Typography>

            <Typography
              variant="body-lg"
              as="p"
              className="max-w-2xl leading-relaxed text-muted-foreground"
            >
              {project.caseStudy.summary}
            </Typography>
            {leadImpact && (
              <Typography variant="body-sm" className="mt-4 font-medium text-foreground">
                {leadImpact.context}
              </Typography>
            )}
            {projectLinks.length > 0 && (
              <ul aria-label="Project links" className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                {projectLinks.map(link => (
                  <li key={link.kind}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link"
                    >
                      {link.label} <span aria-hidden="true">↗</span><NewTabNotice />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FadeIn>

        <FadeIn delay={80} className="mb-14">
          <ProjectHero
            visual={heroVisual}
            fallbackSrc={project.logo}
            title={project.title}
          />
        </FadeIn>

        <section aria-labelledby="problem-heading" className="mb-14 space-y-5">
          <h2 id="problem-heading" className="h2">The problem</h2>
          <p className="text-muted-foreground">
            {project.caseStudy.problem.challenge} {project.caseStudy.problem.stakes}
          </p>
        </section>

        <section aria-labelledby="contribution-heading" className="mb-14 space-y-5">
          <h2 id="contribution-heading" className="h2">My contribution</h2>
          <div className="space-y-4 text-muted-foreground">
            {roleScope.ownership.map(item => <p key={item}>{item}</p>)}
          </div>
        </section>

        {project.caseStudy.visuals.filter(visual => visual.kind === 'supporting').map(visual => (
          <div key={visual.src} className="mb-14">
            <ProjectHero visual={{ ...visual, kind: 'hero' }} fallbackSrc="" title={project.title} />
          </div>
        ))}

        <section aria-labelledby="outcome-heading" className="mb-14 space-y-5">
          <h2 id="outcome-heading" className="h2">Outcome</h2>
          <p className="project-outcome max-w-prose text-muted-foreground">
            {project.caseStudy.outcomeSummary}
          </p>
        </section>

        <section aria-labelledby="stack-heading" className="mb-16 space-y-5">
          <h2 id="stack-heading" className="h2">Stack</h2>
          <ul className="flex flex-wrap gap-2" aria-label="Technology stack">
            {project.technologies.map(technology => <li className="stack-chip" key={technology}>{technology}</li>)}
          </ul>
        </section>

        {nextProject ? (
          <FadeIn
            as="footer"
            className={`border-t ${SURFACE.hairline} pt-5`}
          >
            <Link href={`/projects/${nextProject.slug}`} className="portfolio-link flex-wrap justify-start">
              <span className="text-muted-foreground">Next project</span>
              <span className="font-medium">{nextProject.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </FadeIn>
        ) : null}
      </article>
    </main>
  );
}
