import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialFrame } from "@/components/editorial-frame";
import { ProjectArticle } from "@/components/research/project-article";
import { ResearchDirection } from "@/components/research/research-direction";
import { ResearchArticle } from "@/components/research/research-article";
import { entries } from "@/lib/editorial";

type ArticleParams = Promise<{ section: string; article: string }>;

export function generateStaticParams() {
  return entries.map(({ area, id }) => ({ section: area, article: id }));
}

export const dynamicParams = false;

async function findArticle(params: ArticleParams) {
  const { section, article } = await params;
  return entries.find((entry) => entry.area === section && entry.id === article) ?? notFound();
}

export async function generateMetadata({ params }: { params: ArticleParams }): Promise<Metadata> {
  const article = await findArticle(params);
  return { title: article.title, description: article.summary };
}

export default async function ArticlePage({ params }: { params: ArticleParams }) {
  const article = await findArticle(params);
  return (
    <EditorialFrame area={article.area} current={article.id}>
      {article.area === "work" ? <ProjectArticle entry={article} /> : article.paper ? (
        <ResearchArticle entry={article} />
      ) : (
        <ResearchDirection entry={article} />
      )}
    </EditorialFrame>
  );
}
