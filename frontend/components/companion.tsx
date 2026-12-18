"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import dynamic from "next/dynamic";
import { MessageCircle, RotateCcw } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useWorkstation } from "./shell";
import { Icon } from "./ui/icon";
import { CatArt } from "./milo/cat-art";
import { useCatMotion } from "./milo/use-cat-motion";
import { askMilo, checkMiloConnection, type ChatLine } from "@/lib/milo-chat";

const MiloAnswer = dynamic(() => import("./milo/answer"));
const suggestions = [
  "What are Phước’s research interests?",
  "Explain JetODE’s surface equation",
  "How does the wrist model detect falls?",
];
const guideHints = {
  "overview-projects": {
    text: "Drag the projects to browse. Open any slide to read how it was built.",
    href: "/work",
    label: "Browse Work",
  },
  "overview-journey": {
    text: "Scroll the timeline to see each chapter. Curious about the research?",
    href: "/research",
    label: "Visit Research",
  },
  "overview-achievements": {
    text: "Move your light across the wall. Click a certificate for a closer look.",
    href: "/awards",
    label: "View Awards",
  },
  "overview-contact": {
    text: "Looking for a résumé or the quickest way to reach Phuoc?",
    href: "/#overview-contact",
    label: "Contact details",
  },
};
const defaultHint = {
  text: "Need a hand finding a project, paper, or résumé?",
  href: "/work",
  label: "Browse Work",
};
const subscribeHero = (callback: () => void) => {
  window.addEventListener("phuoc:hero-visibility", callback);
  return () => window.removeEventListener("phuoc:hero-visibility", callback);
};
const heroSnapshot = () => document.documentElement.dataset.heroActive !== "false";
const serverHeroSnapshot = () => true;

export function Companion() {
  const { openApp, reducedMotion, windows } = useWorkstation();
  const pathname = usePathname(),
    router = useRouter();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [guideHint, setGuideHint] = useState<typeof defaultHint | null>(null);
  const skipHint = useRef(false);
  const [connection, setConnection] = useState<"checking" | "ready" | "offline">("checking");
  const heroVisible = useSyncExternalStore(subscribeHero, heroSnapshot, serverHeroSnapshot);
  const docked = pathname !== "/" || !heroVisible;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const gallery = pathname === "/" && windows.some((w) => w.id === "gallery" && !w.minimized);
  const { body, action, speech } = useCatMotion({
    reducedMotion,
    paused: open,
    context: `${pathname}:${gallery}`,
    docked,
  });

  function show() {
    setGuideHint(null);
    returnFocus.current = document.activeElement as HTMLElement;
    setOpen(true);
  }
  useEffect(() => {
    const listener = () => {
      setGuideHint(null);
      returnFocus.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    window.addEventListener("milo:chat", listener);
    return () => window.removeEventListener("milo:chat", listener);
  }, []);
  useEffect(() => {
    if (pathname !== "/" || !docked || open || skipHint.current) return;
    let next: ReturnType<typeof setTimeout>;
    let hide: ReturnType<typeof setTimeout>;
    function remind() {
      if (skipHint.current) return;
      if (!document.hidden && !document.querySelector("dialog[open]")) {
        const hint = Object.entries(guideHints).find(([id]) => {
          const bounds = document.getElementById(id)?.getBoundingClientRect();
          return bounds && bounds.top <= innerHeight * 0.65 && bounds.bottom >= innerHeight * 0.45;
        })?.[1];
        setGuideHint(hint ?? defaultHint);
        hide = setTimeout(() => setGuideHint(null), 12500);
      }
      next = setTimeout(remind, 36000);
    }
    next = setTimeout(remind, 9000);
    return () => {
      clearTimeout(next);
      clearTimeout(hide);
    };
  }, [docked, open, pathname]);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    checkMiloConnection(controller.signal).then((ready) => {
      if (!controller.signal.aborted) setConnection(ready ? "ready" : "offline");
    });
    return () => controller.abort();
  }, [open]);
  useEffect(() => {
    const log = transcript.current;
    if (!open || !log) return;
    const question = log.querySelectorAll<HTMLElement>(".milo-message.user");
    const last = question.item(question.length - 1);
    log.scrollTo({
      top: last ? last.offsetTop - 14 : 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }, [open, messages, busy, reducedMotion]);
  useLayoutEffect(() => {
    if (!open) return;
    const element = dialog.current!;
    element.showModal();
    input.current?.focus();
    return () => {
      element.close();
      requestAnimationFrame(() => {
        if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
      });
    };
  }, [open]);

  function navigate(run: () => void) {
    run();
    setOpen(false);
  }
  async function send(value = prompt) {
    const content = value.trim();
    if (!content || busy) return;
    setPrompt("");
    const next: ChatLine[] = [...messages.filter((line) => !line.error), { role: "user", content }];
    setMessages(next);
    setBusy(true);
    try {
      const reply = await askMilo(next, pathname);
      setMessages((current) => [...current, reply]);
      setConnection("ready");
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: (error as Error).message, error: true },
      ]);
      setConnection("offline");
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }
  function dragStart(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || docked) return;
    suppressClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragMove(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    if (!start.moved && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) {
      start.moved = true;
      suppressClick.current = true;
      window.dispatchEvent(
        new CustomEvent("milo:drag-start", { detail: { x: start.x, y: start.y } }),
      );
    }
    if (start.moved)
      window.dispatchEvent(
        new CustomEvent("milo:drag-move", { detail: { x: event.clientX, y: event.clientY } }),
      );
  }
  function dragEnd(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    if (drag.current.moved) window.dispatchEvent(new Event("milo:drag-end"));
    drag.current = null;
  }

  return (
    <>
      <div
        ref={body}
        className={`milo action-${action}${open ? " milo-paused" : ""}${docked ? " milo-docked" : ""}`}
        data-action={action}
        data-docked={docked}
      >
        <span className="milo-shadow" aria-hidden="true" />
        <button
          className="milo-pet"
          aria-label={docked ? "Open Milo portfolio guide" : "Chat with Milo or drag to move"}
          aria-haspopup="dialog"
          aria-expanded={open}
          onPointerDown={dragStart}
          onPointerMove={dragMove}
          onPointerUp={dragEnd}
          onPointerCancel={dragEnd}
          onClick={(event) => {
            if (suppressClick.current && event.detail) {
              suppressClick.current = false;
              return;
            }
            if (!docked) window.dispatchEvent(new Event("milo:pet"));
            show();
          }}
          title={docked ? "Ask Agent" : "Click to chat · drag to move"}
        >
          <span className="milo-orientation">
            <span className="milo-direction">
              <CatArt action={action} />
            </span>
          </span>
        </button>
        {pathname === "/" && docked && guideHint && !open && (
          <aside className="milo-guide-tip" aria-label="Tip from Milo">
            <div className="milo-guide-tip-heading">
              <span>
                <Icon name="spark" size={12} /> Milo
              </span>
              <button
                type="button"
                aria-label="Dismiss Milo tips"
                onClick={() => {
                  skipHint.current = true;
                  setGuideHint(null);
                }}
              >
                <Icon name="close" size={15} />
              </button>
            </div>
            <p>{guideHint.text}</p>
            <div className="milo-guide-tip-actions">
              <button onClick={show}>
                Ask Agent <Icon name="arrow" size={13} />
              </button>
              <button
                onClick={() => {
                  setGuideHint(null);
                  router.push(guideHint.href);
                }}
              >
                {guideHint.label}
              </button>
            </div>
          </aside>
        )}
        {speech && !open && !docked && (
          <button
            className="milo-bubble"
            onClick={show}
            aria-label={`Milo says: ${speech} Open assistant`}
          >
            <span className="milo-bubble-name">milo.os</span>
            {speech}
            <Icon name="external" size={10} />
          </button>
        )}
      </div>
      <button
        type="button"
        className="milo-agent"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <MessageCircle aria-hidden="true" size={18} strokeWidth={2} />
        Ask Agent
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="milo-dialog milo-chat"
          aria-label="Milo workspace assistant"
          onCancel={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="milo-dialog-header">
            <span className="milo-dialog-avatar" aria-hidden="true">
              <CatArt action="sit" />
            </span>
            <div className="milo-dialog-heading">
              <strong>Milo</strong>
              <span>Phuoc’s portfolio guide</span>
            </div>
            {!!messages.length && (
              <button
                className="icon-button"
                aria-label="New conversation"
                title="New conversation"
                disabled={busy}
                onClick={() => {
                  setMessages([]);
                  setPrompt("");
                  input.current?.focus();
                }}
              >
                <RotateCcw size={16} />
              </button>
            )}
            <button className="icon-button" onClick={() => setOpen(false)} aria-label="Close Milo">
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="milo-chat-status" data-ready={connection === "ready"}>
            <span className="status-dot" />
            {connection === "ready"
              ? "Connected · ask me anything about this portfolio"
              : connection === "checking"
                ? "Connecting…"
                : "Chat is offline · shortcuts are always available"}
          </div>
          <div
            className="milo-transcript"
            ref={transcript}
            role="log"
            aria-label="Conversation with Milo"
            aria-live="polite"
          >
            {messages.length === 0 && (
              <div className="milo-welcome">
                <span className="milo-welcome-kicker">RESEARCH & PROJECTS</span>
                <h2>
                  What would you
                  <br />
                  like to explore?
                </h2>
                <p>
                  Ask about Phước’s work. I can walk you through a method, explain a formula
                  or show you a figure from a paper.
                </p>
              </div>
            )}
            {messages.length === 0 && (
              <div className="milo-prompts" aria-label="Suggested questions">
                {suggestions.map((suggestion) => (
                  <button key={suggestion} onClick={() => send(suggestion)}>
                    {suggestion} <Icon name="external" size={14} />
                  </button>
                ))}
              </div>
            )}
            {messages.map((line, index) => (
              <div
                key={index}
                className={`milo-message ${line.role}${line.error ? " is-error" : ""}`}
              >
                <span>{line.role === "user" ? "you" : line.error ? "connection" : "milo"}</span>
                {line.role === "assistant" && !line.error ? (
                  <>
                    {line.fallback && (
                      <small className="milo-fallback">
                        Live chat is busy. Showing a summary from the portfolio.
                      </small>
                    )}
                    <MiloAnswer content={line.content} figures={line.figures} />
                  </>
                ) : (
                  <p>{line.content}</p>
                )}
                {!!line.sources?.length && (
                  <ul className="milo-sources" aria-label="Portfolio sources">
                    {line.sources.map((source) => (
                      <li key={source.href}>
                        <a href={source.href} target="_blank" rel="noreferrer">
                          {source.label} <Icon name="external" size={11} />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {busy && (
              <div className="milo-message assistant milo-typing">
                <span>milo</span>
                <p aria-label="Milo is thinking">
                  <i />
                  <i />
                  <i />
                </p>
              </div>
            )}
          </div>
          <div className="milo-chat-links">
            <button onClick={() => navigate(() => router.push("/work"))}>Work ↗</button>
            <button onClick={() => navigate(() => router.push("/research"))}>Research ↗</button>
            <button onClick={() => navigate(() => openApp("draw"))}>NAV.AI ↗</button>
            <button onClick={() => navigate(() => openApp("resume"))}>Résumé ↗</button>
          </div>
          <form
            className="milo-command"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <input
              ref={input}
              aria-label="Ask Milo anything"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Ask Milo anything…"
              maxLength={1800}
              autoComplete="off"
            />
            <button
              type="submit"
              aria-label="Send Milo a message"
              disabled={!prompt.trim() || busy}
            >
              <Icon name="arrow" size={18} />
            </button>
          </form>
          <div className="milo-chat-note mono">
            Check the linked sources for details.
          </div>
        </dialog>
      )}
    </>
  );
}
