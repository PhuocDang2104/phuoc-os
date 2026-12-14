"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Maximize2, Minus, Plus, X } from "lucide-react";
import type { ArticleFigure } from "@/lib/editorial";
import styles from "./research-article.module.css";

export function FigureViewer({ figures, name, eager = false }: {
  figures: (ArticleFigure & { title?: string })[];
  name: string;
  eager?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const figure = figures[index];

  return (
    <div className={styles.viewer}>
      {figures.length > 1 && (
        <div className={styles.selector} role="group" aria-label={name}>
          {figures.map(({ label, title }, i) => (
            <button type="button" key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>
              {title}
            </button>
          ))}
        </div>
      )}
      <figure className="paper-figure">
        <a
          href={figure.src}
          className={styles.figureLink}
          aria-label={`Enlarge ${figure.label}. ${figure.alt}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (!dialog.current?.showModal) return;
            event.preventDefault();
            dialog.current.showModal();
          }}
        >
          <Image src={figure.src} width={figure.width} height={figure.height} alt={figure.alt}
            loading={eager ? "eager" : "lazy"} unoptimized />
          <Maximize2 size={16} aria-hidden="true" />
        </a>
        <figcaption aria-live="polite"><span>{figure.label}</span>{figure.caption}</figcaption>
      </figure>
      <dialog
        className={styles.reader}
        ref={dialog}
        aria-label={figures.length > 1 ? `${name}, ${figure.label}` : name}
        onClose={() => setZoom(1)}
      >
        <header>
          <strong>{figure.label}</strong>
          <button type="button" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(zoom - 0.5)}>
            <Minus size={17} />
          </button>
          <output>{zoom * 100}%</output>
          <button type="button" aria-label="Zoom in" disabled={zoom === 4} onClick={() => setZoom(zoom + 0.5)}>
            <Plus size={17} />
          </button>
          <a href={figure.src} target="_blank" rel="noreferrer" aria-label="Open original image">
            <ArrowUpRight size={18} />
          </a>
          <button type="button" aria-label="Close figure" onClick={() => dialog.current?.close()}>
            <X size={19} />
          </button>
        </header>
        <div tabIndex={0} role="region" aria-label="Zoomed figure">
          <Image src={figure.src} width={figure.width} height={figure.height} alt={figure.alt}
            style={{ width: `${zoom * 100}%`, maxHeight: `${zoom * 74}dvh` }} unoptimized />
        </div>
        <p>{figure.caption}</p>
      </dialog>
    </div>
  );
}
