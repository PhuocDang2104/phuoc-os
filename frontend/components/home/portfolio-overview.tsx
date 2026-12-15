"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { profile } from "@/lib/portfolio";
import { achievementExhibits, type AwardItem } from "@/lib/awards";
import { overviewJourney, overviewMetrics } from "@/lib/overview";
import { useWorkstation } from "../shell";
import { Icon } from "../ui/icon";
import { ContactSection } from "./contact-section";
import { ProjectCarousel } from "./project-carousel";
import { AwardResult } from "../ui/award-result";
import { useCertificateRotation } from "../ui/use-certificate-rotation";
import { AchievementSparkles } from "./achievement-sparkles";
import { JourneyPhoto } from "./journey-photo";
import { MuseumCurtain } from "./museum-curtain";
import { Affiliations } from "./affiliations";
import { InkMist } from "./ink";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const techStack = [
  ["Python", "python"],
  ["C++", "cplusplus"],
  ["PyTorch", "pytorch"],
  ["LangGraph", "langgraph"],
  ["OpenCV", "opencv"],
  ["Docker", "docker"],
  ["TensorFlow", "tensorflow"],
  ["scikit-learn", "scikitlearn"],
  ["ONNX", "onnx"],
  ["FastAPI", "fastapi"],
  ["NumPy", "numpy"],
  ["spaCy", "spacy"],
  ["TensorRT", "nvidia"],
] as const;

const rankPattern = /(\b\d+(?:st|nd|rd|th)\b|\bTop \d+\b)/g;

export function OverviewIntro() {
  return (
    <section className="overview-intro" aria-labelledby="overview-promise">
      <div className="ov-intro-statement">
        <h2 id="overview-promise">
          <span>
            <span>I think. Therefore,</span>
          </span>{" "}
          <span>
            <span>I build machines that can.</span>
          </span>
        </h2>
      </div>
      <div className="ov-metrics" aria-label="Selected engineering highlights">
        {overviewMetrics.map((metric) => (
          <div className="ov-metric" key={metric.label}>
            <span className="sr-only">
              {metric.value}
              {metric.suffix}
            </span>
            <strong aria-hidden="true">
              <span className="ov-metric-value" data-target={metric.value}>
                {metric.value}
              </span>
              <span className="ov-metric-suffix">{metric.suffix}</span>
            </strong>
            <h3>{metric.label}</h3>
            <p>{metric.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CertificateDialog({ award, onClose }: { award: AwardItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const spin = useCertificateRotation();
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = originalOverflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="ov-dialog ov-dialog-certificate"
      aria-labelledby="ov-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ov-dialog-inner">
        <header className="ov-dialog-bar">
          <span>
            {award.photo ? "Award ceremony" : award.src ? "Certificate" : "Competition result"}
          </span>
          <button onClick={onClose} aria-label="Close details">
            <Icon name="close" size={20} />
          </button>
        </header>
        {award.src ? (
          <>
            <div
              className="ov-certificate-stage"
              {...spin.handlers}
              tabIndex={0}
              aria-label="Drag or use arrow keys to rotate the certificate"
              onKeyDown={(event) => {
                const offsets: Record<string, [number, number]> = {
                  ArrowLeft: [0, -15],
                  ArrowRight: [0, 15],
                  ArrowUp: [15, 0],
                  ArrowDown: [-15, 0],
                };
                if (offsets[event.key]) {
                  event.preventDefault();
                  const [x, y] = offsets[event.key];
                  spin.setRotation((old) => ({ x: old.x + x, y: old.y + y }));
                }
              }}
            >
              {/* Natural image dimensions preserve the original document ratio. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={award.src}
                alt={award.label}
                draggable={false}
                style={{
                  transform: `rotateX(${spin.rotation.x}deg) rotateY(${spin.rotation.y}deg)`,
                }}
              />
            </div>
            <div className="ov-certificate-info">
              <div>
                <h2 id="ov-dialog-title">{award.label}</h2>
                <p>{award.category}</p>
              </div>
              <button className="ov-link" onClick={() => spin.setRotation({ x: 0, y: 0 })}>
                Reset view <Icon name="scan" size={15} />
              </button>
              <a className="ov-link" href={award.pdf ?? award.src} target="_blank" rel="noreferrer">
                Original <Icon name="external" size={15} />
              </a>
              {award.evidence && (
                <a className="ov-link" href={award.evidence} target="_blank" rel="noreferrer">
                  Source <Icon name="external" size={15} />
                </a>
              )}
            </div>
            <p className="ov-certificate-hint">
              DRAG TO ROTATE · ARROW KEYS TO TURN · ESC TO CLOSE
            </p>
          </>
        ) : (
          <>
            <div className="ov-result-preview">
              <AwardResult award={award} />
            </div>
            <div className="ov-certificate-info">
              <div>
                <h2 id="ov-dialog-title">{award.label}</h2>
                <p>{award.category}</p>
              </div>
              {award.evidence && (
                <a className="ov-link" href={award.evidence} target="_blank" rel="noreferrer">
                  Result announcement <Icon name="external" size={15} />
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

export function PortfolioOverview() {
  const { reducedMotion } = useWorkstation();
  const root = useRef<HTMLDivElement>(null);
  const journey = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [selection, setSelection] = useState<AwardItem | null>(null);

  useEffect(() => {
    const element = root.current!;
    const reveals = Array.from(element.querySelectorAll<HTMLElement>(".ov-reveal"));
    if (reducedMotion) {
      reveals.forEach((node) => node.classList.remove("ov-pending"));
      return;
    }
    const observer = new IntersectionObserver(
      (changes) => {
        changes.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("ov-pending");
          entry.target.classList.add("ov-shown");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.045, rootMargin: "0px 0px -24px 0px" },
    );
    reveals.forEach((node) => {
      if (node.getBoundingClientRect().top > window.innerHeight) node.classList.add("ov-pending");
      observer.observe(node);
    });
    return () => {
      observer.disconnect();
      reveals.forEach((node) => node.classList.remove("ov-pending"));
    };
  }, [reducedMotion]);

  useEffect(() => {
    let frame = 0;
    let current = -1;
    const milestones = Array.from(journey.current!.querySelectorAll(".ov-chapter"));
    function update() {
      frame = 0;
      const track = journey.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const readingLine = window.innerHeight * 0.3;
        const progress = clamp((readingLine - rect.top) / rect.height);
        track.style.setProperty("--journey-progress", String(reducedMotion ? 1 : progress));
        let chapter = 0;
        milestones.forEach((node, index) => {
          if (node.getBoundingClientRect().top <= readingLine) chapter = index;
        });
        if (current !== chapter) {
          current = chapter;
          setActiveChapter(chapter);
        }
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion]);

  const chapter = overviewJourney[activeChapter];

  return (
    <div className="portfolio-overview" ref={root}>
      <section className="ov-about ov-section" id="overview-about" aria-labelledby="ov-about-title">
        <InkMist />
        <div className="ov-section-top ov-reveal">
          <span className="ov-kicker">01 / THE PERSON BEHIND THE WORK</span>
          <span className="ov-section-coordinate">ABOUT.MD</span>
        </div>
        <div className="ov-about-grid">
          <Image
            className="ov-about-portrait ov-reveal"
            src="/portfolio/portrait-cv.png"
            alt="Dang Nhu Phuoc"
            width={1254}
            height={1254}
            sizes="(max-width: 720px) 72vw, 340px"
          />
          <div className="ov-about-copy ov-reveal">
            <h2 id="ov-about-title" className="ov-reveal">
              Building AI for the real world.
            </h2>
            <p
              className="ov-about-lead ov-reveal"
              style={{ "--reveal-delay": "85ms" } as CSSProperties}
            >
              I’m Phuoc, an AI Engineer building models that interact with the physical world and
              understand human language.
            </p>
            <p>
              I develop computer vision and machine learning models for edge devices, and build
              AI agents that turn natural-language requests into actions.
            </p>
            <div
              className="ov-about-facts ov-reveal"
              style={{ "--reveal-delay": "170ms" } as CSSProperties}
            >
              <div>
                <span>FOUNDATION</span>
                <div className="ov-about-education">
                  <Image src="/portfolio/logos/hcmut.png" alt="" width={38} height={38} />
                  <div>
                    <strong>Electrical &amp; Electronic Engineering</strong>
                    <small>Ho Chi Minh City University of Technology</small>
                  </div>
                </div>
              </div>
              <div>
                <span>TECH STACK</span>
                <ul className="ov-tech-stack" aria-label="Tech stack">
                  {techStack.map(([name, icon]) => (
                    <li key={icon}>
                      <Image src={`/portfolio/tech/${icon}.svg`} alt="" width={16} height={16} />
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="ov-about-actions">
              <a
                className="ov-link ov-link-light"
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
              >
                Read my résumé <Icon name="external" size={16} />
              </a>
              <a className="ov-link" href="#overview-journey">
                Follow the journey <Icon name="arrow" size={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="ov-discipline-strip ov-reveal" aria-label="Engineering focus">
          <span>APPLIED AI</span>
          <i />
          <span>COMPUTER VISION</span>
          <i />
          <span>EMBEDDED SYSTEMS</span>
          <i />
          <span>RESEARCH</span>
        </div>
      </section>

      <ProjectCarousel />
      <Affiliations />

      <section
        className="ov-journey ov-section"
        id="overview-journey"
        aria-labelledby="ov-journey-title"
      >
        <InkMist />
        <div className="ov-section-top ov-reveal">
          <span className="ov-kicker">Experience journey</span>
        </div>
        <div className="ov-journey-layout">
          <div className="ov-journey-sticky">
            <h2 id="ov-journey-title" className="ov-reveal">
              From systems that run
              <br />
              <span>to models that learn.</span>
            </h2>
            <JourneyPhoto index={activeChapter} reducedMotion={reducedMotion} />
            <div className="ov-journey-preview" key={`preview-${chapter.label}`}>
              <p>{chapter.role}</p>
              <ul>
                {chapter.highlights.slice(0, 2).map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <nav className="ov-journey-index" aria-label="Experience chapters">
              {overviewJourney.map((item, index) => (
                <a
                  key={item.label}
                  href={`#ov-chapter-${index}`}
                  aria-current={activeChapter === index ? "step" : undefined}
                >
                  <span>{item.year}</span>
                  <i />
                  <strong>{item.label}</strong>
                </a>
              ))}
            </nav>
          </div>
          <div className="ov-journey-track" ref={journey}>
            <div className="ov-journey-line" aria-hidden="true">
              <i />
              <b />
            </div>
            {overviewJourney.map((chapter, index) => (
              <article
                className={`ov-chapter ov-reveal ${activeChapter >= index ? "ov-chapter-reached" : ""}`}
                id={`ov-chapter-${index}`}
                key={`${chapter.year}-${chapter.label}`}
              >
                <span className="ov-chapter-node" aria-hidden="true" />
                <div className="ov-chapter-year">
                  {chapter.year}
                  <span>{chapter.until ? `— ${chapter.until}` : chapter.label}</span>
                </div>
                <div className="ov-chapter-heading">
                  <Image
                    src={`/portfolio/logos/${chapter.logo}.png`}
                    alt={`${chapter.organization} logo`}
                    width={48}
                    height={48}
                  />
                  <div>
                    <h3>{chapter.organization}</h3>
                    <span>{chapter.role}</span>
                  </div>
                </div>
                <p>{chapter.text}</p>
                <figure
                  className="ov-journey-photo ov-chapter-photo"
                >
                  <Image src={chapter.image} alt={chapter.imageAlt} fill sizes="90vw" />
                </figure>
                <ul className="ov-chapter-highlights">
                  {chapter.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {"href" in chapter && (
                  <Link href={chapter.href} className="ov-link">
                    Read the project <Icon name="arrow" size={14} />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="ov-achievements"
        id="overview-achievements"
        aria-labelledby="ov-achievements-title"
      >
        <div
          className="ov-museum-scene"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || reducedMotion) return;
            const scene = event.currentTarget;
            const bounds = scene.getBoundingClientRect();
            const exhibits = [...scene.querySelectorAll<HTMLElement>(".ov-exhibit")];
            const exhibit = (event.target as Element).closest(".ov-exhibit") ?? exhibits[0];
            const image = exhibit?.querySelector("img");
            const imageBounds = image?.getBoundingClientRect();
            scene.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
            scene.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
            if (image && imageBounds && image.naturalWidth) {
              const ratio = image.naturalWidth / image.naturalHeight;
              const width = Math.min(imageBounds.width, imageBounds.height * ratio);
              const height = Math.min(imageBounds.height, imageBounds.width / ratio);
              scene.style.setProperty("--light-radius-x", `${width * 0.62}px`);
              scene.style.setProperty("--light-radius-y", `${height * 0.68}px`);
            }
            for (const item of exhibits) {
              const box = item.getBoundingClientRect();
              const x = (box.left + box.width / 2 - event.clientX) * 0.07;
              const y = (box.top + box.height / 2 - event.clientY) * 0.07;
              item.style.setProperty("--exhibit-shadow-x", `${Math.max(-25, Math.min(25, x))}px`);
              item.style.setProperty("--exhibit-shadow-y", `${Math.max(-18, Math.min(22, y))}px`);
            }
            const heading = scene.querySelector("#ov-achievements-title")?.getBoundingClientRect();
            if (heading) {
              const shadowX = (heading.left + heading.width / 2 - event.clientX) * 0.07;
              const shadowY = (heading.top + heading.height / 2 - event.clientY) * 0.08;
              scene.style.setProperty("--shadow-x", `${Math.max(-38, Math.min(38, shadowX))}px`);
              scene.style.setProperty("--shadow-y", `${Math.max(-24, Math.min(30, shadowY))}px`);
            }
            scene.dataset.lit = "true";
          }}
          onPointerLeave={(event) => {
            delete event.currentTarget.dataset.lit;
          }}
        >
          <MuseumCurtain reducedMotion={reducedMotion} />
          <div className="ov-museum-lamp" aria-hidden="true" />
          <AchievementSparkles />
          <div className="ov-section ov-museum-heading ov-reveal">
            <h2 id="ov-achievements-title">The Achievement Room</h2>
            <Link href="/awards" className="ov-link">
              Awards archive <Icon name="external" size={16} />
            </Link>
          </div>
          <div className="ov-museum" role="group" aria-label="Certificate exhibition">
            {achievementExhibits.map((award, index) => (
              <button
                key={award.id}
                className="ov-exhibit ov-reveal"
                onClick={() => setSelection(award)}
                aria-label={`Inspect ${award.label}`}
                style={
                  {
                    "--exhibit-rotation": `${index % 2 ? 0.65 : -0.65}deg`,
                    "--reveal-delay": `${(index % 3) * 85}ms`,
                  } as CSSProperties
                }
              >
                <span className="ov-exhibit-image">
                  {award.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={award.src} alt="" loading="lazy" draggable={false} />
                  ) : (
                    <AwardResult award={award} />
                  )}
                </span>
                <span className="ov-exhibit-caption">
                  <strong>{award.label}</strong>
                  <span>
                    {award.category.split(rankPattern).map((part, index) =>
                      index % 2 === 1 ? <b key={index}>{part}</b> : part,
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
      {selection && <CertificateDialog award={selection} onClose={() => setSelection(null)} />}
    </div>
  );
}
