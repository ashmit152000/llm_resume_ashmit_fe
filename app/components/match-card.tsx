import type { JobMatch, Requirement } from "../lib/resume-api";
import { Check } from "./icons";

function band(pct: number) {
  if (pct >= 75) return { label: "Strong match", ring: "var(--mint)", chip: "bg-mint" };
  if (pct >= 50) return { label: "Fair match", ring: "var(--yellow)", chip: "bg-yellow" };
  return { label: "Weak match", ring: "var(--pink)", chip: "bg-pink" };
}

const STATUS = {
  met: { label: "Met", className: "bg-mint" },
  partial: { label: "Partly", className: "bg-yellow" },
  missing: { label: "Missing", className: "bg-pink" },
} satisfies Record<Requirement["status"], { label: string; className: string }>;

/** Resume-vs-JD result: percentage, positives, negatives and the requirement breakdown. */
export default function MatchCard({ match }: { match: JobMatch }) {
  const { label, ring, chip } = band(match.match_percentage);
  const role = [match.job_title, match.company].filter(Boolean).join(" · ");
  const met = match.requirements.filter((r) => r.status === "met").length;

  return (
    <div className="space-y-4">
      {/* Score */}
      <div className="flex items-center gap-4">
        <ScoreRing pct={match.match_percentage} color={ring} />
        <div className="min-w-0">
          <span
            className={`inline-block rounded-full border-2 border-ink ${chip} px-2.5 py-0.5 text-[12px] font-bold`}
          >
            {label}
          </span>
          {role && <p className="mt-1 font-display text-[17px] leading-snug font-bold">{role}</p>}
          <p className="text-[13px] text-ink-soft">
            {met} of {match.requirements.length} requirements fully met
          </p>
        </div>
      </div>

      <p>{match.summary}</p>

      {/* Positives */}
      <section>
        <h3 className="mb-1.5 font-display text-[15px] font-bold">Positives</h3>
        <ul className="space-y-1.5">
          {match.positives.map((p, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-mint">
                <Check width={10} height={10} strokeWidth={3} />
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Negatives */}
      <section>
        <h3 className="mb-1.5 font-display text-[15px] font-bold">Negatives</h3>
        {match.negatives.length === 0 ? (
          <p className="text-ink-soft">No gaps found: every requirement is met.</p>
        ) : (
          <ul className="space-y-1.5">
            {match.negatives.map((n, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-pink text-[11px] leading-none font-black">
                  !
                </span>
                <span>{n}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Breakdown */}
      <details className="rounded-2xl border-2 border-ink/15 bg-paper px-3.5 py-2 text-[14px]">
        <summary className="cursor-pointer font-semibold">
          Requirement breakdown ({match.requirements.length})
        </summary>
        <ul className="mt-2 divide-y divide-ink/10">
          {match.requirements.map((r, i) => (
            <li key={i} className="py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full border-[1.5px] border-ink ${STATUS[r.status].className} px-2 text-[11.5px] font-bold`}
                >
                  {STATUS[r.status].label}
                </span>
                <span className="font-semibold">{r.requirement}</span>
                <span className="text-[11.5px] text-ink-soft">
                  {r.importance === "must_have" ? "must-have" : "nice-to-have"}
                </span>
              </div>
              <p className="mt-0.5 text-[13px] text-ink-soft">{r.evidence}</p>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[12px] text-ink-soft">
          How the score works: must-haves count double, nice-to-haves once; a partial match earns
          half.
        </p>
      </details>
    </div>
  );
}

function ScoreRing({ pct, color }: { pct: number; color: string }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0" role="img" aria-label={`${pct}% match`}>
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--paper)" strokeWidth="10" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${(c * pct) / 100} ${c}`}
        />
        <circle cx="38" cy="38" r={r + 5} fill="none" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="38" cy="38" r={r - 5} fill="none" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-[19px] font-extrabold tabular-nums">
        {pct}%
      </span>
    </div>
  );
}
