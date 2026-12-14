import { ArrowRight } from "lucide-react";
import type { WorkEntry } from "@/lib/editorial";
import { caseStudies, type ProjectChart } from "@/lib/work-case-studies";
import { ArticleContents, ArticleImage, ArticleLinks, ArticleSection } from "./article-parts";
import { ArticleVideo } from "./article-video";
import styles from "./research-article.module.css";

const outline = [
  { id: "problem", title: "Problem" },
  { id: "approach", title: "Approach" },
  { id: "method", title: "Method" },
  { id: "results", title: "Results" },
  { id: "links", title: "Links" },
] as const;

function BarChart({ title, scale, suffix = "", note, points }: ProjectChart) {
  const max = scale ?? Math.max(...points.map(({ value }) => value));

  return (
    <figure className={`${styles.chart} paper-figure`}>
      <strong>{title}</strong>
      <dl className={styles.chartRows}>
        {points.map(({ label, value, highlight }) => (
          <div key={label} className={styles.chartRow} data-highlight={highlight ? "" : undefined}>
            <dt>{label}</dt>
            <dd className={styles.chartTrack} aria-hidden="true">
              <span className={styles.chartBar} style={{ width: `${value / max * 100}%` }} />
            </dd>
            <dd className={styles.chartValue}>{value}{suffix}</dd>
          </div>
        ))}
      </dl>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

export function ProjectArticle({ entry }: { entry: WorkEntry }) {
  const study = caseStudies[entry.id];
  const sections = study.eventPhotos
    ? [...outline.slice(0, -1), { id: "event-photos", title: "Grand Final photos" }, outline[4]]
    : outline;

  return (
    <article className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.status}>{entry.kind}</p>
        <h1>{entry.title}</h1>
        <p className={`${styles.byline} ${styles.achievement}`}>{study.achievement}</p>
      </header>
      {entry.id === "estagent" && (
        <ArticleVideo
          src="/portfolio/projects/estagent/seoul-tour.mp4"
          poster="/portfolio/projects/estagent/seoul-tour.jpg"
          subtitles="/portfolio/projects/estagent/seoul-tour-en.vtt"
          width={1920} height={1080}
          caption="A narrated walkthrough of the Seoul apartment, exported from Estagent."
        />
      )}
      <ArticleContents sections={sections} />
      <ArticleSection id="problem" title="Problem">
        <p>{study.problem}</p>
      </ArticleSection>
      <ArticleSection id="approach" title="Approach">
        <p>{study.approach}</p>
        {study.pipeline && (
          <figure className="paper-figure">
            <ol className={styles.flow} aria-label="System flow">
              {study.pipeline.map((step, index) => (
                <li key={step}>
                  {index > 0 && <ArrowRight size={14} aria-hidden="true" />}{step}
                </li>
              ))}
            </ol>
          </figure>
        )}
        <ArticleImage {...study.figure} />
      </ArticleSection>
      <ArticleSection id="method" title="Method">
        {study.method.map(([heading, paragraph, figure]) => (
          <div key={heading} className={styles.methodStep}>
            <h3>{heading}</h3>
            <p>{paragraph}</p>
            {figure && <ArticleImage {...figure} />}
          </div>
        ))}
        {study.methodFigure && <ArticleImage {...study.methodFigure} />}
      </ArticleSection>
      <ArticleSection id="results" title="Results">
        {study.results.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {study.chart && <BarChart {...study.chart} />}
        {study.secondaryFigure && <ArticleImage {...study.secondaryFigure} />}
      </ArticleSection>
      {study.eventPhotos && (
        <ArticleSection id="event-photos" title="Grand Final photos">
          <div className={styles.eventPhotos}>
            {study.eventPhotos.map((photo) => <ArticleImage key={photo.src} {...photo} />)}
          </div>
        </ArticleSection>
      )}
      <ArticleSection id="links" title="Links">
        <ArticleLinks links={[...study.links, ...(entry.document ? [entry.document] : [])]} />
      </ArticleSection>
    </article>
  );
}
