"use client";

// Share the Good News: switch between the featured passages, read each in
// its chapter (the shared reader: translations, chapter context, Deep Dive),
// follow its connections, and share it with its reference and translation.
// Reuses KindleReaderModal, BibleBingoShareMenu and ScriptureReferenceInput.
// Nothing here needs an account, and every link stays on CrossHeartPray.

import { useState } from "react";
import BibleBingoShareMenu from "./BibleBingoShareMenu";
import KindleReaderModal from "./scripture/KindleReaderModal";
import ScriptureReferenceInput from "./scripture/ScriptureReferenceInput";
import {
  CONNECTION_KIND_LABEL,
  GOOD_NEWS_FEATURED,
  GOOD_NEWS_MOVEMENTS,
  connectionsForChapter,
  moreConnections,
  type GoodNewsConnection,
} from "../lib/goodNews";
import { parseScriptureReference, type ScriptureReference } from "../lib/scripture";
import type { GoodNewsPassage } from "../lib/goodNewsText";

type Props = {
  passages: Record<string, GoodNewsPassage>;
  /** Short name of the active translation, e.g. "BSB". */
  translation: string;
};

const pill =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-white/10 px-5 py-2 text-sm font-black text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300";
const textLink =
  "font-black text-emerald-100 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300";

/** Curly quotes around a verse, unless the verse already has its own (Matthew 1:23 does). */
function quoted(text: string): string {
  return /[“”"]/.test(text) ? text : `“${text}”`;
}

function shareTextFor(p: GoodNewsPassage, translation: string): string {
  return [`${p.label} (${translation})`, p.text, "", "Share the Good News.", "", "Read it on CrossHeartPray:", p.url].join("\n");
}

function ReadButton({ reference, label, onRead }: { reference: string; label: string; onRead: (reference: string) => void }) {
  return (
    <button type="button" className={textLink} onClick={() => onRead(reference)}>
      {label}
    </button>
  );
}

function Connection({ c, passages, translation, onRead }: { c: GoodNewsConnection; passages: Record<string, GoodNewsPassage>; translation: string; onRead: (reference: string) => void }) {
  const from = passages[c.from];
  const to = passages[c.to];
  if (!from || !to) return null;
  return (
    <li className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-left">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-100">{CONNECTION_KIND_LABEL[c.kind]}</p>
      <p className="mt-1 text-lg font-black text-white">{c.title}</p>
      <figure className="mt-3">
        <blockquote className="chp-scripture-serif leading-7 text-slate-200">{quoted(from.text)}</blockquote>
        <figcaption className="mt-1 text-sm font-semibold text-slate-400">
          <ReadButton reference={c.from} label={`${from.label} (${translation})`} onRead={onRead} />
        </figcaption>
      </figure>
      <figure className="mt-3">
        <blockquote className="chp-scripture-serif leading-7 text-slate-200">{quoted(to.text)}</blockquote>
        <figcaption className="mt-1 text-sm font-semibold text-slate-400">
          <ReadButton reference={c.to} label={`${to.label} (${translation})`} onRead={onRead} />
        </figcaption>
      </figure>
      {c.note ? <p className="mt-3 text-sm font-semibold text-slate-400">{c.note}</p> : null}
    </li>
  );
}

export default function GoodNewsDiscovery({ passages, translation }: Props) {
  const [featuredId, setFeaturedId] = useState(GOOD_NEWS_FEATURED[0].id);
  const [reading, setReading] = useState<ScriptureReference | null>(null);
  const [copied, setCopied] = useState("");

  const featured = GOOD_NEWS_FEATURED.find((f) => f.id === featuredId) ?? GOOD_NEWS_FEATURED[0];
  const passage = passages[featured.reference];

  const read = (reference: string) => {
    const parsed = parseScriptureReference(reference);
    if (parsed) setReading(parsed);
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* The two featured passages: one tap to switch. */}
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Featured Scripture">
        {GOOD_NEWS_FEATURED.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === featuredId}
            onClick={() => {
              setFeaturedId(f.id);
              setCopied("");
            }}
            className={`${pill} ${f.id === featuredId ? "border-emerald-300 bg-emerald-300/15" : ""}`}
          >
            {passages[f.reference]?.label ?? f.reference}
          </button>
        ))}
      </div>

      {passage ? (
        <section aria-live="polite" className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-center">
          <p className="text-sm font-black uppercase tracking-[0.24em] text-emerald-100">{featured.heading}</p>
          <blockquote className="chp-scripture-serif mt-4 text-balance text-2xl leading-10 text-white">{quoted(passage.text)}</blockquote>
          <p className="mt-3 text-sm font-semibold text-slate-400">
            {passage.label} ({translation})
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" className={pill} onClick={() => read(featured.reference)}>
              Read the chapter
            </button>
            <button
              type="button"
              className={pill}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(`${quoted(passage.text)}\n${passage.label} (${translation})\n${passage.url}`);
                  setCopied(`Copied ${passage.label} (${translation}).`);
                } catch {
                  setCopied("Couldn't copy. Select the verse and copy it instead.");
                }
              }}
            >
              Copy the verse
            </button>
            <BibleBingoShareMenu
              boardHref={passage.url}
              boardUrl={passage.url}
              shareText={shareTextFor(passage, translation)}
              emailSubject={`${passage.label} (${translation})`}
              buttonLabel="Share the Good News"
              itemLabel="verse"
            />
          </div>
          <p className="mt-3 min-h-5 text-sm font-semibold text-emerald-100" role="status" aria-live="polite">{copied}</p>
        </section>
      ) : null}

      {/* Connections for the featured chapter. */}
      <section aria-labelledby="gn-connected" className="mt-10">
        <h2 id="gn-connected" className="text-center text-xl font-black text-white">Scripture connects to Scripture</h2>
        <ul className="mt-5 flex flex-col gap-4">
          {connectionsForChapter(featured.reference).map((c) => (
            <Connection key={`${c.from}-${c.to}`} c={c} passages={passages} translation={translation} onRead={read} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="gn-more" className="mt-10">
        <h2 id="gn-more" className="text-center text-xl font-black text-white">More Good News in Isaiah</h2>
        <ul className="mt-5 flex flex-col gap-4">
          {moreConnections().map((c) => (
            <Connection key={`${c.from}-${c.to}`} c={c} passages={passages} translation={translation} onRead={read} />
          ))}
        </ul>
      </section>

      {/* Cross, Heart, Pray, Share. */}
      <section aria-labelledby="gn-four" className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-left">
        <h2 id="gn-four" className="text-xl font-black text-white">Cross · Heart · Pray · Share</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {GOOD_NEWS_MOVEMENTS.map((m) => (
            <li key={m.word}>
              <p>
                <span className="font-black text-white">{`${m.icon} ${m.word}:`}</span>{" "}
                <span className="font-semibold text-emerald-100">{m.invitation}</span>
              </p>
              <p className="mt-1 text-sm">
                {m.references.map((r, i) => (
                  <span key={r}>
                    {i > 0 ? " · " : ""}
                    <ReadButton reference={r} label={passages[r]?.label ?? r} onRead={read} />
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Any passage: the site's own Scripture search, opening the same reader. */}
      <section aria-labelledby="gn-find" className="mt-10 text-left">
        <h2 id="gn-find" className="text-xl font-black text-white">Find a Scripture</h2>
        <div className="mt-3">
          <ScriptureReferenceInput
            onSelect={(s) => setReading(s.reference)}
            placeholder="Find a Scripture…"
            ariaLabel="Find a Scripture"
          />
        </div>
      </section>

      <KindleReaderModal isOpen={!!reading} onClose={() => setReading(null)} initialReference={reading ?? undefined} />
    </div>
  );
}
