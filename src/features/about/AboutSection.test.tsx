import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within
} from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import AboutSection from './AboutSection';
import { aboutContent } from './content';

beforeAll(() => {
  vi.stubGlobal('React', React);
});

afterEach(() => {
  cleanup();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('AboutSection progressive enhancement', () => {
  it('does not ship timeline content hidden behind JavaScript-only visibility', () => {
    const markup = renderToStaticMarkup(<AboutSection content={aboutContent} />);

    expect(markup).toContain(aboutContent.experience[0].title);
    expect(markup).not.toContain('opacity-0');
  });

  it('gives each visible subsection its label as an accessible name', () => {
    render(<AboutSection content={aboutContent} />);

    for (const name of [
      aboutContent.experienceHeading,
      aboutContent.skillsHeading,
      aboutContent.credentialsHeading,
      aboutContent.educationHeading
    ]) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
  });

  it('nests subsection and timeline headings without skipping a level', () => {
    render(<AboutSection content={aboutContent} />);

    for (const name of [
      aboutContent.experienceHeading,
      aboutContent.skillsHeading,
      aboutContent.credentialsHeading,
      aboutContent.educationHeading
    ]) {
      expect(
        screen.getByRole('heading', { level: 3, name })
      ).toBeInTheDocument();
    }
    expect(
      screen.getByRole('heading', {
        level: 4,
        name: aboutContent.experience[0].title
      })
    ).toBeInTheDocument();
    for (const { category } of aboutContent.techCategories) {
      const heading = screen.getByRole('heading', {
        level: 4,
        name: category
      });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveClass('text-subtle-foreground');
      expect(heading).not.toHaveClass('text-foreground/25');
    }
  });

  it('renders every resume-backed experience entry and current status', () => {
    render(<AboutSection content={aboutContent} />);

    const experienceRegion = screen.getByRole('region', {
      name: aboutContent.experienceHeading
    });

    for (const experience of aboutContent.experience) {
      expect(
        within(experienceRegion).getByRole('heading', {
          level: 4,
          name: experience.title
        })
      ).toBeVisible();
      expect(document.getElementById(experience.id)).toBeInTheDocument();

      for (const responsibility of experience.responsibilities) {
        expect(
          within(experienceRegion).getByText(responsibility)
        ).toBeVisible();
      }
    }

    expect(within(experienceRegion).getAllByText('Present')).toHaveLength(1);
    expect(within(experienceRegion).getByText('Aug 2026')).toBeVisible();
    expect(within(experienceRegion).getByText('Nov 2026')).toBeVisible();
  });

  it('renders the focused client-relevant stack even without bespoke icons', () => {
    const markup = renderToStaticMarkup(<AboutSection content={aboutContent} />);

    for (const skill of [
      'TypeScript',
      'REST APIs',
      'PostgreSQL',
      'Vitest',
      'n8n',
      'PayMongo'
    ]) {
      expect(markup).toContain(`>${skill}<`);
    }
  });

  it('announces that certification links open in a new tab', () => {
    render(<AboutSection content={aboutContent} />);

    const hiddenCertificationCount =
      aboutContent.certifications.length -
      aboutContent.certificationsVisibleCount;
    if (hiddenCertificationCount > 0) {
      fireEvent.click(
        screen.getByRole('button', {
          name: `Show ${hiddenCertificationCount} more`
        })
      );
    }

    for (const certification of aboutContent.certifications) {
      expect(
        screen.getByRole('link', {
          name: `${certification.name} (opens in new tab)`
        })
      ).toMatchObject({
        target: '_blank',
        rel: 'noopener noreferrer'
      });
    }
  });
});
