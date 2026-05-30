import { Bookmark, Compass, Home, Map, User } from "lucide-react";
import type { BottomTab } from "../types";

interface BottomNavProps {
  active: BottomTab;
  savedCount: number;
  onChange: (tab: BottomTab) => void;
}

const TABS: { id: BottomTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "首页", icon: Home },
  { id: "discover", label: "发现", icon: Compass },
  { id: "route", label: "路线", icon: Map },
  { id: "saved", label: "收藏", icon: Bookmark },
  { id: "profile", label: "我的", icon: User },
];

export function BottomNav({ active, savedCount, onChange }: BottomNavProps) {
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-40">
      <div className="glass-nav border-t border-gold/15 px-2 pt-2 pb-7 flex justify-around items-end">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          const isCenter = id === "discover";

          if (isCenter) {
            return (
              <button
                key={id}
                onClick={() => onChange(id)}
                className="relative -mt-5 flex flex-col items-center"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${
                    isActive
                      ? "bg-gold text-deep-green scale-105"
                      : "bg-gold/90 text-deep-green"
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </div>
                <span
                  className={`mt-1 text-[10px] ${isActive ? "text-gold font-semibold" : "text-cream/50"}`}
                >
                  {label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center gap-0.5 py-1 transition-colors ${
                isActive ? "text-gold" : "text-cream/45 hover:text-cream/70"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2 : 1.5} />
              <span className="text-[10px]">{label}</span>
              {id === "saved" && savedCount > 0 && (
                <span className="absolute -top-0.5 right-0 w-4 h-4 rounded-full bg-gold text-deep-green text-[9px] font-bold flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
