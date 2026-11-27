// Server-side: the words for each Share the Good News reference, from the
// site's own Bible dataset in the active translation. Runs at build time so
// the page never ships the whole Bible to the browser. Never typed by hand.

import { LOCAL_BIBLE_VERSES } from "./localBibleVerses";
import { crossHeartPrayPassageUrl, formatScriptureReference, parseScriptureReference } from "./scripture";

export type GoodNewsPassage = {
  /** As written in goodNews.ts, e.g. "Ephesians 2:8–9". */
  reference: string;
  /** Formatted by the shared Scripture system. */
  label: string;
  text: string;
  /** CrossHeartPray link that opens the reader on this passage. */
  url: string;
};

export function goodNewsPassage(reference: string): GoodNewsPassage | null {
  const parsed = parseScriptureReference(reference);
  if (!parsed || !parsed.verse) return null;
  const first = parsed.verse;
  const last = parsed.endVerse ?? parsed.verse;
  const verses = LOCAL_BIBLE_VERSES.filter(
    (v) => v.code === parsed.book && Number(v.chapter) === parsed.chapter && Number(v.verse) >= first && Number(v.verse) <= last,
  );
  if (verses.length !== last - first + 1) return null;
  return {
    reference,
    label: formatScriptureReference(parsed),
    text: verses.map((v) => v.text).join(" "),
    url: crossHeartPrayPassageUrl(parsed),
  };
}
