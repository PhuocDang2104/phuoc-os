import Image from "next/image";
import type { ReactNode } from "react";
import type { ArticleFigure } from "@/lib/editorial";
import { Icon } from "../ui/icon";
import styles from "./research-article.module.css";

export const paperOutline = [
  { id: "abstract", title: "Abstract" },
  { id: "method", title: "Method" },
  { id: "evaluation", title: "Evaluation" },
  { id: "results", title: "Results" },
  { id: "links", title: "Links" },
] as const;

export function ArticleContents({ sections }: { sections: readonly { id: string; title: string }[] }) {
  return (
    <nav className={styles.contents} aria-label="On this page">
      {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
    </nav>
  );
}

export function ArticleSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}

export function ArticleImage({ src, width, height, alt, caption, label, source }: ArticleFigure) {
  return (
    <figure className="paper-figure">
      <a className={styles.figureLink} href={src} target="_blank" rel="noreferrer">
        <Image src={src} width={width} height={height} alt={alt} unoptimized />
        <span className="sr-only"> (open full-size figure)</span>
      </a>
      <figcaption>
        {label && <span>{label}</span>}
        {caption}{source && <> <a href={source} target="_blank" rel="noreferrer">Source</a></>}
      </figcaption>
    </figure>
  );
}

export function ArticleLinks({ links }: { links: readonly { href: string; label: string }[] }) {
  return (
    <ul className={styles.links}>
      {links.map(({ href, label }) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noreferrer">
            {label} <Icon name="external" size={14} />
          </a>
        </li>
      ))}
    </ul>
  );
}
