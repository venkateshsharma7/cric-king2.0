export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#111516" stroke="rgba(255,255,255,0.08)" />
        <rect x="9" y="8" width="3" height="17" rx="1.5" fill="#22c55e" />
        <rect x="14.5" y="8" width="3" height="17" rx="1.5" fill="#22c55e" />
        <rect x="20" y="8" width="3" height="17" rx="1.5" fill="#22c55e" />
        <rect x="8" y="5.5" width="16" height="2.5" rx="1.25" fill="#e8edea" />
      </svg>
      <span className="text-[17px] font-extrabold tracking-tight text-white">
        Cric<span className="text-pitch-400">King</span>
      </span>
    </span>
  );
}
