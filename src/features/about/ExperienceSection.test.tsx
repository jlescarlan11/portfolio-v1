import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ExperienceSection from './ExperienceSection';
import HistoryPage from '@/app/experience/page';
import StackPage from '@/app/stack/page';
import CertificatesPage from '@/app/certifications/page';
import { aboutContent } from './content';
afterEach(cleanup);
describe('Experience disclosure', () => {
  it('links homepage previews to dedicated detail pages', () => {
    render(<ExperienceSection content={aboutContent} />);
    expect(screen.queryByText('BS in Mathematics')).not.toBeInTheDocument();
    expect(screen.queryByText('Completed')).not.toBeInTheDocument();
    expect(screen.getByText("Wind's Gate Philippines")).toBeVisible();
    expect(screen.getByText('Nov 2026')).toHaveAttribute('datetime', '2026-11');
    expect(screen.getByText('Upwork')).toBeVisible();
    expect(screen.getByRole('link', { name: 'View full experience' })).toHaveAttribute('href', '/experience');
    expect(screen.getByRole('link', { name: 'Tools I use' })).toHaveAttribute('href', '/stack');
    expect(screen.getByRole('link', { name: 'Certifications' })).toHaveAttribute('href', '/certifications');
  });
  it('renders the résumé work history and education on the experience page', () => {
    render(<HistoryPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Experience' })).toBeVisible();
    const work = within(screen.getByRole('region', { name: 'Work experience' }));
    const education = within(screen.getByRole('region', { name: 'Education' }));
    expect(work.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent)).toEqual([
      'Software Engineer (Contract)',
      'Freelance Software Engineer',
      'Software Monitoring Engineer'
    ]);
    expect(work.getByText(/through Upwork/)).toBeVisible();
    expect(education.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent)).toEqual(['BS in Mathematics']);
    expect(education.getByText('Sep 2022')).toHaveAttribute('datetime', '2022-09');
    expect(education.getByText('Jun 2026')).toHaveAttribute('datetime', '2026-06');
    for (const item of aboutContent.education) for (const achievement of item.achievements ?? []) expect(education.getByText(achievement)).toBeVisible();
    for (const item of aboutContent.experience) for (const responsibility of item.responsibilities) expect(work.getByText(responsibility)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/#experience');
  });
  it('leads with AI and automation and keeps the core stack visible', () => {
    render(<StackPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Stack' })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 2 })[0]).toHaveTextContent('AI and automation');
    const ai = within(screen.getByRole('region', { name: 'AI and automation' }));
    expect(ai.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'OpenAI Codex', 'OpenAI API', 'Gemini API', 'Groq API', 'n8n'
    ]);
    const core = within(screen.getByRole('region', { name: 'Core stack' }));
    expect(core.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'React', 'TypeScript', 'Node.js', 'PostgreSQL'
    ]);
    expect(screen.queryByRole('heading', { name: 'How I use these tools' })).not.toBeInTheDocument();
    for (const category of aboutContent.techCategories) for (const item of category.items) expect(screen.getAllByText(item.label).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/#experience');
  });
  it('distinguishes the certificate PDF from Coursera verification links', () => {
    render(<CertificatesPage />);
    expect(screen.getByRole('heading', { level: 2, name: 'GCI World' })).toBeVisible();
    expect(screen.getByText('Matsuo-Iwasawa Lab, University of Tokyo')).toBeVisible();
    expect(screen.getByText('2026')).toHaveAttribute('datetime', '2026-08-31');
    expect(screen.getByRole('link', { name: /View certificate \(PDF\).*GCI World/ }))
      .toHaveAttribute('href', '/certificates/gci-world-april-2026.pdf');
    expect(screen.getByRole('link', { name: /Verify on Coursera.*Amazon Junior Software Developer/ }))
      .toHaveAttribute('href', 'https://www.coursera.org/account/accomplishments/specialization/PLMC59Z3XNB9');
    expect(screen.getByRole('link', { name: /Verify on Coursera.*Agile Project Management/ }))
      .toHaveAttribute('href', 'https://www.coursera.org/account/accomplishments/verify/QYUV5C56WQCV');
    expect(screen.getAllByText('2025')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/#certifications');
  });
});
