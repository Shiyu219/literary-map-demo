import { useCallback, useEffect, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { CategoryNav } from "./components/CategoryNav";
import { MainCard } from "./components/MainCard";
import { RouteCard } from "./components/RouteCard";
import { StatusBar } from "./components/StatusBar";
import { getPlaceById, getRandomPlace } from "./services/placeService";
import type { BottomTab, Category, LiteraryPlace } from "./types";

const FAVORITES_KEY = "wenyi_lugu_favorites";

function loadFavorites(): string[] {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [category, setCategory] = useState<Category>("推荐");
  const [currentPlace, setCurrentPlace] = useState<LiteraryPlace | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadFavorites);
  const [showRoute, setShowRoute] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomTab>("home");
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const pickPlace = useCallback(
    (cat: Category, exclude: string[] = []) => {
      const place = getRandomPlace(cat, exclude);
      if (place) {
        setCurrentPlace(place);
        setRecentIds((prev) => [place.id, ...prev.filter((id) => id !== place.id)].slice(0, 8));
      }
    },
    []
  );

  useEffect(() => {
    pickPlace(category);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat);
    setShowRoute(false);
    pickPlace(cat);
  };

  const handleShuffle = () => {
    pickPlace(category, recentIds);
    setShowRoute(false);
    showToast("已为您切换新的文艺推荐");
  };

  const handleToggleFavorite = () => {
    if (!currentPlace) return;
    const isFav = favoriteIds.includes(currentPlace.id);
    setFavoriteIds((prev) =>
      isFav ? prev.filter((id) => id !== currentPlace.id) : [...prev, currentPlace.id]
    );
    showToast(isFav ? "已取消收藏" : "已收入行囊");
  };

  const handleBottomNav = (tab: BottomTab) => {
    setBottomTab(tab);
    if (tab === "route") {
      setShowRoute(true);
    } else if (tab === "home" || tab === "discover") {
      setShowRoute(false);
    } else if (tab === "saved") {
      if (favoriteIds.length === 0) {
        showToast("暂无收藏，点击卡片上的「收藏」保存");
      }
    }
  };

  const isFavorited = currentPlace ? favoriteIds.includes(currentPlace.id) : false;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060a08] p-4">
      {/* iPhone 竖屏容器 */}
      <div className="phone-frame relative w-full max-w-[390px] h-[844px] rounded-[44px] overflow-hidden shadow-2xl shadow-black/60 border border-white/10">
        {/* 深绿渐变背景 */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1f14] via-[#0e2a1c] to-[#061510]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgba(201,169,98,0.08),transparent_50%)]" />
        <div className="absolute inset-0 grain-overlay pointer-events-none" />

        {/* 内容区 */}
        <div className="relative z-10 flex flex-col h-full text-cream">
          <StatusBar />

          {/* 顶栏标题 */}
          <header className="px-5 py-2 flex items-center justify-between">
            <h1 className="font-serif text-xl text-gold tracking-wide">文艺路过</h1>
            <span className="text-[10px] text-cream/40 tracking-widest">广东 · DEMO</span>
          </header>

          <CategoryNav active={category} onChange={handleCategoryChange} />

          {/* 主内容滚动区 */}
          <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28">
            {!currentPlace ? (
              <div className="flex items-center justify-center h-40 text-cream/40 text-sm">
                加载中…
              </div>
            ) : showRoute ? (
              <RouteCard place={currentPlace} onClose={() => setShowRoute(false)} />
            ) : (
              <MainCard
                place={currentPlace}
                isFavorited={isFavorited}
                onShuffle={handleShuffle}
                onGenerateRoute={() => {
                  setShowRoute(true);
                  setBottomTab("route");
                }}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {/* 收藏列表（底部 Tab 触发时展示） */}
            {bottomTab === "saved" && favoriteIds.length > 0 && !showRoute && (
              <SavedList
                favoriteIds={favoriteIds}
                onSelect={(place) => {
                  setCurrentPlace(place);
                  showToast(`已打开：${place.title.slice(0, 12)}…`);
                }}
              />
            )}
          </main>

          <BottomNav
            active={bottomTab}
            savedCount={favoriteIds.length}
            onChange={handleBottomNav}
          />
        </div>

        {/* Dynamic Island 装饰 */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[120px] h-[34px] bg-black rounded-full z-50 pointer-events-none" />

        {/* Toast */}
        {toast && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full glass-pill text-xs text-cream animate-fade-in whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

function SavedList({
  favoriteIds,
  onSelect,
}: {
  favoriteIds: string[];
  onSelect: (place: LiteraryPlace) => void;
}) {
  const places = favoriteIds
    .map((id) => getPlaceById(id))
    .filter(Boolean) as LiteraryPlace[];

  if (places.length === 0) return null;

  return (
    <div className="mt-6 space-y-2">
      <p className="text-[10px] text-gold tracking-widest uppercase mb-2">我的收藏</p>
      {places.map((place) => (
        <button
          key={place.id}
          onClick={() => onSelect(place)}
          className="w-full text-left glass-card rounded-xl p-3 border border-white/10 hover:border-gold/25 transition-colors"
        >
          <p className="text-xs font-serif text-cream truncate">{place.title}</p>
          <p className="text-[10px] text-cream/45 mt-0.5">{place.location}</p>
        </button>
      ))}
    </div>
  );
}
