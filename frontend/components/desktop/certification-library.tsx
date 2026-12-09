import Link from "next/link";
import { awards } from "@/lib/awards";
import { Icon } from "../ui/icon";

type Certificate = { title: string; image: string; pdf?: string; note?: string };
const folder = "/portfolio/certifications";
const professionalCertificates: Certificate[] = [
  {
    title: "IELTS Academic · Overall Band 6.5",
    image: `${folder}/ielts-academic-6-5.webp`,
    note: "April 2023 · Personal details redacted",
  },
  {
    title: "Full Stack Generative and Agentic AI with Python",
    image: `${folder}/generative-agentic-ai-cert.webp`,
    pdf: `${folder}/generative-agentic-ai-cert.pdf`,
  },
  {
    title: "100 Days of Code: Python Pro Bootcamp",
    image: `${folder}/udemy-python-pro-cert.webp`,
    pdf: `${folder}/udemy-python-pro-cert.pdf`,
  },
];

const achievementCertificates: Certificate[] = [
  ...awards.flatMap((award) =>
    award.src && !award.photo
      ? [
          {
            title: award.label,
            image: award.src,
            pdf: award.id === "intel-2025" ? "/portfolio/awards/intel-certi.pdf" : undefined,
          },
        ]
      : [],
  ),
  { title: "DENSO Hackathon", image: "/portfolio/awards/denso-certi.png" },
  { title: "RMIT Hackathon", image: "/portfolio/awards/rmit-certi.jpg" },
  { title: "FPT IoT Challenge 2025 · Top 20", image: `${folder}/fpt-2025-finalist.jpg` },
  ...Array.from({ length: 4 }, (_, index) => ({
    title: `HumanLog 2025 · Document ${index + 1}`,
    image: `${folder}/humanlog-${index + 1}.jpg`,
  })),
];

const groups = [
  {
    id: "professional-cert",
    title: "Professional Cert",
    icon: "file",
    certificates: professionalCertificates,
  },
  {
    id: "achievements-award",
    title: "Achievements Award",
    icon: "award",
    certificates: achievementCertificates,
  },
];

export function CertificationLibrary() {
  return (
    <div className="content-pad certificate-library">
      {groups.map(({ id, title, icon, certificates }) => (
        <section className="certificate-library-group" key={id} aria-labelledby={id}>
          <h2 id={id}>
            <Icon name={icon} size={17} />
            {title}
          </h2>
          <div className="certificate-library-grid">
            {certificates.map(({ title, image, pdf, note }) => (
              <article key={image} className="certificate-library-item">
                <a
                  href={image}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open image for ${title}`}
                >
                  {/* Link directly to the full-resolution document. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="" loading="lazy" />
                </a>
                <h3>{title}</h3>
                {note && <p className="certificate-library-note">{note}</p>}
                {pdf && (
                  <a className="text-link" href={pdf} target="_blank" rel="noreferrer">
                    <Icon name="file" size={13} /> Original PDF <Icon name="external" size={12} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
      <Link href="/awards" className="text-link">
        Awards archive <Icon name="external" size={14} />
      </Link>
    </div>
  );
}
