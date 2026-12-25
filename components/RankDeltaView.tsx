import { rankDelta } from '@/lib/format';

export function RankDeltaView({ previousRank, rank }: { previousRank: number | null | undefined; rank: number }) {
  const d = rankDelta(previousRank, rank);
  const cls = d.kind === 'up' ? 'delta-up' : d.kind === 'down' ? 'delta-down' : d.kind === 'new' ? 'delta-new' : 'delta-same';
  return (
    <span className={`delta ${cls}`} aria-label={d.ariaLabel} title={d.ariaLabel}>
      {d.label}
    </span>
  );
}
