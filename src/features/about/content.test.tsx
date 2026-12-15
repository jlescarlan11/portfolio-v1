import { describe, expect, it } from 'vitest';
import { aboutContent } from './content';

const expectedExperienceOrder = [
  'exp-pharmacy-acute-care-software-engineer',
  'exp-freelance-software-engineer',
  'exp-wg-monitoring-engineer'
];

function getExperienceCopy(): string {
  return aboutContent.experience
    .flatMap(item => [
      item.title,
      item.company,
      ...item.responsibilities
    ])
    .join(' ');
}

describe('about experience content', () => {
  it('lists the résumé roles in résumé order', () => {
    expect(aboutContent.experience.map(item => item.id)).toEqual(
      expectedExperienceOrder
    );

    const currentRoleIds = aboutContent.experience
      .filter(item => item.isCurrent)
      .map(item => item.id);

    expect(currentRoleIds).toEqual(['exp-freelance-software-engineer']);
    expect(aboutContent.experience.find(item => item.id === 'exp-wg-monitoring-engineer')).toMatchObject({
      startDate: '2025-06',
      endDate: '2026-11'
    });

    for (const role of aboutContent.experience.filter(item => item.isCurrent)) {
      expect(role.endDate).toBeNull();
    }

    const pharmacyRole = aboutContent.experience.find(
      item => item.id === 'exp-pharmacy-acute-care-software-engineer'
    );

    expect(pharmacyRole).toMatchObject({
      startDate: '2026-02',
      endDate: '2026-08'
    });
    expect(pharmacyRole?.isCurrent).not.toBe(true);
  });

  it('includes the supported responsibilities and measurable outcomes', () => {
    const copy = getExperienceCopy();

    for (const claim of [
      'five code paths use the same completion check',
      'the correct enrollment and fixed course-group mapping',
      '12+ production issues that blocked client work',
      '15+ manual steps',
      '25+ incidents across eight production services',
      'eight recovery runbooks',
      'cut average triage time by 30%',
      '51 tests'
    ]) {
      expect(copy).toContain(claim);
    }
  });

  it('does not reintroduce unsupported experience claims', () => {
    const copy = getExperienceCopy();

    for (const unsupportedClaim of [
      'thousands of daily users',
      '10+ REST API endpoints',
      "one of the Philippines' largest software firms",
      'scoping requirements directly with non-technical stakeholders',
      'traced incidents from raw logs to root cause'
    ]) {
      expect(copy.toLowerCase()).not.toContain(
        unsupportedClaim.toLowerCase()
      );
    }
  });
});
