"use client";

import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { Desktop } from "../desktop/desktop";
import { useWorkstation } from "../shell";
import { OverviewIntro, PortfolioOverview } from "./portfolio-overview";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** Native scroll is the only timeline. The city and its windows remain mounted. */
export function HomeExperience() {
  const { reducedMotion } = useWorkstation();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const focusIntro = useRef(false);

  useEffect(() => {
    const root = track.current!;
    const screen = stage.current!;
    const workspace = desk.current!;
    const bridge = portal.current!;
    const intro = bridge.querySelector<HTMLElement>(".overview-intro")!;
    const heading = intro.querySelector<HTMLElement>(".ov-intro-statement")!;
    const lines = Array.from(heading.querySelectorAll<HTMLElement>("h2 > span > span"));
    const metrics = Array.from(intro.querySelectorAll<HTMLElement>(".ov-metric"));
    const counts = metrics.map((metric) => {
      const number = metric.querySelector<HTMLElement>("[data-target]")!;
      return { number, target: Number(number.dataset.target), start: null as number | null };
    });
    const mobile = matchMedia("(max-width: 1199px), (max-height: 650px)");
    let frame = 0;
    let countFrame = 0;
    let heroActive: boolean | undefined;
    let sceneActive: boolean | undefined;

    const countUp = (now: number) => {
      countFrame = 0;
      let running = false;
      counts.forEach(({ number, target, start }) => {
        if (start === null) return;
        const progress = clamp((now - start) / 1650);
        const value = String(Math.floor(target * (1 - (1 - progress) ** 2)));
        if (number.textContent !== value) number.textContent = value;
        running ||= progress < 1;
      });
      if (running) countFrame = requestAnimationFrame(countUp);
    };

    const updateIntro = (progress: number) => {
      const drift = 1 - smooth(clamp((progress - 0.62) / 0.26));
      const x = (intro.clientWidth - heading.offsetWidth) / 2;
      const y = (intro.clientHeight - heading.offsetHeight) / 2 - heading.offsetTop;
      intro.style.setProperty("--tagline-x", `${x * drift}px`);
      intro.style.setProperty("--tagline-y", `${y * drift}px`);
      lines.forEach((line) => {
        line.style.setProperty(
          "--line-x",
          `${((heading.offsetWidth - line.offsetWidth) / 2) * drift}px`,
        );
      });
      intro.style.setProperty("--tagline-reveal", String(smooth(clamp((progress - 0.41) / 0.17))));
      metrics.forEach((metric, index) => {
        const reveal = clamp((progress - 0.69 - index * 0.022) / 0.22);
        metric.style.setProperty("--metric-reveal", String(smooth(reveal)));
        const count = counts[index];
        if (reducedMotion) count.number.textContent = String(count.target);
        else if (reveal < 0.04) {
          count.start = null;
          count.number.textContent = "0";
        } else if (count.start === null && reveal >= 0.2) {
          count.start = performance.now();
          if (!countFrame) countFrame = requestAnimationFrame(countUp);
        }
      });
    };

    const publish = (hero: boolean, scene: boolean) => {
      if (hero !== heroActive) {
        heroActive = hero;
        document.documentElement.dataset.heroActive = String(hero);
        window.dispatchEvent(
          new CustomEvent("phuoc:hero-visibility", { detail: { active: hero } }),
        );
      }
      if (scene !== sceneActive) {
        sceneActive = scene;
        document.documentElement.dataset.sceneActive = String(scene);
        window.dispatchEvent(
          new CustomEvent("phuoc:scene-visibility", { detail: { active: scene } }),
        );
      }
    };

    const measure = () => {
      frame = 0;
      const simple = mobile.matches || reducedMotion;
      root.dataset.scrollReady = String(!simple);
      const bounds = root.getBoundingClientRect();
      const header = document.querySelector(".topbar")?.getBoundingClientRect().height ?? 38;
      const height = screen.clientHeight;
      const distance = Math.max(1, root.offsetHeight - height);
      const progress = simple ? 0 : clamp((header - bounds.top) / distance);

      if (simple) {
        const introTop = intro.getBoundingClientRect().top;
        updateIntro(
          reducedMotion ? 1 : 0.41 + clamp((innerHeight - introTop) / (innerHeight * 0.68)) * 0.59,
        );
        workspace.inert = false;
        bridge.inert = false;
        bridge.removeAttribute("aria-hidden");
        if (focusIntro.current) {
          bridge.focus({ preventScroll: true });
          focusIntro.current = false;
        }
        const city = workspace.querySelector(".spatial-experience")?.getBoundingClientRect();
        const visible = !!city && city.bottom > header + 120 && city.top < innerHeight;
        publish(visible, visible);
        return;
      }

      // A lavender rim closes around the dark aperture as it fills the viewport.
      const aperture = smooth(clamp((progress - 0.05) / 0.52));
      const radius = Math.hypot(screen.clientWidth * 0.54, height * 0.91) * 1.025 * aperture;
      root.style.setProperty("--portal-radius", `${radius.toFixed(2)}px`);
      root.style.setProperty("--portal-rim", `${(Math.sin(aperture * Math.PI) * 14).toFixed(2)}px`);
      root.style.setProperty("--desk-scale", String(1 - smooth(progress) * 0.035));
      root.style.setProperty("--desk-lift", `${-smooth(progress) * 22}px`);
      root.style.setProperty("--intro-opacity", String(smooth(clamp((progress - 0.52) / 0.27))));
      updateIntro(progress);
      root.style.setProperty("--cue-opacity", String(1 - clamp(progress * 7)));
      root.dataset.progress = progress.toFixed(3);
      workspace.inert = progress > 0.28;
      bridge.inert = progress < 0.72;
      if (progress < 0.44) bridge.setAttribute("aria-hidden", "true");
      else bridge.removeAttribute("aria-hidden");
      if (progress >= 0.72 && focusIntro.current) {
        bridge.focus({ preventScroll: true });
        focusIntro.current = false;
      }
      publish(progress < 0.28 && bounds.bottom > header, progress < 0.6 && bounds.bottom > header);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const returnToDesk = () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    resize.observe(screen);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("phuoc:scene-mounted", schedule);
    window.addEventListener("phuoc:show-desktop", returnToDesk);
    mobile.addEventListener("change", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(countFrame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("phuoc:scene-mounted", schedule);
      window.removeEventListener("phuoc:show-desktop", returnToDesk);
      mobile.removeEventListener("change", schedule);
      workspace.inert = false;
      bridge.inert = false;
      publish(false, false);
    };
  }, [reducedMotion]);

  function explore(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!track.current || !stage.current || !portal.current) return;
    event.preventDefault();
    const top =
      track.current.dataset.scrollReady === "true"
        ? track.current.offsetTop +
          track.current.offsetHeight -
          stage.current.offsetHeight -
          (document.querySelector(".topbar")?.clientHeight ?? 38)
        : portal.current.getBoundingClientRect().top + scrollY - 60;
    focusIntro.current = true;
    window.scrollTo({ top, behavior: reducedMotion ? "instant" : "smooth" });
  }

  return (
    <main className="home-experience" id="main" tabIndex={-1}>
      <div className="home-hero-track" ref={track}>
        <div className="home-hero-stage" ref={stage}>
          <div className="home-desktop-wrap" ref={desk}>
            <Desktop />
            <a className="home-scroll-cue" href="#overview" onClick={explore}>
              <span>Beyond the workspace</span>
              <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="home-portal-rim" aria-hidden="true" />
          <div className="home-portal" id="overview" ref={portal} tabIndex={-1}>
            <div className="home-portal-grid" aria-hidden="true" />
            <div className="home-portal-content">
              <OverviewIntro />
            </div>
          </div>
        </div>
      </div>
      <PortfolioOverview />
    </main>
  );
}
