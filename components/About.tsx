"use client";

import Link from "next/link";
import { ABOUT, SITE, UI } from "@/lib/copy";
import { SURVEYS, allQuestions } from "@/lib/surveys";
import { LangSwitch, useLang } from "./Lang";

export function About() {
  const { tr } = useLang();
  return (
    <div className="page" data-tone="3">
      <header>
        <Link href="/">{tr(UI.home)}</Link>
        <LangSwitch />
      </header>
      <main className="read">
        <h1>{tr(ABOUT.title)}</h1>
        <p className="lead">{tr(ABOUT.intro)}</p>
        <h2>{tr(ABOUT.privacy)}</h2>
        <ul className="points">
          {ABOUT.privacyPoints.map((p) => (
            <li key={p.en}>{tr(p)}</li>
          ))}
        </ul>
        <h2>{tr(ABOUT.choice)}</h2>
        <p>{tr(ABOUT.choiceBody)}</p>
        <p>{tr(UI.notMedical)}</p>
        {SITE.contactEmail && (
          <p>
            {tr(UI.contact)} <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
          </p>
        )}
        <h2>{tr(ABOUT.questions)}</h2>
        <ol className="points">
          {allQuestions(SURVEYS.student).map((q) => (
            <li key={q.id}>
              {tr(q.t)}
              {q.options && <small>{q.options.map((x) => tr(x.t)).join(" / ")}</small>}
            </li>
          ))}
        </ol>
        <div className="row">
          <Link className="main" href="/s/student">{tr(ABOUT.startStudent)}</Link>
        </div>
      </main>
    </div>
  );
}
