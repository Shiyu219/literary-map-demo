import type { ReactNode } from "react";
import { Bookmark, MapPin, Navigation, RotateCw } from "lucide-react";
import type { LiteraryPlace } from "../types";
import { formatDistance } from "../services/placeService";

interface MainCardProps {
  place: LiteraryPlace;
  isFavorited: boolean;
  onShuffle: () => void;
  onGenerateRoute: () => void;
  onToggleFavorite: () => void;
}

export function MainCard({
  place,
  isFavorited,
  onShuffle,
  onGenerateRoute,
  onToggleFavorite,
}: MainCardProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      {/* 主推荐卡片 */}
      <div className="relative">
        <div className="glass-card rounded-2xl overflow-hidden border border-gold/25 shadow-2xl shadow-black/30">
          {/* 封面图 + 路线线条 */}
          <div className="relative h-52 overflow-hidden">
            <img
              src={place.imageUrl}
              alt={place.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-green via-deep-green/20 to-transparent" />

            {/* 地图路线装饰线 */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
              viewBox="0 0 360 208"
              fill="none"
            >
              <path
                d="M 30 40 Q 120 60 90 120 T 280 180"
                stroke="#c9a962"
                strokeWidth="2"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
              <circle cx="30" cy="40" r="5" fill="#c9a962" />
              <circle cx="280" cy="180" r="6" fill="#c9a962" fillOpacity="0.8" />
            </svg>

            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full glass-pill text-[10px] text-gold tracking-wider">
              {place.city}
            </div>
          </div>

          {/* 旧纸纹理信息区 */}
          <div className="paper-texture p-5 text-deep-ink">
            <h2 className="font-serif text-lg leading-snug mb-3">{place.title}</h2>

            <div className="flex items-start gap-2 text-xs text-deep-ink/70 mb-3">
              <MapPin className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-deep-ink/90">{place.location}</p>
                <p className="mt-0.5 text-deep-ink/55">{place.currentLocationLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-deep-ink/65 mb-3">
              <span>{formatDistance(place)}</span>
              <span className="w-1 h-1 rounded-full bg-gold/60" />
              <span>{place.duration}</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {place.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full text-[10px] bg-gold/15 text-deep-ink/75 border border-gold/20"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="h-px bg-gold/25 mb-3" />

            {/* AI 推荐理由 */}
            <div className="space-y-1">
              <span className="text-[10px] text-gold-dark tracking-widest uppercase">
                AI 推荐理由
              </span>
              <p className="text-xs leading-relaxed text-deep-ink/80 italic">
                {place.aiReason}
              </p>
            </div>
          </div>
        </div>

        {/* 卡片叠层阴影 */}
        <div className="absolute -bottom-1.5 left-3 right-3 h-3 rounded-2xl bg-black/20 -z-10" />
      </div>

      {/* 操作按钮 */}
      <div className="grid grid-cols-3 gap-2">
        <ActionButton icon={<RotateCw className="w-4 h-4" />} label="换一个" onClick={onShuffle} />
        <ActionButton
          icon={<Navigation className="w-4 h-4" />}
          label="生成路线"
          onClick={onGenerateRoute}
          primary
        />
        <ActionButton
          icon={
            <Bookmark
              className={`w-4 h-4 ${isFavorited ? "fill-gold text-gold" : ""}`}
            />
          }
          label={isFavorited ? "已收藏" : "收藏"}
          onClick={onToggleFavorite}
          active={isFavorited}
        />
      </div>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
  primary,
  active,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  primary?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 py-3 rounded-xl text-[11px] font-medium transition-all active:scale-95 ${
        primary
          ? "bg-gold text-deep-green shadow-lg shadow-gold/20"
          : active
            ? "glass-card border-gold/40 text-gold"
            : "glass-card border-white/10 text-cream/80 hover:border-gold/25"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
