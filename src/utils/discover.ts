/**
 * Checks that follow Google's Discover guidance (large images, honest headlines, clear authorship).
 * They guide editors; nothing here promises traffic.
 */
const BAIT = /[!?]{2,}|\b[A-Z]{5,}\b|क्लिक करें|यकीन नहीं होगा|होश उड़|चौंक जाएंगे|देखते रह जाएंगे|आप हैरान/;

export const isBaitHeadline = (title: string) => BAIT.test(title);

export function discoverChecks(input: { title: string; imageWidth: number | null; profileComplete: boolean | null }) {
  return [
    {
      ok: input.imageWidth !== null && input.imageWidth >= 1200,
      text: input.imageWidth === null ? 'Lead image at least 1200 px wide (size unknown)' : `Lead image at least 1200 px wide (now ${input.imageWidth} px)`,
    },
    { ok: !isBaitHeadline(input.title), text: 'Headline without clickbait (no "!!", shouting or "आप हैरान रह जाएंगे")' },
    { ok: input.profileComplete === true, text: 'Byline has a complete public profile (My profile)' },
  ];
}
