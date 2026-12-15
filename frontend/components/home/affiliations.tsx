import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { InkMist } from "./ink";

// Each mark leads to the specific study, project or chapter behind it.
const organizations = [
  ["hcmut.png", "HCMUT", "Electrical & Electronic Engineering", "#ov-chapter-0", 54, 54],
  ["fpt-software.svg", "FPT Software", "Embedded internship", "#ov-chapter-1", 138, 56],
  ["mliot.png", "MLIoT Lab", "Wrist-based fall detection research", "/research/wrist-fall", 72, 72],
  ["openai.svg", "OpenAI", "Codex Hackathon · Estagent", "/work/estagent", 126, 34],
  ["silicon-labs.svg", "Silicon Labs", "IoT Challenge · PILLARS", "/work/pillars", 112, 58],
  ["vnpt.svg", "VNPT", "AI Hackathon · Minute", "/work/vnpt-meetmate", 48, 64],
  ["intel.svg", "Intel", "AI Global Impact Festival · AIMING", "/work/aiming", 97, 38],
] as const;

export function Affiliations() {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = strip.current!;
    const list = element.querySelector("ul")!;
    const size = new ResizeObserver(() => {
      element.style.setProperty("--lap", `${list.getBoundingClientRect().width / 38}s`);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-running", entry.isIntersecting);
    });
    size.observe(list);
    visibility.observe(element);
    return () => {
      visibility.disconnect();
      size.disconnect();
    };
  }, []);

  return (
    <section className="ov-affiliations" aria-labelledby="ov-affiliations-title">
      <InkMist />
      {/* Treat the white background and lettering cutouts as transparent in both themes. */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <filter id="mark-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.7 -2 -0.3 3 0" />
        </filter>
      </svg>
      <h3 id="ov-affiliations-title" className="ov-reveal">
        Built with universities and companies
      </h3>
      <div className="ov-marks ov-reveal" ref={strip}>
        <div className="ov-marks-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {organizations.map(([file, name, context, href, width, height]) => (
                <li key={file}>
                  <Link
                    href={href}
                    prefetch={false}
                    tabIndex={copy ? -1 : undefined}
                    title={context}
                    aria-label={`${name} · ${context}`}
                  >
                    <Image
                      src={`/portfolio/logos/${file}`}
                      alt={name}
                      width={width}
                      height={height}
                      className={
                        file === "mliot.png" || file === "fpt-software.svg" ? "ov-knockout" : undefined
                      }
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
