import React from 'react';
import Link from 'next/link';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import { contactContent } from '@/features/contact/content';
import type { HeroContent } from '@/features/home/content';
import ProfileImage from './ProfileImage';

export default function HeroSection({
  role,
  tagline,
  recognition,
  secondaryCta,
  primaryCta,
  profileImage,
  socialLinks
}: HeroContent): React.JSX.Element {
  return (
    <section id="about" aria-labelledby="hero-heading" className="portfolio-hero portfolio-container">
      <span id="home" className="scroll-mt-28" />
      <div className="hero-copy">
        <h1 id="hero-heading" className="h1">Hi, I’m John.</h1>
        <p className="mt-2 font-medium">{role}</p>
        <p className="mt-5 max-w-lg text-muted-foreground leading-7">{tagline}</p>
        <p className="mt-3 max-w-lg leading-7">
          <Link href={recognition.href} className="underline underline-offset-4">
            {recognition.label}
          </Link>
        </p>
        <p className="mt-4 text-muted-foreground">Cebu City, Philippines</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
          <a href={primaryCta.href} className="portfolio-button">
            <FiArrowDown aria-hidden="true" />
            {primaryCta.label}
          </a>
          <a href={secondaryCta.href} className="portfolio-link">{secondaryCta.label}</a>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          {socialLinks.filter(link => ['GitHub', 'LinkedIn'].includes(link.platform)).map(link => <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" className="portfolio-link">{link.platform}<FiArrowUpRight aria-hidden="true" /></a>)}
          <a href={contactContent.resumeHref} target="_blank" rel="noopener noreferrer" className="portfolio-link">Résumé<FiArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
      <ProfileImage src={profileImage.src} alt={profileImage.alt} className="hero-portrait" />
    </section>
  );
}
