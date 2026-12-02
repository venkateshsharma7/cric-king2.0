import { BALL_LABEL, initials } from "../lib/cricket";

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-fade-up">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-xl text-sm text-zinc-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const STATUS = {
  live: "border-red-500/30 bg-red-500/10 text-red-300",
  completed: "border-white/10 bg-white/[0.04] text-zinc-400",
  scheduled: "border-sky-500/25 bg-sky-500/10 text-sky-300",
};

export function StatusBadge({ status = "scheduled" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${STATUS[status] || STATUS.scheduled}`}>
      {status === "live" && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-400" />
        </span>
      )}
      {status}
    </span>
  );
}

export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "border-white/10 bg-white/[0.04] text-zinc-300",
    green: "border-pitch-500/30 bg-pitch-500/10 text-pitch-300",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Avatar({ name, size = "md" }) {
  const sizes = { sm: "h-8 w-8 text-xs", md: "h-11 w-11 text-sm", lg: "h-14 w-14 text-base" };
  // Stable hue per name, so a team keeps its colour everywhere.
  const hue = [...(name || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 140);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white ${sizes[size]}`}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 55% 38%), hsl(${(hue + 40) % 360} 60% 24%))` }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function Spinner({ className = "" }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden="true" />;
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.04] ${className}`} />;
}

export function SkeletonGrid({ count = 6, className = "h-40" }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />)}
    </div>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <p className="text-base font-semibold text-white">{title}</p>
      {children && <p className="mt-1.5 max-w-sm text-sm text-zinc-400">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const BALL_STYLE = {
  W: "bg-red-500 text-white",
  4: "bg-sky-500 text-white",
  6: "bg-amber-400 text-ink-950",
  WD: "bg-ink-600 text-amber-200",
  NB: "bg-ink-600 text-amber-200",
};

export function BallChip({ ball, size = "md" }) {
  const sizes = { sm: "h-7 w-7 text-[11px]", md: "h-9 w-9 text-xs", lg: "h-11 w-11 text-sm" };
  const style = BALL_STYLE[ball] || (ball === "0" || ball === "." ? "bg-ink-700 text-zinc-400" : "bg-ink-700 text-white");
  return (
    <span className={`num inline-flex shrink-0 items-center justify-center rounded-full font-bold animate-pop ${sizes[size]} ${style}`}>
      {BALL_LABEL[ball] ?? ball}
    </span>
  );
}

export function Stat({ label, value, hint, accent = false }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={`num mt-2 text-3xl font-bold ${accent ? "text-pitch-400" : "text-white"}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
