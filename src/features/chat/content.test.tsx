import { describe, it, expect } from 'vitest';
import { buildSystemPrompt, CHAT_SYSTEM_PROMPT } from './content';
import { estimateTokenCount } from './server/token-budget';

describe('buildSystemPrompt', () => {
  it('exposes one cached prompt matching the canonical builder', () => {
    expect(CHAT_SYSTEM_PROMPT).toBe(buildSystemPrompt());
  });

  it("includes John's full name", () => {
    expect(buildSystemPrompt()).toContain('John Lester Escarlan');
  });

  it('includes contact email', () => {
    expect(buildSystemPrompt()).toContain('jlescarlan11@gmail.com');
  });

  it('includes at least one project title', () => {
    expect(buildSystemPrompt()).toContain('Rent N Roll');
  });

  it('grounds project-specific answers with each project technology list', () => {
    expect(buildSystemPrompt()).toContain(
      'HEALTH (Civic Health / Offline Mobile App; technologies: TypeScript, React Native, Expo'
    );
  });

  it('grounds project answers with the latest role, impact, and engineering evidence', () => {
    const prompt = buildSystemPrompt();

    expect(prompt).toContain('role: Project and Technical Lead');
    expect(prompt).toContain('I studied mathematics at UP Cebu');
    expect(prompt).toContain('51 passing tests');
    expect(prompt).toContain('University of the Philippines Cebu');
    expect(prompt).toContain('Time-limited holds — Protection against double-booking');
    expect(prompt).toContain('7 workflows — Steps can run independently');
    expect(prompt).toContain('Validated; disabled by default');
    expect(prompt).toContain(
      '**Selected projects:** CamNook and HEALTH'
    );
  });

  it('keeps the trusted profile compact enough for multi-turn chat history', () => {
    expect(estimateTokenCount(buildSystemPrompt())).toBeLessThanOrEqual(4_375);
  });

  it('includes at least one skill', () => {
    expect(buildSystemPrompt()).toContain('TypeScript');
  });

  it('includes the current resume-backed roles and dates', () => {
    const prompt = buildSystemPrompt();

    expect(prompt).toContain(
      'Software Engineer (Contract) at Pharmacy & Acute Care University — Remote (2026-02–2026-08)'
    );
    expect(prompt).toContain(
      "Software Monitoring Engineer at Wind's Gate Philippines — Cebu City (2025-06–2026-11)"
    );
    expect(prompt).toContain(
      'Freelance Software Engineer through Upwork — Remote (2025-01–Present)'
    );
  });

  it('does not treat a past education end date as degree completion', () => {
    const prompt = buildSystemPrompt();

    expect(prompt).toContain('BS in Mathematics, University of the Philippines Cebu (2022-09–2026-06)');
    expect(prompt).toContain('A past end date does not establish that a degree was awarded.');
  });

  it('places the strict output contract after the profile data', () => {
    const prompt = buildSystemPrompt();

    expect(prompt.indexOf('OUTPUT CONTRACT')).toBeGreaterThan(
      prompt.indexOf('PROFILE:')
    );
    expect(prompt).toContain(
      'For every specific question, write exactly one complete sentence'
    );
  });

  it('pins the unrelated-request refusal to the verified release copy', () => {
    expect(buildSystemPrompt()).toContain(
      `"Write me a recipe for pancakes." → I only have info on John's professional background — try asking about his skills, experience, or projects.`
    );
  });
});
