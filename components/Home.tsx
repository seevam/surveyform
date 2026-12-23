"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ROLE_COPY, UI } from "@/lib/copy";
import { ROLES } from "@/lib/surveys";
import { LangSwitch, useLang } from "./Lang";
import { Quilt, TILE_COUNT } from "./Quilt";

export function Home() {
  const { tr } = useLang();
  const [from, setFrom] = useState("");
  useEffect(() => {
    const f = new URLSearchParams(location.search).get("from");
    if (f) setFrom(`?from=${encodeURIComponent(f)}`);
  }, []);

  return (
    <div className="page" data-tone="0">
      <header>
        <span />
        <LangSwitch />
      </header>
      <Quilt className="strip" seed={20261223} filled={TILE_COUNT} cols={10} />
      <div className="split">
        <main>
          <h1>{tr(UI.title)}</h1>
          <p className="lead">{tr(UI.lead)}</p>
          <h2>{tr(UI.iAm)}</h2>
          <nav className="options">
            {ROLES.map((r) => (
              <Link key={r} className="option who" href={`/s/${r}${from}`}>
                <span>{tr(ROLE_COPY[r].card)}</span>
                <small>{tr(ROLE_COPY[r].time)}</small>
              </Link>
            ))}
          </nav>
          <p className="small">
            {tr(UI.runBy)} <Link href="/about">{tr(UI.aboutLink)}</Link>
          </p>
        </main>
        <aside className="art">
          <Quilt seed={20261223} filled={TILE_COUNT} cols={4} />
        </aside>
      </div>
    </div>
  );
}
