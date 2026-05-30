import placesData from "../data/guangdongLiteraryPlaces.json";
import type { Category, LiteraryPlace, PlacesDatabase } from "../types";

const db = placesData as PlacesDatabase;

/** 本地 JSON 数据源 — 后续可替换为 API 调用 */
export function getAllPlaces(): LiteraryPlace[] {
  return db.places;
}

export function getPlacesByCategory(category: Category): LiteraryPlace[] {
  if (category === "推荐") {
    return db.places.filter((p) => p.category === "推荐" || p.category === "文学");
  }
  return db.places.filter((p) => p.category === category);
}

export function getRandomPlace(
  category: Category,
  excludeIds: string[] = []
): LiteraryPlace | null {
  const candidates = getPlacesByCategory(category).filter(
    (p) => !excludeIds.includes(p.id)
  );
  const pool = candidates.length > 0 ? candidates : getAllPlaces();
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getPlaceById(id: string): LiteraryPlace | undefined {
  return db.places.find((p) => p.id === id);
}

/** 预留：接入真实定位后计算距离 */
export function formatDistance(
  place: LiteraryPlace,
  _userLat?: number,
  _userLng?: number
): string {
  return `距离您 ${place.distance}`;
}

/** 预留：接入 AI 接口后生成推荐理由 */
export async function fetchAiReason(
  place: LiteraryPlace,
  _context?: { weather?: string; time?: string }
): Promise<string> {
  return place.aiReason;
}
