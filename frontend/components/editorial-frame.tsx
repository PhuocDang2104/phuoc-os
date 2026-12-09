import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, FileText, FolderOpen } from "lucide-react";
import { editorialHref, entries, type EditorialArea } from "@/lib/editorial";

export function EditorialFrame({ area, current, children }: {
  area: EditorialArea;
  current?: string;
  children: ReactNode;
}) {
  const items = entries.filter((entry) => entry.area === area);
  const label = area === "work" ? "Work" : "Research";

  return (
    <main id="main" className="editorial-light editorial-frame">
      <div className="editorial-shell">
        <nav className="archive-breadcrumb mono" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {current ? <Link href={`/${area}`}>{label}</Link> : <span aria-current="page">{label}</span>}
        </nav>
        <div className="editorial-layout">
          <aside className="editorial-directory" aria-label={`${label} directory`}>
            <nav aria-label={`${label} index`}>
              <Link className="editorial-directory-root" href={`/${area}`} aria-current={current ? undefined : "page"}>
                <ChevronDown size={13} aria-hidden="true" />
                <FolderOpen size={16} aria-hidden="true" />
                <span>{area === "work" ? "Projects" : "Research"}</span>
              </Link>
              <ul>
                {items.map((entry) => (
                  <li key={entry.id}>
                    <Link href={editorialHref(entry)} aria-current={current === entry.id ? "page" : undefined}>
                      <FileText size={14} aria-hidden="true" />
                      <span>{entry.navTitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <div className="editorial-column">{children}</div>
        </div>
      </div>
    </main>
  );
}
