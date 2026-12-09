"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { overviewProjects } from "@/lib/overview";
import { useWorkstation } from "../shell";
import { Icon } from "../ui/icon";

const count = overviewProjects.length;
const edge = 2;
const slides = [
  ...overviewProjects.slice(-edge),
  ...overviewProjects,
  ...overviewProjects.slice(0, edge),
];
const realIndex = (index: number) => (index - edge + count) % count;

function slideIndex(deck: HTMLDivElement) {
  const center = deck.scrollLeft + deck.clientWidth / 2;
  let index = 0;
  let distance = Infinity;
  for (const [i, child] of Array.from(deck.children).entries()) {
    const slide = child as HTMLElement;
    const offset = Math.abs(center - slide.offsetLeft - slide.offsetWidth / 2);
    if (offset < distance) {
      index = i;
      distance = offset;
    }
  }
  return index;
}

function slideOffset(deck: HTMLDivElement, index: number) {
  const slide = deck.children[index] as HTMLElement;
  return slide.offsetLeft - (deck.clientWidth - slide.offsetWidth) / 2;
}

export function ProjectCarousel() {
  const { reducedMotion } = useWorkstation();
  const deck = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const resumeAfter = useRef(0);
  const animation = useRef(0);
  const moving = useRef(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useLayoutEffect(() => {
    const element = deck.current!;
    element.dataset.ready = "true";
    element.scrollLeft = slideOffset(element, edge);
  }, []);

  const stopMotion = useCallback((element: HTMLDivElement) => {
    cancelAnimationFrame(animation.current);
    moving.current = false;
    delete element.dataset.coasting;
  }, []);

  const settle = useCallback(
    (element: HTMLDivElement, index: number) => {
      element.scrollLeft = slideOffset(element, realIndex(index) + edge);
      setActive(realIndex(index));
      stopMotion(element);
    },
    [stopMotion],
  );

  const glide = useCallback(
    (element: HTMLDivElement, index: number, instant: boolean) => {
      stopMotion(element);
      const from = element.scrollLeft;
      const to = slideOffset(element, index);
      if (instant || Math.abs(to - from) < 2) {
        settle(element, index);
        return;
      }
      moving.current = true;
      element.dataset.coasting = "true";
      const duration = Math.min(820, 340 + Math.sqrt(Math.abs(to - from)) * 12);
      const start = performance.now();
      function tick(now: number) {
        const fraction = Math.min((now - start) / duration, 1);
        const ease = 1 - (1 - fraction) ** 4;
        element.scrollLeft = from + (to - from) * ease;
        if (fraction < 1) animation.current = requestAnimationFrame(tick);
        else settle(element, index);
      }
      animation.current = requestAnimationFrame(tick);
    },
    [settle, stopMotion],
  );

  useEffect(() => {
    const element = deck.current!;
    let settled: ReturnType<typeof setTimeout>;
    let current = 0;
    function onScroll() {
      const index = realIndex(slideIndex(element));
      if (index !== current) {
        current = index;
        setActive(index);
      }
      clearTimeout(settled);
      settled = setTimeout(() => {
        if (drag.current || moving.current) return;
        const index = slideIndex(element);
        if (index < edge || index >= count + edge) {
          element.scrollLeft = slideOffset(element, realIndex(index) + edge);
        }
      }, 160);
    }
    const resize = new ResizeObserver(() => {
      stopMotion(element);
      element.scrollLeft = slideOffset(element, current + edge);
    });
    resize.observe(element);
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stopMotion(element);
      clearTimeout(settled);
      resize.disconnect();
      element.removeEventListener("scroll", onScroll);
    };
  }, [stopMotion]);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const element = deck.current!;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.intersectionRatio < 0.4) return;
        timer = setInterval(() => {
          if (
            document.hidden ||
            drag.current ||
            moving.current ||
            performance.now() < resumeAfter.current ||
            element.parentElement?.querySelector(":focus-visible") ||
            document.querySelector("dialog[open]")
          )
            return;
          glide(element, Math.min(slides.length - 1, slideIndex(element) + 1), false);
        }, 3000);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [glide, paused, reducedMotion]);

  function step(direction: number) {
    const element = deck.current!;
    resumeAfter.current = performance.now() + 3000;
    glide(
      element,
      Math.max(0, Math.min(slides.length - 1, slideIndex(element) + direction)),
      reducedMotion,
    );
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (moving.current) stopMotion(event.currentTarget);
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      left: event.currentTarget.scrollLeft,
      moved: false,
    };
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = event.clientX - start.x;
    if (!start.moved && Math.abs(delta) < 7) return;
    const element = event.currentTarget;
    if (!start.moved) {
      start.moved = true;
      element.setPointerCapture(event.pointerId);
      element.dataset.dragging = "true";
    }
    element.scrollLeft = start.left - delta;
  }
  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!start.moved) return;
    const element = event.currentTarget;
    suppressClick.current = true;
    resumeAfter.current = performance.now() + 3000;
    const nearest = slideIndex(element);
    glide(element, nearest, reducedMotion);
    delete element.dataset.dragging;
  }

  return (
    <section className="ov-projects" id="overview-projects" aria-labelledby="ov-projects-title">
      <div className="ov-project-heading ov-section ov-reveal">
        <h2 id="ov-projects-title">Selected Projects</h2>
        <Link className="ov-link" href="/work">
          All work <Icon name="external" size={15} />
        </Link>
      </div>
      <div className="ov-project-carousel ov-reveal ov-reveal-image">
        <div
          className="ov-project-deck"
          ref={deck}
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected projects"
          tabIndex={0}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerEnd}
          onPointerCancel={pointerEnd}
          onLostPointerCapture={pointerEnd}
          onPointerLeave={(event) => {
            if (!drag.current?.moved) pointerEnd(event);
          }}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (!suppressClick.current || event.detail === 0) return;
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            step(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          {slides.map((project, index) => {
            const clone = index < edge || index >= count + edge;
            const centered = realIndex(index) === active;
            return (
              <article
                className="ov-project-slide"
                data-centered={centered}
                data-clone={clone || undefined}
                key={index}
                aria-hidden={clone || undefined}
              >
                <Link
                  href={project.href}
                  tabIndex={clone ? -1 : undefined}
                  draggable={false}
                  aria-label={`Explore ${project.title}`}
                  prefetch={false}
                >
                  <div className={`ov-project-image ov-project-image-${project.id}`}>
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(max-width: 720px) 82vw, 65vw"
                      draggable={false}
                    />
                    {project.id === "pillars" && (
                      <div className="ov-project-pillars-copy" aria-hidden="true">
                        <strong>PILLARS</strong>
                        <p>Wearable sensing and edge inference</p>
                      </div>
                    )}
                    <span className="ov-project-launch">
                      <Icon name="external" size={21} />
                    </span>
                  </div>
                  <h3>{project.title}</h3>
                </Link>
              </article>
            );
          })}
        </div>
        <div className="ov-carousel-controls">
          <button onClick={() => step(-1)} aria-label="Previous project">
            <Icon name="previous" size={19} />
          </button>
          <div className="ov-project-steps" aria-label="Choose a project">
            {overviewProjects.map((project, index) => (
              <button
                key={project.id}
                aria-label={`Show ${project.title}`}
                aria-pressed={index === active}
                onClick={() => glide(deck.current!, index + edge, reducedMotion)}
              >
                <span />
              </button>
            ))}
          </div>
          <button onClick={() => step(1)} aria-label="Next project">
            <Icon name="next" size={19} />
          </button>
          {!reducedMotion && (
            <button
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Play carousel" : "Pause carousel"}
            >
              <Icon name={paused ? "play" : "pause"} size={15} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
