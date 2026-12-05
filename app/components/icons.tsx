import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Brand mascot: a friendly speech-bubble face. */
export function Mascot(props: P) {
  return (
    <svg width={28} height={28} viewBox="0 0 32 32" fill="none" {...props}>
      <path
        d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.9 6.9 4.9 9l-1.2 4.6c-.2.7.6 1.3 1.2.9l5-3c1 .2 2 .3 3.1.3 7.2 0 13-5.2 13-11.6S23.2 3 16 3Z"
        fill="currentColor"
        stroke="var(--ink)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="13.5" r="1.7" fill="var(--ink)" />
      <circle cx="20.5" cy="13.5" r="1.7" fill="var(--ink)" />
      <path d="M12.5 18c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

/** Decorative four-point sparkle. */
export function Sparkle(props: P) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" {...props}>
      <path
        d="M12 1.5c.5 5.3 3.2 8 8.5 8.5v4c-5.3.5-8 3.2-8.5 8.5h-.1c-.5-5.3-3.2-8-8.5-8.5v-4c5.3-.5 8-3.2 8.5-8.5h.1Z"
        fill="currentColor"
        stroke="var(--ink)"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const ArrowUp = (p: P) => (
  <svg {...base} {...p} strokeWidth={2.25}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const Stop = (p: P) => (
  <svg {...base} {...p} stroke="none" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2.5" />
  </svg>
);

export const Plus = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Sidebar = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M9 4v16" />
  </svg>
);

export const Chat = (p: P) => (
  <svg {...base} {...p}>
    <path d="M21 12a8 8 0 0 1-11.8 7L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </svg>
);

export const Briefcase = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2.5" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18" />
  </svg>
);

export const Cap = (p: P) => (
  <svg {...base} {...p}>
    <path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5Z" />
    <path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5M22 9.5V15" />
  </svg>
);

export const Code = (p: P) => (
  <svg {...base} {...p}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </svg>
);

export const Rocket = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1Z" />
    <path d="M9 12a15 15 0 0 1 10-9c0 3-1 7.5-9 11l-2-2Z" />
    <path d="M9 12H5s.5-3 2-4c1.6-1.1 5 0 5 0M12 15v4s3-.5 4-2c1.1-1.6 0-5 0-5" />
  </svg>
);

export const Copy = (p: P) => (
  <svg {...base} {...p}>
    <rect x="8" y="8" width="13" height="13" rx="2.5" />
    <path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8" />
  </svg>
);

export const Check = (p: P) => (
  <svg {...base} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const Refresh = (p: P) => (
  <svg {...base} {...p}>
    <path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4" />
  </svg>
);

export const ThumbUp = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 10v10H4V10h3Zm0 0 4-7c1.7 0 2.7 1.3 2.4 2.9L13 9h5.6a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.2 20H7" />
  </svg>
);

export const ThumbDown = (p: P) => (
  <svg {...base} {...p} style={{ transform: "rotate(180deg)", ...p.style }}>
    <path d="M7 10v10H4V10h3Zm0 0 4-7c1.7 0 2.7 1.3 2.4 2.9L13 9h5.6a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.2 20H7" />
  </svg>
);

export const Pencil = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />
  </svg>
);

export const Paperclip = (p: P) => (
  <svg {...base} {...p}>
    <path d="m20 11.5-8.1 8.1a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" />
  </svg>
);

export const Document = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

export const ArrowDown = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12l7 7 7-7" />
  </svg>
);
