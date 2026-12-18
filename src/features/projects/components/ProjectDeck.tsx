import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowRight } from 'react-icons/fi';
import { projectStories } from '../stories';
import type { ProjectRecord } from '../types';

type ProjectPreview = Pick<ProjectRecord, 'slug' | 'title' | 'description'> & {
  listing: Pick<ProjectRecord['listing'], 'thumbnail'>;
};

export default function ProjectDeck({ projects }: { projects: ProjectPreview[] }): React.JSX.Element | null {
  if (!projects.length) return null;

  return (
    <section id="work" className="portfolio-container portfolio-section project-showcase" aria-labelledby="projects-heading">
      <span id="projects" />
      <div className="section-heading">
        <h2 id="projects-heading" className="h2">Selected work</h2>
        <Link href="/projects" className="portfolio-link">All projects<FiArrowRight aria-hidden="true" /></Link>
      </div>
      <ul className="featured-projects" aria-label="Featured projects">
        {projects.map(project => {
          const story = projectStories[project.slug];
          const thumbnail = project.listing.thumbnail;

          return (
            <li key={project.slug}>
              <article className="featured-project" aria-labelledby={`featured-${project.slug}`}>
                <div className="featured-project-image">
                  <Image
                    src={thumbnail.src}
                    alt={thumbnail.alt}
                    fill
                    sizes="(min-width: 1088px) 326px, (min-width: 821px) calc((100vw - 7rem) / 3), calc(100vw - 3rem)"
                    className={thumbnail.fit === 'contain' ? 'object-contain p-5' : 'object-cover'}
                    style={{ objectPosition: thumbnail.objectPosition ?? 'center' }}
                  />
                </div>
                <h3 id={`featured-${project.slug}`} className="featured-project-title">{project.title}</h3>
                {story && <p className="featured-project-role">{story.kind}</p>}
                <p className="featured-project-summary">{story?.preview ?? project.description}</p>
                <Link href={`/projects/${project.slug}`} className="portfolio-link featured-project-link">
                  View {project.title}<FiArrowRight aria-hidden="true" />
                </Link>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
