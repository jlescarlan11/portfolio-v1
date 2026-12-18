import { describe, expect, it } from 'vitest';
import { getDirectPortfolioAnswer } from './direct-answers';

describe('education and overview answers', () => {
  it.each([
    'What is John studying now, and where?',
    "What's John's education?",
    'Where does John study?',
    'What did John study, and where?',
    'What are you studying?'
  ])('answers %s with the degree, school, and dates from the résumé', question => {
    const answer = getDirectPortfolioAnswer(question);
    expect(answer).toBe('Education includes studies toward a BS in Mathematics at the University of the Philippines Cebu from September 2022 to June 2026.');
    expect(answer).not.toMatch(/graduated|completed|\n|reach him|gmail/i);
  });

  it.each(['Tell me about John.', 'Who is John?', 'Give me an overview of John.'])('formats %s consistently and compactly', question => {
    const answer = getDirectPortfolioAnswer(question);
    expect(answer).toBeDefined();
    const [introduction] = answer!.split('\n\n');
    expect(introduction.match(/[.!?](?=\s|$)/g)).toHaveLength(2);
    expect(answer!.match(/^- /gm)).toHaveLength(3);
    expect(answer!.trim().split(/\s+/).length).toBeLessThanOrEqual(80);
    expect(answer).toContain('mathematics');
    expect(answer).toContain('University of the Philippines Cebu');
    expect(answer).toContain('**Selected projects:** CamNook and HEALTH');
    expect(answer!.split('\n').at(-1)).toBe('Get in touch by email at jlescarlan11@gmail.com or on [LinkedIn](https://www.linkedin.com/in/john-lester-escarlan/)');
  });

  it.each([
    'Did John graduate in mathematics?',
    'What courses did John take in mathematics?',
    'Tell me about John and his PACU contribution.'
  ])('preserves detailed questions for the model: %s', question => {
    expect(getDirectPortfolioAnswer(question)).toBeUndefined();
  });
});
