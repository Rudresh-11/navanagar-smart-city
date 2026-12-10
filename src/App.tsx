import { useCallback, useState } from "react";

import { ScrollScrub } from "@/components/scroll-scrub/scroll-scrub";
import { PropertyExplorer } from "@/components/site/explorer/property-explorer";
import { CitySystems } from "@/components/site/city-systems";
import { Masterplan } from "@/components/site/masterplan";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { VisitForm } from "@/components/site/visit-form";
import { scrollScrubScenes, scrollScrubTheme } from "@/scroll-scrub-scenes";

export function App() {
  const [unit, setUnit] = useState("");

  const book = useCallback((code: string) => {
    setUnit(code);
    const target = document.getElementById("visit");
    if (target) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="nv-page">
      <SiteNav />
      <main>
        <ScrollScrub scenes={scrollScrubScenes} theme={scrollScrubTheme} cue={<ScrollCue />} />
        <PropertyExplorer onBook={book} />
        <CitySystems />
        <Masterplan />
        <VisitForm unit={unit} onUnitChange={setUnit} />
      </main>
      <SiteFooter />
    </div>
  );
}

function ScrollCue() {
  return (
    <>
      <span className="nv-cue__text">Scroll to step inside</span>
      <span className="nv-cue__line" />
    </>
  );
}
