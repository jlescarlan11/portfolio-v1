import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from './HomePage';
import { siteConfig } from '@/shared/site/config';

vi.mock('@/features/about/components/ContributionGraph', () => ({ default: () => <p>GitHub graph</p> }));
beforeEach(() => vi.stubGlobal('React', React));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('Personal portfolio journey', () => {
  it('puts selected work before the bio and keeps section anchors available', () => {
    const { container } = render(<HomePage />);
    const main = screen.getByRole('main');
    expect(within(main).getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
      'Selected work', 'How I got here', 'Experience', 'Let’s connect.'
    ]);
    expect(siteConfig.navigation.header.map(item => item.name)).toEqual(['About', 'Work', 'Experience', 'Contact']);
    for (const item of siteConfig.navigation.header) {
      expect(container.querySelectorAll(`#${item.href.split('#')[1]}`)).toHaveLength(1);
    }
    expect(screen.queryByText('GitHub graph')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'GitHub Activity' })).not.toBeInTheDocument();
    expect(screen.getByText(/I studied mathematics at UP Cebu/)).toBeVisible();
    expect(screen.getByText(/BS in Mathematics/)).toHaveTextContent('BS in Mathematics, 2022–2026');
    for (const id of ['journey', 'projects', 'focus']) {
      expect(container.querySelectorAll(`#${id}`)).toHaveLength(1);
    }
    expect(screen.getByText(/I’m open to engineering roles and freelance projects/)).toBeVisible();
  });

  it('shows all three featured project summaries and links on the homepage', () => {
    render(<HomePage />);
    const work = screen.getByRole('region', { name: 'Selected work' });
    expect(within(work).queryByRole('link', { name: /Health-track semifinalist/ })).not.toBeInTheDocument();
    for (const [title, slug, detail] of [
      ['CamNook', 'camnook', /renters can request a Canon EOS R50 rental/],
      ['HEALTH', 'health', /figure out where to get care/],
      ['PACU', 'pacu', /I refactored the backend to reduce duplication/]
    ] as const) {
      const card = within(work).getByRole('article', { name: title });
      expect(within(card).getByRole('link', { name: `View ${title}` })).toHaveAttribute('href', `/projects/${slug}`);
      expect(within(card).getByText(detail)).toBeVisible();
    }
  });
});
