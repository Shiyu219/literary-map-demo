import type { Category } from "../types";

const CATEGORIES: Category[] = ["文学", "电影", "戏剧", "书店", "散步", "推荐"];

interface CategoryNavProps {
  active: Category;
  onChange: (category: Category) => void;
}

export function CategoryNav({ active, onChange }: CategoryNavProps) {
  return (
    <nav className="flex gap-4 overflow-x-auto no-scrollbar px-5 py-2 border-b border-gold/10">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`relative shrink-0 pb-1.5 text-xs tracking-widest transition-colors ${
            active === cat
              ? "text-gold font-semibold"
              : "text-cream/50 hover:text-cream/80"
          }`}
        >
          {cat}
          {active === cat && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full" />
          )}
        </button>
      ))}
    </nav>
  );
}
