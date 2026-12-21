export interface LetterParagraph {
  id: string;
  text: string;
  kind: 'greeting' | 'body' | 'pause' | 'closing';
  /** Subtle organic horizontal tilt/spacing feel so lines read naturally */
  indent?: boolean;
  marginTopPx?: number;
  letterSpacing?: string;
}

export const LETTER_GREETING = 'Dear Bro, 🤝';

export const LETTER_PARAGRAPHS: string[] = [
  'Bro, epdi start panrathune enakku theriyala. But un kitta sila vishayangal manasula irundhu sollanum nu thonuchu. Athaan indha letter write panren. 😊',
  "First of all, I'm really sorry bro! 🙏",
  'Naan pesunathu unna evlo hurt pannirukkum nu ippo thaan yosichu paakuren. Andha time-la naan pesumbothu, nee adha epdi eduthuppa, unakku epdi feel aagum nu konjam kooda yosikkala bro.',
  'Especially Sahana va un kooda compare panni pesunathu romba thappu. Adha naan pannirukka koodathu. Ovvorutharukkum ovvoru journey irukkum, ovvorutharukkum oru pace irukkum. Adha purinjikama naan appadi pesiten. Sorry bro! 🙏',
  'Unna yaar koodayum compare pannanum nu enakku endha intention-um illa. Un life-la nee nalla varanum, unakku pudicha field-la achieve pannanum, unakkunu oru identity create pannanum nu thaan nenachen. Aana adha sollura vidhathula naan thappu panniten.',
  'Sometimes namma motivate panrom nu nenachu pesura words kooda opposite person-ah hurt pannidum. Ippo adha naan purinjikiten bro.',
  'Unakku unnodaya dreams irukku, unnodaya goals irukku. Adha achieve panna unakku unnodaya time irukku. Naan adha respect pannirukkanum. Inime un career pathiyum, un growth pathiyum vera yaar koodayum compare panni pesa maaten. Idhu just words illa bro, genuinely solren. 💪✨',
  'Enakku namma friendship romba important bro. Namma normal-ah pesurathu, random-ah share panrathu, casual-ah sirichu pesurathu nu irundha happy moments ellame miss panna virumbala. 😄',
  'Naan pesuna sila words nala namma friendship-la oru gap vandhurakoodathu bro. Unakku en mela kovam irundha adhayum sollu. Unakku enna feel aachu nu open-ah sollu. Naan kandippa kekkuren. Ennaala mudinja alavukku purinjuka try panren.',
  'Naan perfect friend illa bro. Sila neram theriyama mistakes panniduren. But adha realise pannitu correct pannikanum nu nenakuren. Inime pesurathukku munnadi konjam yosichu pesuven. 🙂',
  'One thing mattum sollanum bro...',
  'Unna naan yaar koodayum compare panna virumbala. Nee nee-ah irundhale podhum. Un growth-ah unnodaya journey-la paakanum nu thaan aasai. Unakku nalla nadakkanum, nee life-la nalla position-ku varanum nu genuinely wish panren. 🌟',
  'Ennaala hurt aana feelings ellam udane marandhudu nu naan solla maaten. But mudinja enna forgive pannidu bro.',
  'Namma friendship indha oru mistake nala change aagida vendam bro! Pazhaya maari happy-ah, chill-ah pesalam, sirikalam! 😊🙌',
  'Once again, heartful-ah sorry bro. 🙏',
  'Take care. Always wishing the best for you! Keep smiling and shine bright! 🌟',
];

export const LETTER_SIGNATURE = 'Your Friend 🤝😊';

export const LETTER_PS =
  'P.S. Advance Happy New Year bro! 🎉 Hope un IFS exam wish kandippa fulfill aaganum nu manasula irundhu wish panren. All the very best! 💪✨';

export const LETTER_BLOCKS: LetterParagraph[] = [
  {
    id: 'greeting',
    text: LETTER_GREETING,
    kind: 'greeting',
    indent: false,
    marginTopPx: 0,
    letterSpacing: '0.012em',
  },
  ...LETTER_PARAGRAPHS.map((text, index): LetterParagraph => {
    const isShortAccent =
      text === 'One thing mattum sollanum bro...' ||
      text === "First of all, I'm really sorry bro! 🙏" ||
      text === 'Once again, heartful-ah sorry bro. 🙏';
    const isClosing = index === LETTER_PARAGRAPHS.length - 1;
    // Slight organic variation in letter spacing mimicking hand tension over a long letter
    const spacings = ['0.008em', '0.011em', '0.006em', '0.013em', '0.009em'];
    return {
      id: `p-${index}`,
      text,
      kind: isShortAccent ? 'pause' : isClosing ? 'closing' : 'body',
      indent: index !== 0 && !isShortAccent && !isClosing,
      marginTopPx: index === 0 ? 12 : isShortAccent || isClosing ? 13 : 9,
      letterSpacing: spacings[index % spacings.length],
    };
  }),
];

/**
 * Splits a string into visual grapheme clusters so multi-codepoint emojis
 * are always revealed whole instead of broken surrogates.
 */
export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('en', {granularity: 'grapheme'});
    return Array.from(segmenter.segment(text), (entry) => entry.segment);
  }
  return Array.from(text);
}

export const BLOCK_GRAPHEMES: string[][] = LETTER_BLOCKS.map((block) =>
  splitGraphemes(block.text),
);

export const SIGNATURE_GRAPHEMES: string[] = splitGraphemes(LETTER_SIGNATURE);

export const PS_GRAPHEMES: string[] = splitGraphemes(LETTER_PS);

export const TOTAL_BODY_GRAPHEMES = BLOCK_GRAPHEMES.reduce(
  (sum, list) => sum + list.length,
  0,
);

export const TOTAL_BODY_AND_SIGNATURE_GRAPHEMES =
  TOTAL_BODY_GRAPHEMES + SIGNATURE_GRAPHEMES.length;

export const TOTAL_LETTER_GRAPHEMES =
  TOTAL_BODY_AND_SIGNATURE_GRAPHEMES + PS_GRAPHEMES.length;

export type WritingSpeed = 'slow' | 'normal' | 'fast';

/** Base delay (ms) per grapheme for each speed mode */
export const SPEED_BASE_MS: Record<WritingSpeed, number> = {
  slow: 62,
  normal: 34,
  fast: 14,
};

/** Natural human delay multiplier for punctuation, spaces, and paragraph breaks */
export function getCharDelayMs(
  char: string,
  nextIsEndOfBlock: boolean,
  speed: WritingSpeed,
  blockIndex: number,
): number {
  const base = SPEED_BASE_MS[speed];
  if (nextIsEndOfBlock) {
    const kind = LETTER_BLOCKS[blockIndex]?.kind ?? 'body';
    if (kind === 'greeting') return base * 10;
    if (kind === 'pause') return base * 13;
    return base * 9.5;
  }
  if (char === '.' || char === '!' || char === '?') return base * 4.4;
  if (char === ',') return base * 2.4;
  if (char === ' ') return base * 0.65;
  if (char.length > 2 || /\p{Extended_Pictographic}/u.test(char)) {
    return base * 3.8;
  }
  // Tiny subtle human cadence variance
  const jitter = 0.85 + Math.random() * 0.35;
  return base * jitter;
}
