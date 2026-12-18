import { describe, expect, it } from 'vitest';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';
import nextConfig, { createNextConfig } from '../../../next.config';
import {
  getIndexingHeaderRules,
  NOINDEX_DIRECTIVE,
  shouldPreventIndexing
} from '@/shared/seo/indexing-policy';

describe('shouldPreventIndexing', () => {
  it.each(['deploy-preview', 'branch-deploy'])(
    'prevents indexing in the %s Netlify context',
    (context) => {
      expect(shouldPreventIndexing(context)).toBe(true);
    }
  );

  it.each(['production', 'dev', undefined, '', '   '])(
    'keeps the %s context indexable',
    (context) => {
      expect(shouldPreventIndexing(context)).toBe(false);
    }
  );

  it('fails closed for an unknown context', () => {
    expect(shouldPreventIndexing('future-preview-context')).toBe(true);
  });

  it('prevents indexing in the Vercel preview environment', () => {
    expect(shouldPreventIndexing(undefined, 'preview')).toBe(true);
    expect(shouldPreventIndexing(undefined, 'production')).toBe(false);
    expect(shouldPreventIndexing(undefined, 'development')).toBe(false);
    expect(
      shouldPreventIndexing(undefined, 'future-preview-environment')
    ).toBe(true);
  });
});

describe('getIndexingHeaderRules', () => {
  it('returns the noindex header for preview document responses', () => {
    expect(getIndexingHeaderRules('deploy-preview')).toEqual([
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: NOINDEX_DIRECTIVE
          }
        ]
      }
    ]);
  });

  it('returns no indexing override for production', () => {
    expect(getIndexingHeaderRules('production')).toEqual([]);
  });
});

describe('next.config crawler and redirect wiring', () => {
  it('does not disclose the application framework in response headers', () => {
    expect(createNextConfig('production')).toMatchObject({
      poweredByHeader: false
    });
  });

  it('applies baseline security headers to production responses', async () => {
    await expect(createNextConfig('production').headers?.()).resolves.toContainEqual({
      source: '/:path*',
      headers: [
        {
          key: 'Content-Security-Policy',
          value:
            "base-uri 'self'; connect-src 'self'; default-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; frame-src 'none'; img-src 'self' data:; media-src 'none'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; worker-src 'none'"
        },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), geolocation=(), microphone=()'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000'
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY'
        }
      ]
    });
  });

  it('allows Next.js development scripts to evaluate code only in the development phase', async () => {
    const policyFor = async (phase: string) => {
      const rules = await nextConfig(phase).headers?.();
      return rules?.[0].headers.find(header => header.key === 'Content-Security-Policy')?.value;
    };

    expect(await policyFor(PHASE_DEVELOPMENT_SERVER)).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    expect(await policyFor(PHASE_PRODUCTION_BUILD)).not.toContain("'unsafe-eval'");
  });

  it('instructs returning browsers to keep using HTTPS', async () => {
    const rules = await createNextConfig('production').headers?.();

    expect(rules?.[0].headers).toContainEqual({
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000'
    });
  });

  it('wires preview indexing headers into Next.js configuration', async () => {
    const rules = await createNextConfig('branch-deploy').headers?.();

    expect(rules).toHaveLength(1);
    expect(rules?.[0].headers).toContainEqual(
      getIndexingHeaderRules('branch-deploy')[0].headers[0]
    );
  });

  it('wires Vercel preview indexing headers into Next.js configuration', async () => {
    const rules = await createNextConfig(undefined, 'preview').headers?.();

    expect(rules?.[0].headers).toContainEqual(
      getIndexingHeaderRules(undefined, 'preview')[0].headers[0]
    );
  });

  it('preserves the existing resume redirect unchanged', async () => {
    await expect(createNextConfig('production').redirects?.()).resolves.toEqual([
      {
        source: '/project/John_Lester_Escarlan_Resume.pdf',
        destination: '/John_Lester_Escarlan_Resume.pdf',
        permanent: true
      }
    ]);
  });
});
