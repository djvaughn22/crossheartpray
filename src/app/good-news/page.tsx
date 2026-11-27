import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import GoodNewsDiscovery from "../../components/GoodNewsDiscovery";
import { allGoodNewsReferences } from "../../lib/goodNews";
import { goodNewsPassage, type GoodNewsPassage } from "../../lib/goodNewsText";
import { ACTIVE_BIBLE_TRANSLATION } from "../../lib/scripture";

// Share the Good News (owner direction, Nov 27 2026). Scripture first:
// Isaiah 40:10 and 41:10, the passages they connect to, and Cross, Heart,
// Pray, Share. The words come from the site's own Bible text at build time.

export const metadata = {
  title: "Share the Good News",
  description: "He is coming. He is with us. Read Isaiah 40:10 and 41:10, follow where Scripture connects to Scripture, and share it.",
  alternates: { canonical: "/good-news" },
};

export default function GoodNewsPage() {
  const passages: Record<string, GoodNewsPassage> = {};
  for (const reference of allGoodNewsReferences()) {
    const p = goodNewsPassage(reference);
    if (p) passages[reference] = p;
  }

  return (
    <main className="chp-lively-dark-page min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <SiteHeader />
        <section className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-balance text-4xl font-black tracking-tight text-white sm:text-5xl">Share the Good News</h1>
          <p className="mt-4 text-lg font-semibold text-slate-300">He is coming. He is with us.</p>
        </section>
        <GoodNewsDiscovery passages={passages} translation={ACTIVE_BIBLE_TRANSLATION.shortName} />
      </div>
      <SiteFooter />
    </main>
  );
}
