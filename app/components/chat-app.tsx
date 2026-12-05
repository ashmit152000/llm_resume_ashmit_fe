"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { matchToText, streamMatch, streamReply, type ChatMessage } from "../lib/resume-api";
import Composer from "./composer";
import Message from "./message";
import { ArrowDown, Briefcase, Cap, Code, Mascot, Pencil, Rocket, Sparkle } from "./icons";


const TOPICS = [
  {
    icon: Briefcase,
    label: "Experience",
    prompt: "Walk me through Ashmit's work experience.",
    color: "bg-pink",
    tilt: "-rotate-1",
  },
  {
    icon: Cap,
    label: "Education",
    prompt: "What is Ashmit's educational background?",
    color: "bg-mint",
    tilt: "rotate-1",
  },
  {
    icon: Code,
    label: "Skills",
    prompt: "What are Ashmit's strongest technical skills?",
    color: "bg-lilac",
    tilt: "rotate-1",
  },
  {
    icon: Rocket,
    label: "Projects",
    prompt: "Tell me about a project Ashmit is proud of.",
    color: "bg-tangerine",
    tilt: "-rotate-1",
  },
];

const uid = () => crypto.randomUUID();

export default function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [atBottom, setAtBottom] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const busy = streamingId !== null;
  const started = messages.length > 0;

  // Keep pinned to the bottom while streaming, unless the user scrolled up.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && atBottom) el.scrollTop = el.scrollHeight;
  }, [messages, atBottom]);

  const runAssistant = useCallback(async (history: ChatMessage[]) => {
    const assistantId = uid();
    setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
    setStreamingId(assistantId);
    setAtBottom(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const patch = (fn: (m: ChatMessage) => Partial<ChatMessage>) =>
      setMessages((ms) => ms.map((m) => (m.id === assistantId ? { ...m, ...fn(m) } : m)));
    // A user message with a job description attached asks for a resume-vs-JD match.
    const jd = history.at(-1)?.attachment?.file;
    try {
      if (jd) {
        for await (const event of streamMatch(jd, controller.signal)) {
          if (event.type === "usage") patch(() => ({ usage: event.usage }));
          else patch(() => ({ match: event.match, content: matchToText(event.match) }));
        }
      } else {
        for await (const event of streamReply(history, controller.signal)) {
          if (event.type === "text") {
            patch(() => ({ content: event.text }));
          } else if (event.type === "usage") {
            patch(() => ({ usage: event.usage }));
          } else {
            patch(() => ({ content: event.answer.answer }));
          }
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const reason = err instanceof Error ? err.message : String(err);
        patch(() => ({
          content: jd
            ? `_Sorry, I couldn't match the resume with that file. ${reason}_`
            : `_Sorry, I couldn't get an answer from the resume service. ${reason}_`,
        }));
      }
    } finally {
      // If stopped before any text arrived, leave a note instead of an empty bubble.
      patch((m) => ({ content: m.content || "_Okay, I stopped there._" }));
      setStreamingId(null);
      abortRef.current = null;
    }
  }, []);

  function send(text: string, file?: File) {
    if (busy) return;
    const message: ChatMessage = file
      ? {
          id: uid(),
          role: "user",
          content: text || "How well does Ashmit's resume match this job description?",
          attachment: { name: file.name, size: file.size, file },
        }
      : { id: uid(), role: "user", content: text };
    void runAssistant([...messages, message]);
  }

  function retry() {
    if (busy) return;
    const lastUser = messages.findLastIndex((m) => m.role === "user");
    if (lastUser >= 0) void runAssistant(messages.slice(0, lastUser + 1));
  }

  function stop() {
    abortRef.current?.abort();
  }

  function reset() {
    stop();
    setMessages([]);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between rounded-full border-2 border-ink bg-card py-2 pr-2 pl-3 shadow-pop-sm">
          <div className="flex items-center gap-2.5">
            <span className="text-yellow">
              <Mascot width={34} height={34} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-[17px] font-bold tracking-tight">Ask Ashmit</p>
              <p className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full border border-ink bg-mint" />
                </span>
                Resume buddy · preview
              </p>
            </div>
          </div>
          {started && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-sky px-3.5 py-1.5 text-[13.5px] font-semibold text-ink shadow-pop-sm transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Pencil width={15} height={15} />
              New chat
            </button>
          )}
        </div>
      </header>

      {started ? (
        <>
          <div
            ref={scrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 40);
            }}
            className="flex-1 overflow-y-auto"
          >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-10 sm:px-6">
              {messages.map((m, i) => (
                <Message
                  key={m.id}
                  message={m}
                  streaming={m.id === streamingId}
                  isLast={i === messages.length - 1}
                  onRetry={retry}
                />
              ))}
            </div>
          </div>

          <div className="relative shrink-0 px-4 pb-5 sm:px-6">
            {!atBottom && (
              <button
                onClick={() => setAtBottom(true)}
                aria-label="Scroll to bottom"
                className="absolute -top-14 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ink bg-yellow shadow-pop-sm transition hover:-translate-y-0.5"
              >
                <ArrowDown width={18} height={18} />
              </button>
            )}
            <div className="mx-auto w-full max-w-3xl">
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {TOPICS.map(({ icon: Icon, label, prompt, color }) => (
                  <button
                    key={label}
                    disabled={busy}
                    onClick={() => send(prompt)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink ${color} px-3 py-1 text-[13px] font-semibold text-ink transition enabled:hover:-translate-y-0.5 disabled:opacity-50`}
                  >
                    <Icon width={14} height={14} />
                    {label}
                  </button>
                ))}
              </div>
              <Composer onSend={send} onStop={stop} busy={busy} autoFocus />
              <p className="mt-3 text-center text-[12px] text-ink-soft">
                Answers come from Ashmit&apos;s resume. Double-check anything important.
              </p>
            </div>
          </div>
        </>
      ) : (
        <Welcome onSend={send} onStop={stop} busy={busy} />
      )}
    </div>
  );
}

function Welcome({
  onSend,
  onStop,
  busy,
}: {
  onSend: (t: string, file?: File) => void;
  onStop: () => void;
  busy: boolean;
}) {
  return (
    <div className="relative flex flex-1 flex-col items-center overflow-y-auto px-4 py-10 sm:justify-center sm:px-6">
      {/* Floating decorations */}
      <Sparkle
        aria-hidden
        className="animate-float pointer-events-none absolute top-[12%] left-[8%] hidden text-yellow sm:block"
        width={40}
        height={40}
        style={{ ["--r" as string]: "-12deg" }}
      />
      <Sparkle
        aria-hidden
        className="animate-float pointer-events-none absolute top-[22%] right-[10%] hidden text-pink sm:block"
        width={28}
        height={28}
        style={{ ["--r" as string]: "15deg", animationDelay: "1.5s" }}
      />
      <Sparkle
        aria-hidden
        className="animate-float pointer-events-none absolute bottom-[14%] left-[14%] hidden text-mint sm:block"
        width={24}
        height={24}
        style={{ animationDelay: "3s" }}
      />
      <span
        aria-hidden
        className="animate-float pointer-events-none absolute right-[16%] bottom-[18%] hidden h-10 w-10 rounded-full border-2 border-ink bg-lilac sm:block"
        style={{ animationDelay: "2s" }}
      />

      <div className="relative w-full max-w-2xl">
        <div className="animate-pop-in mb-5 flex justify-center">
          <span className="inline-block -rotate-6 text-yellow">
            <Mascot width={72} height={72} />
          </span>
        </div>

        <h1
          className="animate-pop-in text-center font-display text-[40px] leading-[1.05] font-extrabold tracking-tight sm:text-[56px]"
          style={{ animationDelay: "60ms" }}
        >
          Hey! Curious about{" "}
          <span className="relative isolate inline-block">
            <span
              aria-hidden
              className="absolute inset-x-[-4px] bottom-1 -z-10 h-[40%] -rotate-1 rounded-sm bg-yellow sm:bottom-2"
            />
            Ashmit?
          </span>
        </h1>
        <p
          className="animate-pop-in mx-auto mt-4 mb-8 max-w-md text-center text-[16.5px] text-ink-soft"
          style={{ animationDelay: "120ms" }}
        >
          I know their resume inside out. Ask about jobs, school, skills or side projects, or
          hit <strong className="font-semibold text-ink">Upload JD</strong> to see how well Ashmit
          matches a job description.
        </p>

        <div className="animate-pop-in" style={{ animationDelay: "180ms" }}>
          <Composer onSend={onSend} onStop={onStop} busy={busy} autoFocus />
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {TOPICS.map(({ icon: Icon, label, prompt, color, tilt }, i) => (
            <button
              key={label}
              onClick={() => onSend(prompt)}
              className={`animate-pop-in group flex flex-col items-start gap-3 rounded-2xl border-2 border-ink ${color} ${tilt} p-4 text-left text-ink shadow-pop transition hover:-translate-y-1 hover:rotate-0 hover:shadow-pop-lg active:translate-x-1 active:translate-y-1 active:shadow-none`}
              style={{ animationDelay: `${240 + i * 60}ms` }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-card transition group-hover:rotate-12">
                <Icon width={17} height={17} />
              </span>
              <span>
                <span className="block font-display text-[17px] font-bold">{label}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-ink/75">
                  {prompt}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
