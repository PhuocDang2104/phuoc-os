type ChatSource = { label: string; href: string };
export type MiloFigure = { label: string; caption: string; src: string };
export type ChatLine = {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
  sources?: ChatSource[];
  figures?: MiloFigure[];
  fallback?: boolean;
};

const configured = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
// Migrate the retired production endpoint while older Vercel environments
// still point at VNPT. Custom API hosts and the Docker /api proxy stay intact.
const base = configured === "https://phuoc-os.14-225-168-28.sslip.io/api"
  ? "https://phuoc-os.34-87-189-25.sslip.io"
  : configured || (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "");

export async function checkMiloConnection(signal?: AbortSignal): Promise<boolean> {
  if (!base) return false;
  try {
    const response = await fetch(`${base}/ai/status`, { signal, cache: "no-store" });
    if (!response.ok) return false;
    const status = (await response.json()) as { ready?: boolean };
    return status.ready === true;
  } catch {
    return false;
  }
}

export async function askMilo(messages: ChatLine[], path: string): Promise<ChatLine> {
  if (!base) throw new Error("Add NEXT_PUBLIC_API_URL to connect Milo to the backend.");
  const active = Array.from(document.querySelectorAll("article section[id]"))
    .filter((element) => element.getBoundingClientRect().top <= window.innerHeight * 0.4)
    .at(-1);
  let response: Response;
  try {
    response = await fetch(`${base}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        section: active?.id,
        messages: messages
          .filter((message) => !message.error)
          .slice(-12)
          .map(({ role, content }) => ({ role, content: content.slice(0, 1800) })),
      }),
    });
  } catch {
    throw new Error("Milo cannot reach the API yet. Check the backend connection.");
  }
  if (response.status === 503)
    throw new Error("Milo is waiting for a Groq API key on the backend.");
  if (response.status === 429)
    throw new Error("Milo is taking a short break. Please try again soon.");
  if (!response.ok) throw new Error("Milo could not answer just now. Please try again.");
  const data = (await response.json()) as { reply?: unknown; sources?: unknown; figures?: unknown; fallback?: boolean };
  if (typeof data.reply !== "string" || !data.reply.trim())
    throw new Error("Milo received an empty answer. Please try again.");
  const sources = Array.isArray(data.sources)
    ? data.sources
        .filter(
          (item): item is ChatSource =>
            typeof item?.label === "string" &&
            typeof item.href === "string" &&
            /^\/(?![\\/])/.test(item.href),
        )
        .slice(0, 3)
    : [];
  const figures = Array.isArray(data.figures)
    ? data.figures
        .filter(
          (item): item is MiloFigure =>
            typeof item?.label === "string" &&
            typeof item.caption === "string" &&
            typeof item.src === "string" &&
            /^\/portfolio\/(?:research|projects)\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpg)$/.test(item.src),
        )
        .slice(0, 2)
    : [];
  return { role: "assistant", content: data.reply.trim(), sources, figures, fallback: data.fallback };
}
