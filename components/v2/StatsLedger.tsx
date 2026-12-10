import type { StatItem } from "@/lib/types";

export default function StatsLedger({ stats }: { stats: StatItem[] }) {
  if (!stats.length) return null;

  return (
    <section
      aria-label="Key Production Metrics"
      className="border-b border-rule-strong bg-paper-alt/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 divide-x divide-y divide-rule md:grid-cols-4 md:divide-y-0">
          {stats.map((stat, idx) => (
            <div key={stat.id} className="px-4 py-6 sm:px-6 sm:py-8">
              <div className="flex items-center justify-between font-mono text-xs text-ink-muted">
                <span>0{idx + 1}</span>
                <span className="text-sage">●</span>
              </div>
              <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {stat.value}
              </div>
              <div className="mt-1 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-cobalt">
                {stat.label}
              </div>
              {stat.note && (
                <p className="mt-1 text-xs text-ink-muted">{stat.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
