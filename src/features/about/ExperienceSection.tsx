import React from 'react';

import Link from 'next/link';
import Image from 'next/image';
import { FaAmazon } from 'react-icons/fa';
import { SiGoogle } from 'react-icons/si';
import { FiArrowRight, FiFileText } from 'react-icons/fi';
import { NewTabNotice } from '@/shared/components/NewTabNotice';
import { formatMonthYear, isRenderableExternalUrl, isRenderableInternalPath } from '@/shared/lib/project';
import type { AboutContent } from './content';

function IssuerLogo({ issuer }: { issuer?: string }): React.JSX.Element {
  return (
    <span className="certificate-issuer-logo" aria-hidden="true">
      {issuer?.startsWith('Matsuo') ? (
        <Image src="/issuers/matsuo-iwasawa.jpg" alt="" width={48} height={48} />
      ) : issuer === 'Amazon' ? (
        <FaAmazon size={28} />
      ) : issuer === 'Google' ? (
        <SiGoogle size={28} />
      ) : (
        <FiFileText size={28} />
      )}
    </span>
  );
}

interface HistoryRowProps {
  title: string;
  organization: string;
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean;
  expectedGraduationDate?: string;
  details: string[];
}

function HistoryRow({
  title,
  organization,
  startDate,
  endDate,
  isCurrent,
  expectedGraduationDate,
  details
}: HistoryRowProps): React.JSX.Element {
  return (
    <article className="experience-row">
      <div className="text-muted-foreground">
        <p>
          <time dateTime={startDate}>{formatMonthYear(startDate)}</time>
          {isCurrent ? ' – Present' : endDate && (
            <> – <time dateTime={endDate}>{formatMonthYear(endDate)}</time></>
          )}
        </p>
        {expectedGraduationDate && (
          <p className="mt-1">
            Expected graduation <time dateTime={expectedGraduationDate}>{formatMonthYear(expectedGraduationDate)}</time>
          </p>
        )}
      </div>
      <h3 className="h3">{title}</h3>
      <p className="text-muted-foreground experience-company">{organization}</p>
      {details.length > 0 && (
        <ul className="experience-details list-disc space-y-3 pl-5 text-muted-foreground">
          {details.map(text => <li key={text}>{text}</li>)}
        </ul>
      )}
    </article>
  );
}

export function ExperienceHistory({ content }: { content: AboutContent }): React.JSX.Element {
  const education = [...content.education].sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <div className="space-y-12">
      <section aria-labelledby="work-history-heading">
        <h2 id="work-history-heading" className="h2 mb-5">Work experience</h2>
        {content.experience.map(({ id, title, company, startDate, endDate, isCurrent, responsibilities }) => (
          <HistoryRow
            key={id}
            title={title}
            organization={id === 'exp-freelance-software-engineer' ? `Client work through ${company}` : company}
            startDate={startDate}
            endDate={endDate}
            isCurrent={isCurrent}
            details={responsibilities}
          />
        ))}
      </section>
      <section aria-labelledby="education-history-heading">
        <h2 id="education-history-heading" className="h2 mb-5">{content.educationHeading}</h2>
        {education.map(({ id, degree, school, startDate, endDate, isCurrent, expectedGraduationDate, achievements }) => (
          <HistoryRow
            key={id}
            title={degree}
            organization={school}
            startDate={startDate}
            endDate={endDate}
            isCurrent={isCurrent}
            expectedGraduationDate={expectedGraduationDate}
            details={achievements ?? []}
          />
        ))}
      </section>
    </div>
  );
}

export function FullStack({ content }: { content: AboutContent }): React.JSX.Element {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {content.techCategories.map(({ category, items }, index) => (
        <section
          key={category}
          aria-labelledby={`stack-category-${index}`}
          className="first:sm:col-span-2"
        >
          <h2 id={`stack-category-${index}`} className="h2 mb-4">{category}</h2>
          <ul className="flex flex-wrap gap-2">
            {items.map(item => <li className="stack-chip" key={item.label}>{item.label}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function CertificateCards({ content }: { content: AboutContent }): React.JSX.Element {
  return (
    <div className="certificate-grid">
      {content.certifications.map(({ name, issuer, description, issuedOn, year, url }) => {
        const isCertificatePdf = isRenderableInternalPath(url);
        const displayYear = issuedOn?.slice(0, 4) ?? year;

        return (
          <article className="certificate-card" key={name}>
            <IssuerLogo issuer={issuer} />
            <h2 className="h3">{name}</h2>
            <p className="text-muted-foreground">{issuer}</p>
            {description && <p className="text-muted-foreground">{description}</p>}
            {displayYear && (
              <time dateTime={issuedOn ?? displayYear} className="text-muted-foreground">{displayYear}</time>
            )}
            {(isCertificatePdf || isRenderableExternalUrl(url)) && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="portfolio-link certificate-action">
                {isCertificatePdf ? 'View certificate (PDF)' : 'Verify on Coursera'}
                <span className="sr-only"> for {name}</span>
                <NewTabNotice />
                <FiArrowRight aria-hidden="true" />
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default function ExperienceSection({ content }: { content: AboutContent }): React.JSX.Element {
  return <section id="experience" className="portfolio-container portfolio-section" aria-labelledby="experience-heading">
    <div className="section-heading"><h2 id="experience-heading" className="h2">Experience</h2><Link className="portfolio-link" href="/experience">View full experience<FiArrowRight aria-hidden="true" /></Link></div>
    <div>{content.experience.map(item => <article key={item.id} className="experience-row">
      <p className="text-muted-foreground"><time dateTime={item.startDate}>{formatMonthYear(item.startDate)}</time> – {item.isCurrent ? 'Present' : <time dateTime={item.endDate!}>{formatMonthYear(item.endDate!)}</time>}</p>
      <h3 className="font-medium">{item.title}</h3>
      <p className="text-muted-foreground experience-company">{item.company.split(' — ')[0]}</p>
      <p className="experience-details text-muted-foreground">{item.summary}</p>
    </article>)}</div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <Link className="portfolio-link" href="/stack">Tools I use<FiArrowRight aria-hidden="true" /></Link>
      <span id="certifications"><Link className="portfolio-link" href="/certifications">Certifications<FiArrowRight aria-hidden="true" /></Link></span>
    </div>
  </section>;
}
