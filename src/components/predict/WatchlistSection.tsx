import React from 'react';
import { Eye, TrendingUp } from 'lucide-react';
import type { PredictOpportunity } from './FeaturedOpportunityPanel';

type Props = {
  opportunities: PredictOpportunity[];
  onSelect?: (opportunity: PredictOpportunity) => void;
};

function compact(value?: number | null) {
  if (value == null) return '—';
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(Math.round(value));
}

export default function WatchlistSection({ opportunities, onSelect }: Props) {
  if (!opportunities.length) return null;
  return (
    <section className="mt-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">Watchlist</div>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">Emerging opportunities worth monitoring</h2>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/55 md:inline-flex">
          <Eye className="h-3.5 w-3.5" />Lighter conviction, still notable
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {opportunities.map((opportunity) => (
          <button key={opportunity.id} onClick={() => onSelect?.(opportunity)} className="flex items-start justify-between gap-4 rounded-[20px] border border-white/8 bg-white/[0.035] px-4 py-4 text-left transition hover:border-white/12 hover:bg-white/[0.05]">
            <div className="min-w-0">
              <div className="line-clamp-1 text-sm font-medium text-white/86">{opportunity.topic_name}</div>
              <div className="mt-1 line-clamp-1 text-xs text-white/45">{opportunity.category || 'General'} • {opportunity.trajectory_state || 'Developing'}</div>
            </div>
            <div className="shrink-0 text-right">
              <div className="inline-flex items-center gap-1 text-xs text-cyan-200"><TrendingUp className="h-3.5 w-3.5" />${compact(opportunity.modeled_upside_high)}</div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
