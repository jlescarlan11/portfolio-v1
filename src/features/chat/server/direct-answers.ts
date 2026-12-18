import { aboutContent } from '@/features/about/content';
import { formatMonthYear } from '@/shared/lib/project';
import {
  CHAT_OVERVIEW_ANSWER,
  CHAT_WORK_ANSWER,
  getDirectContactAnswer
} from '../content';

const [education] = aboutContent.education;

// Only standalone questions receive fixed answers; detailed or mixed requests
// continue to the model with the full portfolio context.
const directAnswers: ReadonlyArray<readonly [RegExp, string]> = [
  [
    /^(?:tell me about (?:john|yourself)|who (?:is john|are you)|(?:give me an? )?(?:overview|introduction) of john)$/,
    CHAT_OVERVIEW_ANSWER
  ],
  [
    /^(?:where (?:has john|has he|have you) worked|what is john's work (?:history|experience))$/,
    CHAT_WORK_ANSWER
  ],
  [
    /^(?:which projects show mobile development experience|(?:does john|do you) have mobile (?:development )?experience|what is john's mobile development experience)$/,
    'HEALTH demonstrates mobile development with React Native and Expo, including offline care records stored on-device.'
  ],
  [
    /^(?:what is|what's|tell me about) camnook$/,
    'John founded CamNook, a camera rental service for the Canon EOS R50 in Metro Cebu. He built the platform for checking dates, requesting a hold, and uploading a downpayment receipt for approval.'
  ],
  [
    /^(?:has rent n roll launched(?:,? and how many customers does it have)?|how many (?:customers|users) does rent n roll have|is rent n roll (?:live|launched)|what is rent n roll's launch status)$/,
    'Rent N Roll is pre-launch; customer numbers and adoption have not been verified.'
  ]
];

export function getDirectPortfolioAnswer(message: string): string | undefined {
  const contactAnswer = getDirectContactAnswer(message);
  if (contactAnswer) return contactAnswer;

  const normalized = message.trim().toLowerCase().replace(/’/g, "'")
    .replace(/[?.!]+$/, '').replace(/\s+/g, ' ');
  if (education?.endDate && /^(?:what (?:is john studying(?: now)?|did john study)(?:,? and where)?|what (?:is|are) (?:he|you) studying|(?:what is|what's) (?:john's|his|your) education|where (?:does john|do you|did john) study)$/.test(normalized)) {
    return `John studied for a ${education.degree} at the ${education.school} from ${formatMonthYear(education.startDate, 'long')} to ${formatMonthYear(education.endDate, 'long')}.`;
  }
  return directAnswers.find(([pattern]) => pattern.test(normalized))?.[1];
}
