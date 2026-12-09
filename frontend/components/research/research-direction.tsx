import type { ResearchDirectionEntry } from "@/lib/editorial";
import { ArticleSection } from "./article-parts";
import styles from "./research-article.module.css";

export function ResearchDirection({ entry }: { entry: ResearchDirectionEntry }) {
  return (
    <article className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.status}>{entry.kind}</p>
        <h1>{entry.title}</h1>
      </header>
      <ArticleSection id="scope" title="Research scope">
        <p>Exploring MRI segmentation and diffusion models. Experimental results and a manuscript are pending.</p>
      </ArticleSection>
    </article>
  );
}
