import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { projects } from '../data';
import ProjectDeck from './ProjectDeck';

afterEach(cleanup);
describe('Featured project previews', () => {
  it('renders a single direct link and thumbnail for each project in the given order', () => {
    const featured = ['pacu', 'camnook', 'health'].map(slug => projects.find(project => project.slug === slug)!);
    render(<ProjectDeck projects={featured} />);
    expect(screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent))
      .toEqual(featured.map(project => project.title));
    for (const project of featured) {
      const card = within(screen.getByRole('article', { name: project.title }));
      expect(card.getByRole('link', { name: `View ${project.title}` })).toHaveAttribute('href', `/projects/${project.slug}`);
      expect(card.getAllByRole('link')).toHaveLength(1);
      expect(card.getByRole('img', { name: project.listing.thumbnail.alt })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects');
  });
});
