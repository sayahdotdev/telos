export default function DonutChart({ paid, unpaid }) {
  const total = paid + unpaid || 1;
  const pct = (paid / total) * 100;
  const r = 60;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r={r} fill="none" stroke="#E1E1E1" strokeWidth="20" />
      <circle
        cx="80" cy="80" r={r}
        fill="none"
        stroke="#111"
        strokeWidth="20"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 80 80)"
        style={{ transition: 'stroke-dashoffset 0.5s var(--transition)' }}
      />
      <text x="80" y="86" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize="16" fontWeight="600" fill="#111">
        {total === 0 ? '—' : `${Math.round(pct)}%`}
      </text>
    </svg>
  );
}
