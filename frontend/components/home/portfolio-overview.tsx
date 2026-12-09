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

const clamp = (value: number) => Math.max(0, Math.min(1, value));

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
        <div className="ov-section-top ov-reveal">
          <span className="ov-kicker">01 / THE PERSON BEHIND THE WORK</span>
          <span className="ov-section-coordinate">ABOUT.MD</span>
        </div>
        <div className="ov-about-grid">
          <div className="ov-about-portrait ov-reveal ov-reveal-image">
            <div className="ov-portrait-frame">
              <Image
                src={profile.portrait}
                alt="Dang Nhu Phuoc"
                width={480}
                height={480}
                sizes="(max-width: 720px) 75vw, 340px"
              />
              <span className="ov-portrait-cross ov-portrait-cross-a" />
              <span className="ov-portrait-cross ov-portrait-cross-b" />
            </div>
            <div className="ov-portrait-caption">
              <span>
                <i /> OPEN TO OPPORTUNITIES
              </span>
              <span>HCMC / VN</span>
            </div>
          </div>
          <div className="ov-about-copy ov-reveal">
            <h2 id="ov-about-title" className="ov-reveal">
              Curiosity in.
              <br />
              <span>Intelligence out.</span>
            </h2>
            <p
              className="ov-about-lead ov-reveal"
              style={{ "--reveal-delay": "85ms" } as CSSProperties}
            >
              I’m Phuoc, an AI &amp; Embedded Engineer connecting models with the physical world.
            </p>
            <p>
              My work moves between machine learning, computer vision and hardware. I like
              understanding the full system — the data it learns from, the decisions it makes and
              the device it eventually runs on.
            </p>
            <div
              className="ov-about-facts ov-reveal"
              style={{ "--reveal-delay": "170ms" } as CSSProperties}
            >
              <div>
                <span>FOUNDATION</span>
                <strong>Electrical &amp; Electronic Engineering</strong>
                <small>Ho Chi Minh City University of Technology</small>
              </div>
              <div>
                <span>CURRENT RESEARCH</span>
                <strong>Wearable sensing and depth completion</strong>
                <small>Explainable, efficient intelligence</small>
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

      <section
        className="ov-journey ov-section"
        id="overview-journey"
        aria-labelledby="ov-journey-title"
      >
        <div className="ov-section-top ov-reveal">
          <span className="ov-kicker">Experience journey</span>
        </div>
        <div className="ov-journey-layout">
          <div className="ov-journey-sticky">
            <h2 id="ov-journey-title" className="ov-reveal">
              From embedded systems
              <br />
              <span>to applied AI.</span>
            </h2>
            <figure
              className="ov-journey-photo"
              key={chapter.label}
              data-organization={chapter.logo}
            >
              <Image
                src={chapter.image}
                alt={chapter.imageAlt}
                fill
                sizes="(max-width: 720px) 90vw, 540px"
              />
              <figcaption>
                {chapter.organization} <span>{chapter.year}</span>
              </figcaption>
            </figure>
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
                  data-organization={chapter.logo}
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
            scene.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
            scene.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
            scene.dataset.lit = "true";
          }}
          onPointerLeave={(event) => {
            delete event.currentTarget.dataset.lit;
          }}
        >
          <div className="ov-museum-aurora" aria-hidden="true" />
          <AchievementSparkles />
          <div className="ov-museum-lamp" aria-hidden="true" />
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
                  <span>{award.category}</span>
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
