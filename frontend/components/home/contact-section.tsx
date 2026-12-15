"use client";

import { ArrowUp, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { profile } from "@/lib/portfolio";
import { ContactInk } from "./ink";

export function ContactSection() {
  return (
    <section
      className="ov-contact"
      id="overview-contact"
      aria-labelledby="ov-contact-title"
    >
      <ContactInk />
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
