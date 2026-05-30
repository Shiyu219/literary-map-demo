import { ArrowLeft, ChevronRight, MapPin } from "lucide-react";
import type { LiteraryPlace } from "../types";

interface RouteCardProps {
  place: LiteraryPlace;
  onClose: () => void;
}

export function RouteCard({ place, onClose }: RouteCardProps) {
  const nodePositions = [
    { cx: 50, cy: 60 },
    { cx: 140, cy: 100 },
    { cx: 90, cy: 170 },
    { cx: 250, cy: 220 },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          onClick={onClose}
          className="p-1.5 rounded-full glass-card border border-white/10 text-cream/80"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <p className="text-[10px] text-gold tracking-widest uppercase">漫步路线</p>
          <h3 className="text-sm font-serif text-cream">{place.location}</h3>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-gold/25">
        {/* 路线地图可视化 */}
        <div className="relative aspect-[4/3] bg-deep-green-light">
          <img
            src={place.imageUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale"
          />
          <svg className="absolute inset-0 w-full h-full p-6" viewBox="0 0 300 260" fill="none">
            <path
              d="M 50 60 Q 160 80 90 170 T 250 220"
              stroke="#c9a962"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
              className="route-line-animate"
            />
            {place.route.map((node, i) => {
              const pos = nodePositions[Math.min(i, nodePositions.length - 1)];
              return (
                <g key={node}>
                  <circle cx={pos.cx} cy={pos.cy} r="10" fill="#0a2014" stroke="#c9a962" strokeWidth="1.5" />
                  <circle cx={pos.cx} cy={pos.cy} r="4" fill="#c9a962" />
                  <text
                    x={pos.cx + 14}
                    y={pos.cy + 4}
                    fill="#f4f1ea"
                    fontSize="9"
                    fontWeight="600"
                  >
                    {i + 1}. {node}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gold">预计 {place.duration}</span>
            <span className="text-cream/50">{place.route.length} 个途经点</span>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {place.route.map((step, idx) => (
              <span key={step} className="flex items-center gap-1">
                <span className="px-2 py-1 rounded-lg bg-white/5 text-[11px] text-cream/85 border border-white/10">
                  {step}
                </span>
                {idx < place.route.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-gold/60" />
                )}
              </span>
            ))}
          </div>

          <div className="paper-texture rounded-xl p-3">
            <p className="font-serif italic text-sm text-deep-ink/85 leading-relaxed">
              「{place.poeticCaption}」
            </p>
            <p className="mt-2 text-[10px] text-deep-ink/50">— {place.relatedWorks}</p>
          </div>
        </div>
      </div>

      <button className="w-full py-3 rounded-xl bg-gold text-deep-green text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform">
        <MapPin className="w-4 h-4" />
        开始实地步行
      </button>
    </div>
  );
}
