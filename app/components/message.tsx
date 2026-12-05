"use client";

import { useState } from "react";
import type { ChatMessage, Usage } from "../lib/resume-api";
import { formatBytes } from "./composer";
import MatchCard from "./match-card";
import RichText from "./rich-text";
import { Check, Copy, Document, Mascot, Refresh, ThumbDown, ThumbUp } from "./icons";

interface Props {
  message: ChatMessage;
  streaming?: boolean;
  isLast?: boolean;
  onRetry?: () => void;
}

export default function Message({ message, streaming, isLast, onRetry }: Props) {
  if (message.role === "user") {
    return (
      <div className="animate-pop-in flex flex-col items-end gap-1.5">
        {message.attachment && (
          <div className="flex max-w-[85%] items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-3 py-2 text-[13.5px] text-ink shadow-pop-sm">
            <Document width={16} height={16} className="shrink-0" />
            <span className="min-w-0 truncate font-semibold">{message.attachment.name}</span>
            <span className="shrink-0 text-ink/70">{formatBytes(message.attachment.size)}</span>
          </div>
        )}
        <div className="max-w-[85%] rounded-[22px] rounded-br-md border-2 border-ink bg-violet px-4 py-2.5 text-[15.5px] leading-relaxed whitespace-pre-wrap text-white shadow-pop-sm">
          {message.content}
        </div>
      </div>
    );
  }

  const thinking = streaming && message.content.length === 0;

  return (
    <div className="animate-pop-in group flex items-start gap-3">
      <div className={`shrink-0 text-yellow ${streaming ? "animate-wobble" : ""}`}>
        <Mascot width={36} height={36} />
      </div>
      <div className="min-w-0 max-w-[88%]">
        <div className="rounded-[22px] rounded-tl-md border-2 border-ink bg-card px-4 py-3 text-[15.5px] leading-[1.65] text-ink shadow-pop-sm">
          {thinking ? (
            <div className="flex h-6 items-center gap-1.5 px-1" aria-label="Thinking">
              {["bg-pink", "bg-yellow", "bg-mint"].map((c, i) => (
                <span
                  key={c}
                  className={`bounce-dot h-2.5 w-2.5 rounded-full border-[1.5px] border-ink ${c}`}
                  style={{ animationDelay: `${i * 0.12}s` }}
                />
              ))}
            </div>
          ) : message.match ? (
            <MatchCard match={message.match} />
          ) : (
            <>
              <RichText text={message.content} />
              {streaming && (
                <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse rounded-sm bg-violet" />
              )}
            </>
          )}
        </div>
        {!streaming && (
          <div className="mt-2 flex items-center gap-2">
            <Actions text={message.content} isLast={isLast} onRetry={onRetry} />
            {message.usage && <TokenCount usage={message.usage} />}
          </div>
        )}
      </div>
    </div>
  );
}

/** Tokens the LLM used for this answer, shown under it. Hover for the prompt/completion split. */
function TokenCount({ usage }: { usage: Usage }) {
  const fmt = (n: number) => n.toLocaleString();
  return (
    <span
      title={`${fmt(usage.prompt_tokens)} prompt (input) + ${fmt(usage.completion_tokens)} completion (output) tokens`}
      className="cursor-default text-[12px] text-ink-soft tabular-nums"
    >
      {fmt(usage.total_tokens)} tokens
    </span>
  );
}

function Actions({
  text,
  isLast,
  onRetry,
}: {
  text: string;
  isLast?: boolean;
  onRetry?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  const btn =
    "flex h-8 items-center gap-1.5 rounded-full border-2 border-transparent px-2.5 text-[12.5px] font-medium text-ink-soft transition hover:border-ink hover:bg-card hover:text-ink";

  return (
    <div
      className={`flex items-center gap-1 transition-opacity ${
        isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
      }`}
    >
      <button
        className={btn}
        aria-label="Copy"
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <Check width={14} height={14} /> : <Copy width={14} height={14} />}
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        className={`${btn} ${vote === "up" ? "border-ink! bg-mint! text-ink!" : ""}`}
        aria-label="Good response"
        onClick={() => setVote(vote === "up" ? null : "up")}
      >
        <ThumbUp width={14} height={14} />
      </button>
      <button
        className={`${btn} ${vote === "down" ? "border-ink! bg-pink! text-ink!" : ""}`}
        aria-label="Bad response"
        onClick={() => setVote(vote === "down" ? null : "down")}
      >
        <ThumbDown width={14} height={14} />
      </button>
      {isLast && onRetry && (
        <button className={btn} aria-label="Try again" onClick={onRetry}>
          <Refresh width={14} height={14} />
          Retry
        </button>
      )}
    </div>
  );
}
