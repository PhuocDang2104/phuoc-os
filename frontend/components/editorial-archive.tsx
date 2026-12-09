"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { editorialHref, entries, type EditorialArea } from "@/lib/editorial";
import { Icon } from "./ui/icon";
import { EditorialThumbnail } from "./editorial-thumbnail";

export function EditorialArchive({ area }: { area: EditorialArea }) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const isWork = area === "work";
  const search = query.trim().toLowerCase();
  const shown = entries.filter((entry) => entry.area === area && (
    !search || [entry.title, entry.summary, entry.category, entry.kind, ...entry.tags]
      .join(" ")
      .toLowerCase()
      .includes(search)
  ));
  const label = isWork ? "project" : "entry";
  const plural = isWork ? "projects" : "entries";

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target as HTMLElement).closest("input, textarea, dialog, [contenteditable]")) {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <section className="archive-main" aria-labelledby="archive-title">
      <h1 id="archive-title" className="sr-only">{isWork ? "Work" : "Research"}</h1>
      <div className="archive-toolbar">
        <span className="mono" aria-live="polite">
          {shown.length} {shown.length === 1 ? label : plural}
        </span>
        <label className="archive-search">
          <Icon name="search" size={15} />
          <input
            ref={searchInput}
            type="search"
            aria-label={`Search ${area} articles`}
            placeholder={isWork ? "Search projects…" : "Search research…"}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
          <kbd>/</kbd>
        </label>
      </div>
      {shown.length > 0 ? (
        <div className="archive-list">
          {shown.map((entry) => (
            <Link key={entry.id} className="archive-row" href={editorialHref(entry)}>
              <EditorialThumbnail id={entry.id} src={entry.thumbnail} />
              <span className="archive-row-content">
                <span className="archive-row-kicker mono">{entry.kind}</span>
                <strong>{entry.title}</strong>
                <span className="archive-row-summary">{entry.summary}</span>
                <span className="archive-row-tags mono">{entry.tags.join(" · ")}</span>
              </span>
              <Icon name="arrow" size={17} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="archive-no-results">
          <h2>No matching {isWork ? "projects" : "research"}.</h2>
          <button onClick={() => { setQuery(""); searchInput.current?.focus(); }}>Clear search</button>
        </div>
      )}
    </section>
  );
}
