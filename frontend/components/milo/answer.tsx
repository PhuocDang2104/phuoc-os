import { memo } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import katex from "katex";
import "katex/dist/katex.min.css";
import type { MiloFigure } from "@/lib/milo-chat";
import { FigureViewer } from "../research/figure-viewer";

const components: Components = {
  code({ className, children }) {
    if (!className?.includes("language-math")) return <code>{children}</code>;
    const tex = String(children).trim();
    try {
      // Only KaTeX output enters the DOM. Never trust HTML or URLs from chat.
      const html = katex.renderToString(tex, {
        displayMode: className.includes("math-display"),
        strict: "error",
        trust: false,
        maxExpand: 300,
        maxSize: 12,
      });
      return <span dangerouslySetInnerHTML={{ __html: html }} />;
    } catch {
      return <code>{tex}</code>;
    }
  },
};

function normalizeMath(text: string) {
  const block = (tex: string) => "\n\n$$\n" + tex.trim() + "\n$$\n\n";
  return text
    .replace(/\\\((.*?)\\\)/g, (_, tex: string) => "$" + tex + "$")
    .replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, dollars, brackets) =>
      block(dollars ?? brackets),
    );
}

function MiloAnswer({ content, figures }: { content: string; figures?: MiloFigure[] }) {
  return (
    <>
      <div className="milo-answer">
        <Markdown
          skipHtml
          unwrapDisallowed
          allowedElements={[
            "p", "strong", "em", "ul", "ol", "li", "code", "pre", "br", "blockquote",
            "h1", "h2", "h3", "h4",
          ]}
          remarkPlugins={[remarkMath]}
          components={components}
        >
          {normalizeMath(content)}
        </Markdown>
      </div>
      {!!figures?.length && (
        <div className="milo-figures">
          {figures.map((figure) => (
            <FigureViewer
              key={figure.src}
              name={figure.label}
              figures={[{ ...figure, alt: figure.caption, width: 1200, height: 690 }]}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default memo(MiloAnswer);
