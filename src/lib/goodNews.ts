// Share the Good News (owner direction, Nov 27 2026). The overarching theme
// of CrossHeartPray: He is coming. He is with us.
//
// Isaiah 40:10 and Isaiah 41:10 are the first featured passages. Everything
// here is a REFERENCE: the words always come from the site's own Bible
// dataset in the active translation (BSB by default), never typed by hand
// and never generated. A test checks that every reference resolves.
//
// Connections say honestly what kind of link they are:
// - "quoted": the New Testament quotes the passage (Matthew 3:3 names Isaiah).
// - "echoed": the New Testament repeats its words without naming it.
// - "theme": a related promise. Not a claim that one fulfills the other.
// Isaiah 41:10 was first God's word to Israel. It is not presented as a
// prophecy of Christ's birth; Matthew 1:23 quotes Isaiah 7:14, and that is
// said plainly.

import { CROSS_HEART_PRAY_INVITATIONS } from "./crossHeartPrayInvitations";

export type GoodNewsFeatured = {
  id: "isaiah-40-10" | "isaiah-41-10";
  reference: string;
  /** The short line above the verse (owner's words). */
  heading: string;
};

export const GOOD_NEWS_FEATURED: GoodNewsFeatured[] = [
  { id: "isaiah-40-10", reference: "Isaiah 40:10", heading: "He is coming." },
  { id: "isaiah-41-10", reference: "Isaiah 41:10", heading: "He is with us." },
];

export type ConnectionKind = "quoted" | "echoed" | "theme";

export const CONNECTION_KIND_LABEL: Record<ConnectionKind, string> = {
  quoted: "Quoted in the New Testament",
  echoed: "Echoed in the New Testament",
  theme: "A related promise",
};

export type GoodNewsConnection = {
  from: string;
  to: string;
  kind: ConnectionKind;
  /** A few words, in the owner's list. */
  title: string;
  /** Only where a plain fact keeps the connection honest. */
  note?: string;
};

export const GOOD_NEWS_CONNECTIONS: GoodNewsConnection[] = [
  { from: "Isaiah 40:3", to: "Matthew 3:3", kind: "quoted", title: "Prepare the way of the Lord" },
  { from: "Isaiah 40:10", to: "Revelation 22:12", kind: "echoed", title: "He comes, and His reward is with Him" },
  { from: "Isaiah 40:11", to: "John 10:11", kind: "theme", title: "The Good Shepherd" },
  { from: "Isaiah 41:10", to: "Matthew 1:23", kind: "theme", title: "God with us", note: "Matthew 1:23 quotes Isaiah 7:14." },
  { from: "Isaiah 41:10", to: "Matthew 28:20", kind: "theme", title: "With you always" },
  { from: "Isaiah 52:7", to: "Romans 10:15", kind: "quoted", title: "Good News" },
  { from: "Isaiah 53:5", to: "1 Peter 2:24", kind: "quoted", title: "He bore our sins" },
];

/** The chapter a featured passage opens, for its own connections. */
export function connectionsForChapter(reference: string): GoodNewsConnection[] {
  const chapter = reference.replace(/:\d.*$/, "");
  return GOOD_NEWS_CONNECTIONS.filter((c) => c.from.replace(/:\d.*$/, "") === chapter);
}

/** Connections that aren't in either featured chapter. */
export function moreConnections(): GoodNewsConnection[] {
  const chapters = new Set(GOOD_NEWS_FEATURED.map((f) => f.reference.replace(/:\d.*$/, "")));
  return GOOD_NEWS_CONNECTIONS.filter((c) => !chapters.has(c.from.replace(/:\d.*$/, "")));
}

/** Cross, Heart, Pray, Share: the site's four invitations, with two passages each. */
const MOVEMENT_REFERENCES: Record<string, [string, string]> = {
  Cross: ["John 3:16", "Romans 5:8"],
  Heart: ["1 John 4:19", "Ephesians 2:8–9"],
  Pray: ["Philippians 4:6–7", "Matthew 6:9–13"],
  Share: ["1 Corinthians 15:3–4", "Matthew 28:19–20"],
};

export const GOOD_NEWS_MOVEMENTS = CROSS_HEART_PRAY_INVITATIONS.map((item) => ({
  icon: item.icon,
  word: item.word,
  invitation: item.invitation,
  references: MOVEMENT_REFERENCES[item.word] ?? [],
}));

/** Every reference this page shows, once. */
export function allGoodNewsReferences(): string[] {
  return [
    ...new Set([
      ...GOOD_NEWS_FEATURED.map((f) => f.reference),
      ...GOOD_NEWS_CONNECTIONS.flatMap((c) => [c.from, c.to]),
      ...GOOD_NEWS_MOVEMENTS.flatMap((m) => m.references),
    ]),
  ];
}
