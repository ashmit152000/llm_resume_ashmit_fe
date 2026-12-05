"use client";

import { useEffect, useRef, useState } from "react";
import { JD_ACCEPT, JD_MAX_BYTES } from "../lib/resume-api";
import { ArrowUp, Document, Paperclip, Stop } from "./icons";

interface Props {
  /** Called with the typed text and, if one is attached, the job description file. */
  onSend: (text: string, file?: File) => void;
  onStop: () => void;
  busy: boolean;
  autoFocus?: boolean;
  placeholder?: string;
}

export function formatBytes(n: number) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export default function Composer({
  onSend,
  onStop,
  busy,
  autoFocus,
  placeholder = "Ask me anything about Ashmit…",
}: Props) {
  const [value, setValue] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Auto-grow the textarea up to a max height.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const canSend = (value.trim().length > 0 || file !== null) && !busy;

  function submit() {
    if (!canSend) return;
    onSend(value.trim(), file ?? undefined);
    setValue("");
    setFile(null);
  }

  function pick(f: File | undefined) {
    if (!f) return;
    const ext = f.name.slice(f.name.lastIndexOf(".")).toLowerCase();
    if (!JD_ACCEPT.split(",").includes(ext)) {
      setFileError("Upload the job description as a PDF, TXT or MD file.");
    } else if (f.size > JD_MAX_BYTES) {
      setFileError("That file is larger than 5 MB.");
    } else {
      setFile(f);
      setFileError(null);
      ref.current?.focus();
    }
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="rounded-[28px] border-2 border-ink bg-card p-2 shadow-pop transition-shadow focus-within:shadow-pop-lg"
      >
        {file && (
          <div className="mb-2 flex items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-3 py-2 text-[13.5px] text-ink">
            <Document width={16} height={16} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate font-semibold">{file.name}</span>
            <span className="shrink-0 text-ink/70">{formatBytes(file.size)}</span>
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove job description"
              className="shrink-0 rounded-full px-1.5 text-[16px] leading-none font-bold transition hover:bg-ink/10"
            >
              ×
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={fileRef}
            type="file"
            accept={JD_ACCEPT}
            className="hidden"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = ""; // allow picking the same file again
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            title="Upload a job description (PDF, TXT or MD) to see how well Ashmit's resume matches it"
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-lilac px-3.5 text-[13.5px] font-semibold text-ink shadow-pop-sm transition enabled:hover:-translate-y-0.5 enabled:active:translate-x-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-50"
          >
            <Paperclip width={16} height={16} />
            <span className="hidden sm:inline">Upload JD</span>
            <span className="sr-only sm:hidden">Upload job description</span>
          </button>
          <label htmlFor="composer" className="sr-only">
            Message
          </label>
          <textarea
            id="composer"
            ref={ref}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={file ? "Press send to match the resume with this JD…" : placeholder}
            className="block max-h-[180px] flex-1 resize-none bg-transparent py-2.5 pl-1 text-[16px] leading-relaxed text-ink outline-none placeholder:text-ink-soft/70"
          />
          {busy ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pink text-ink shadow-pop-sm transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Stop width={16} height={16} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label={file ? "Match resume with job description" : "Send message"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-yellow text-ink shadow-pop-sm transition enabled:hover:-translate-y-0.5 enabled:hover:rotate-[-8deg] enabled:active:translate-x-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:border-ink/25 disabled:bg-paper disabled:text-ink/30 disabled:shadow-none"
            >
              <ArrowUp width={18} height={18} />
            </button>
          )}
        </div>
      </form>
      {fileError && (
        <p role="alert" className="mt-2 px-4 text-[13px] font-medium text-[#c0365a]">
          {fileError}
        </p>
      )}
    </div>
  );
}
