import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { projects } from '@/features/projects';
import { projectStories } from '@/features/projects/stories';
import { ProjectHero } from '@/features/projects/components/ProjectHero';
import ProjectPage, { generateMetadata } from './page';

beforeEach(() => {
  vi.stubGlobal('React', React);
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      disconnect: vi.fn(),
      unobserve: vi.fn()
    }))
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ProjectPage', () => {
  it.each(projects)('shows a concise project story for $slug', async project => {
    render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByText(project.caseStudy.summary)).toBeVisible();
    if (project.listing.homepageRank !== undefined) {
      expect(project.caseStudy.summary).toBe(projectStories[project.slug].preview);
    }
    expect(screen.getByText(project.caseStudy.roleScope.role)).toBeVisible();
    for (const item of project.caseStudy.roleScope.ownership) expect(screen.getByText(item)).toBeVisible();
    const problem = screen.getByRole('region', { name: 'The problem' });
    expect(problem).toHaveTextContent(project.caseStudy.problem.challenge);
    expect(problem).toHaveTextContent(project.caseStudy.problem.stakes);
    expect(screen.queryByRole('heading', { name: 'The choices behind the work' })).not.toBeInTheDocument();
    const outcome = screen.getByRole('region', { name: 'Outcome' });
    expect(within(outcome).getByText(project.caseStudy.outcomeSummary)).toBeVisible();
    expect(outcome.querySelectorAll('p')).toHaveLength(1);
    expect(screen.queryByRole('heading', { name: 'What comes next' })).not.toBeInTheDocument();
    const leadImpact = project.caseStudy.impact.find(item => item.showInLead);
    if (leadImpact) expect(screen.getByText(leadImpact.context)).toBeVisible();
    for (const visual of project.caseStudy.visuals) {
      const image = screen.getByRole('img', { name: visual.alt });
      expect(image).toBeVisible();
      const caption = image.closest('figure')?.querySelector('figcaption');
      if (visual.caption) expect(caption).toHaveTextContent(visual.caption);
      else expect(caption).toBeNull();
    }
    for (const technology of project.technologies) expect(screen.getByText(technology)).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Case study sections' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Engineering Decisions' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to projects/ })).toHaveAttribute('href', '/projects');
    for (const item of project.caseStudy.evidence) {
      if (item.description) expect(screen.queryByText(item.description)).not.toBeInTheDocument();
    }
    for (const url of [project.links.liveUrl, project.links.githubUrl, project.links.announcementUrl]) {
      if (!url) continue;
      const link = screen.getAllByRole('link').find(link => link.getAttribute('href') === url);
      expect(link).toBeDefined();
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link).not.toHaveAttribute('aria-describedby');
    }
  });

  it.each([
    ['rent-n-roll', 'Full-Stack Engineer', 'Solo project'],
    ['health', 'Project and Technical Lead', 'Five-person hackathon team'],
    ['regex2nfa', 'Frontend Engineer and Product Designer', 'Four-person class project'],
    ['job-pipeline', 'Workflow Automation Engineer', 'Solo project']
  ])('introduces the role and team before the %s screenshot', async (slug, role, team) => {
    render(await ProjectPage({ params: Promise.resolve({ slug }) }));

    const header = screen.getByRole('heading', { level: 1 }).closest('header')!;
    expect(within(header).getByText(role)).toBeVisible();
    expect(within(header).getByText(team)).toBeVisible();
    expect(header.compareDocumentPosition(screen.getAllByRole('img')[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('introduces CamNook’s founder role and public site before the product photo', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'camnook' }) }));

    const header = screen.getByRole('heading', { name: 'CamNook' }).closest('header')!;
    const opening = within(header);
    expect(opening.getByText('Founder')).toBeVisible();
    const site = opening.getByRole('link', { name: /Visit CamNook/ });
    expect(site).toHaveAttribute('href', 'https://camnook.shop');
    expect(site).not.toHaveAttribute('aria-describedby');
    const photo = screen.getByRole('img', { name: /Canon EOS R50 camera/ });
    expect(header.compareDocumentPosition(photo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const contribution = screen.getByRole('region', { name: 'Contribution' });
    expect(within(contribution).getByText(/sign rental agreements online/)).toBeVisible();
    expect(within(contribution).getByText(/private messaging with photo attachments/)).toBeVisible();
  });

  it('shows the HEALTH team’s semifinalist result before the screenshot', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'health' }) }));

    const opening = within(screen.getByRole('heading', { level: 1 }).closest('header')!);
    expect(opening.getByText(/Team CTRL\+H.*Health-track semifinalist/)).toBeVisible();
    const announcement = opening.getByRole('link', { name: /View semifinalist announcement/ });
    expect(announcement).toHaveAttribute('href', 'https://www.facebook.com/photo/?fbid=122119673397051230&set=pcb.122119673733051230');
    expect(announcement).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('includes the duplicate and overlap checks in the Job Pipeline contribution', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'job-pipeline' }) }));

    const contribution = screen.getByRole('region', { name: 'Contribution' });
    expect(within(contribution).getByText(/duplicate listings, expired claims, and overlapping reviews/)).toBeVisible();
  });

  it('introduces the PACU contract and backend refactor before the hero image', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'pacu' }) }));

    const header = screen.getByRole('heading', { name: 'PACU', level: 1 }).closest('header')!;
    const hero = screen.getByRole('img', { name: /Orange PACU wordmark/ });

    expect(within(header).getByText('Software Engineer (Contract)')).toBeVisible();
    expect(within(header).getByText('February–August 2026')).toBeVisible();
    expect(within(header).getByText(/Refactored the backend to reduce duplication/)).toBeVisible();
    expect(within(screen.getByRole('region', { name: 'The problem' })).getByText(/course progress could go past 100%/i)).toBeVisible();
    expect(header.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows the scope of the PACU fixes and the certificate test result', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'pacu' }) }));

    expect(screen.getByText(/Repeated backend checks now share one rule/)).toBeVisible();
    expect(screen.getByText(/Prevented duplicate certificate records.*51 tests, including access checks/)).toBeVisible();
  });

  it.each([
    ['rent-n-roll', 'health'],
    ['health', 'camnook'],
    ['camnook', 'regex2nfa'],
    ['regex2nfa', 'job-pipeline'],
    ['job-pipeline', 'pacu'],
    ['pacu', 'rent-n-roll']
  ])('links %s to the source-ordered next project %s', async (slug, nextSlug) => {
    const nextProject = projects.find(project => project.slug === nextSlug);
    if (!nextProject) throw new Error(`${nextSlug} fixture is missing`);
    const page = await ProjectPage({
      params: Promise.resolve({ slug })
    });

    render(page);

    const card = screen.getByText('Next project').closest('a');
    expect(card).not.toBeNull();
    expect(card).toHaveAttribute('href', `/projects/${nextSlug}`);
    expect(card).not.toHaveAttribute('target');
    expect(within(card!).getByText(nextProject.title)).toBeVisible();
    expect(card).toHaveAccessibleName(`Next project ${nextProject.title}`);
  });
});

describe('ProjectHero', () => {
  it('uses the project logo when no screenshot is available', () => {
    render(
      <ProjectHero
        fallbackSrc="/project/example.svg"
        title="Example project"
      />
    );

    expect(
      screen.getByRole('img', { name: 'Example project logo' })
    ).toBeVisible();
  });

  it('renders an accessible placeholder when no screenshot or logo is available', () => {
    render(<ProjectHero fallbackSrc="" title="Example project" />);

    expect(
      screen.getByRole('img', { name: 'Example project preview unavailable' })
    ).toBeVisible();
  });
});

describe('generateMetadata', () => {
  it.each(projects)(
    'uses the case-study summary for $slug descriptions',
    async project => {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: project.slug })
      });

      expect(metadata.description).toBe(project.caseStudy.summary);
      expect(metadata.openGraph).toMatchObject({
        description: project.caseStudy.summary
      });
      expect(metadata.twitter).toMatchObject({
        description: project.caseStudy.summary
      });
    }
  );

  it.each(projects)(
    'uses the raster hero visual for $slug social metadata',
    async project => {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: project.slug })
      });
      const hero = project.caseStudy.visuals.find(
        visual => visual.kind === 'hero'
      );
      if (!hero) throw new Error(`${project.title} hero fixture is missing`);

      expect(metadata.openGraph).toMatchObject({
        images: [{ url: hero.src, alt: hero.alt }]
      });
      expect(metadata.twitter).toMatchObject({
        images: [{ url: hero.src, alt: hero.alt }]
      });
    }
  );
});
