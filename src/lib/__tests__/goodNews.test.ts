// Share the Good News (owner direction, Nov 27 2026). Locks the Scripture
// integrity rules: every reference resolves in the site's own Bible text,
// the words on the page ARE that text (never typed by hand), connections say
// honestly what kind they are, and the page stays on CrossHeartPray with
// nothing to buy.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { BSB_BIBLE_VERSES } from "../bibleText/bsbBibleVerses";
import {
  CONNECTION_KIND_LABEL,
  GOOD_NEWS_CONNECTIONS,
  GOOD_NEWS_FEATURED,
  GOOD_NEWS_MOVEMENTS,
  allGoodNewsReferences,
  connectionsForChapter,
  moreConnections,
} from "../goodNews";
import { goodNewsPassage } from "../goodNewsText";

const root = join(__dirname, "..", "..", "..");
const visible = (rel: string) =>
  readFileSync(join(root, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/(^|\s)\/\/.*$/gm, "");

describe("Share the Good News: Scripture first", () => {
  it("features Isaiah 40:10 and Isaiah 41:10, in that order", () => {
    expect(GOOD_NEWS_FEATURED.map((f) => f.reference)).toEqual(["Isaiah 40:10", "Isaiah 41:10"]);
    expect(GOOD_NEWS_FEATURED.map((f) => f.heading)).toEqual(["He is coming.", "He is with us."]);
  });

  it("resolves every reference in the site's own Bible text, word for word", () => {
    for (const reference of allGoodNewsReferences()) {
      const p = goodNewsPassage(reference);
      expect(p, reference).not.toBeNull();
      expect(p!.text.length, reference).toBeGreaterThan(10);
      expect(p!.url, reference).toMatch(/^https:\/\/crossheartpray\.com\//);
    }
    const isa4110 = BSB_BIBLE_VERSES.find((v) => v.code === "ISA" && v.chapter === "41" && v.verse === "10");
    expect(goodNewsPassage("Isaiah 41:10")!.text).toBe(isa4110!.text);
    const eph = BSB_BIBLE_VERSES.filter((v) => v.code === "EPH" && v.chapter === "2" && (v.verse === "8" || v.verse === "9"));
    expect(goodNewsPassage("Ephesians 2:8–9")!.text).toBe(eph.map((v) => v.text).join(" "));
  });

  it("keeps the seven connections the owner listed", () => {
    expect(GOOD_NEWS_CONNECTIONS.map((c) => `${c.from} → ${c.to}`)).toEqual([
      "Isaiah 40:3 → Matthew 3:3",
      "Isaiah 40:10 → Revelation 22:12",
      "Isaiah 40:11 → John 10:11",
      "Isaiah 41:10 → Matthew 1:23",
      "Isaiah 41:10 → Matthew 28:20",
      "Isaiah 52:7 → Romans 10:15",
      "Isaiah 53:5 → 1 Peter 2:24",
    ]);
  });

  it("says honestly what kind of connection each one is", () => {
    const kind = (from: string, to: string) => GOOD_NEWS_CONNECTIONS.find((c) => c.from === from && c.to === to)!.kind;
    // The New Testament quotes these passages.
    expect(kind("Isaiah 40:3", "Matthew 3:3")).toBe("quoted");
    expect(kind("Isaiah 52:7", "Romans 10:15")).toBe("quoted");
    expect(kind("Isaiah 53:5", "1 Peter 2:24")).toBe("quoted");
    // Revelation repeats Isaiah's words without naming him.
    expect(kind("Isaiah 40:10", "Revelation 22:12")).toBe("echoed");
    // Related promises, never presented as prophecy and fulfillment.
    expect(kind("Isaiah 40:11", "John 10:11")).toBe("theme");
    expect(kind("Isaiah 41:10", "Matthew 1:23")).toBe("theme");
    expect(kind("Isaiah 41:10", "Matthew 28:20")).toBe("theme");
    expect(GOOD_NEWS_CONNECTIONS.find((c) => c.to === "Matthew 1:23")!.note).toBe("Matthew 1:23 quotes Isaiah 7:14.");
    expect(CONNECTION_KIND_LABEL.theme).toBe("A related promise");
    expect(Object.values(CONNECTION_KIND_LABEL).join(" ")).not.toMatch(/fulfil|prophecy/i);
  });

  it("shows each featured chapter's own connections, and the rest below", () => {
    expect(connectionsForChapter("Isaiah 40:10").map((c) => c.from)).toEqual(["Isaiah 40:3", "Isaiah 40:10", "Isaiah 40:11"]);
    expect(connectionsForChapter("Isaiah 41:10").map((c) => c.to)).toEqual(["Matthew 1:23", "Matthew 28:20"]);
    expect(moreConnections().map((c) => c.from)).toEqual(["Isaiah 52:7", "Isaiah 53:5"]);
  });

  it("carries Cross, Heart, Pray, Share with two passages each", () => {
    expect(GOOD_NEWS_MOVEMENTS.map((m) => m.word)).toEqual(["Cross", "Heart", "Pray", "Share"]);
    expect(GOOD_NEWS_MOVEMENTS.map((m) => m.references)).toEqual([
      ["John 3:16", "Romans 5:8"],
      ["1 John 4:19", "Ephesians 2:8–9"],
      ["Philippians 4:6–7", "Matthew 6:9–13"],
      ["1 Corinthians 15:3–4", "Matthew 28:19–20"],
    ]);
  });

  it("stays on CrossHeartPray: no outside Bible links, no AI, nothing to buy, no account", () => {
    for (const rel of ["src/components/GoodNewsDiscovery.tsx", "src/app/good-news/page.tsx", "src/lib/goodNews.ts", "src/lib/goodNewsText.ts"]) {
      const src = visible(rel);
      expect(src, rel).not.toMatch(/bible\.com|biblehub|youtube|https?:\/\/(?!crossheartpray\.com)/i);
      expect(src, rel).not.toMatch(/openai|anthropic|\bgpt\b|generate/i);
      expect(src, rel).not.toMatch(/pricing|premium|checkout|subscribe|donate|sign in|account/i);
      expect(src, rel).not.toMatch(/localStorage|fetch\(/);
    }
    // The reader, search and share menu are the shared ones, not new copies.
    const ui = readFileSync(join(root, "src/components/GoodNewsDiscovery.tsx"), "utf8");
    expect(ui).toContain('import KindleReaderModal from "./scripture/KindleReaderModal"');
    expect(ui).toContain('import ScriptureReferenceInput from "./scripture/ScriptureReferenceInput"');
    expect(ui).toContain('import BibleBingoShareMenu from "./BibleBingoShareMenu"');
  });

  it("copies a verse with its reference and translation, and never doubles its quotation marks", () => {
    const ui = readFileSync(join(root, "src/components/GoodNewsDiscovery.tsx"), "utf8");
    expect(ui).toContain("Copy the verse");
    expect(ui).toContain("${quoted(passage.text)}\\n${passage.label} (${translation})\\n${passage.url}");
    // Matthew 1:23 carries its own quotation marks in the BSB.
    expect(goodNewsPassage("Matthew 1:23")!.text).toMatch(/“/);
    expect(ui).toMatch(/function quoted\(text: string\): string \{\n  return \/\[“”"\]\/\.test\(text\) \? text : `“\$\{text\}”`;/);
  });
});
