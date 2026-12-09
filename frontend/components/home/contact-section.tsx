"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { profile } from "@/lib/portfolio";
import { useWorkstation } from "../shell";

export function ContactSection() {
  const { reducedMotion } = useWorkstation();
  const section = useRef<HTMLElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const element = section.current!;
    const glow = light.current!;
    let frame = 0;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    function tick() {
      frame = 0;
      x += (targetX - x) * 0.13;
      y += (targetY - y) * 0.13;
      glow.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (Math.hypot(targetX - x, targetY - y) > 0.6) frame = requestAnimationFrame(tick);
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = element.getBoundingClientRect();
      targetX = event.clientX - rect.left - rect.width / 2;
      targetY = event.clientY - rect.top - rect.height / 2;
      element.dataset.pointerLight = "true";
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function leave() {
      delete element.dataset.pointerLight;
    }
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.contactVisible = String(entry.isIntersecting);
    });
    observer.observe(element);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      delete element.dataset.pointerLight;
    };
  }, [reducedMotion]);

  return (
    <section
      className="ov-contact"
      id="overview-contact"
      ref={section}
      aria-labelledby="ov-contact-title"
    >
      <div className="ov-contact-atmosphere" aria-hidden="true">
        <div className="ov-contact-flow" />
        <div className="ov-contact-flow ov-contact-flow-secondary" />
        <div ref={light} className="ov-contact-pointer" />
      </div>
      <div className="ov-contact-content ov-section">
        <span className="ov-contact-kicker ov-reveal">Get in touch</span>
        <h2 id="ov-contact-title" className="ov-reveal">
          Let’s build <span>applied AI</span> together
        </h2>
        <p className="ov-contact-description ov-reveal">
          Open to AI and machine learning roles in applied research and engineering. Based in Ho Chi
          Minh City, Vietnam.
        </p>
        <div className="ov-contact-action-row ov-reveal">
          <a href={`mailto:${profile.email}`} className="ov-contact-email">
            <Mail size={23} aria-hidden="true" /> <span>{profile.email}</span>
          </a>
        </div>
        <div className="ov-contact-links ov-reveal">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <Github size={22} aria-hidden="true" />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <Linkedin size={22} aria-hidden="true" />
          </a>
          <span className="ov-contact-location">
            <MapPin size={17} aria-hidden="true" /> Ho Chi Minh City, VN
          </span>
        </div>
      </div>
      <footer className="ov-footer ov-section">
        <span>© 2026 Dang Nhu Phuoc</span>
        <a href="#main">
          Back to the workspace <ArrowUp size={14} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
