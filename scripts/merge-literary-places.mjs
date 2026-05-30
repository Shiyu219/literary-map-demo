import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const mainPath = path.join(root, "src/data/guangdongLiteraryPlaces.json");
const snapshotPath = path.join(__dirname, "original-main-snapshot.json");
const secPath = path.join(root, "src/data/guangdongLiteraryPlaces 2.json");

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80";

const MERGE_FIELDS = [
  "description",
  "aiReason",
  "relatedWorks",
  "relatedPeople",
  "sourceUrls",
  "tags",
  "images",
  "coordinates",
  "address",
];

const ARRAY_FIELDS = new Set([
  "relatedWorks",
  "relatedPeople",
  "sourceUrls",
  "tags",
  "images",
]);

function normalizeName(s) {
  if (!s || typeof s !== "string") return "";
  return s
    .toLowerCase()
    .replace(/[（(].*?[）)]/g, "")
    .replace(/[·•\-—\s"'「」《》]/g, "")
    .replace(/书店|博物馆|纪念馆|旧址|故居|遗址|街区|路线|散步|文学|岛/g, "")
    .trim();
}

const GENERIC_MATCH_BLOCKLIST = new Set([
  "潮州古城",
  "古城",
  "欢乐海岸",
  "明清古村落",
  "南社",
]);

function namesMatch(a, b, cityA, cityB) {
  if (cityA && cityB && cityA !== cityB) return false;
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  for (const g of GENERIC_MATCH_BLOCKLIST) {
    if (
      (na.includes(normalizeName(g)) || nb.includes(normalizeName(g))) &&
      na !== nb
    ) {
      const shorter = na.length < nb.length ? na : nb;
      if (shorter.length < 6) return false;
    }
  }
  if (na.length >= 4 && nb.length >= 4 && (na.includes(nb) || nb.includes(na)))
    return true;
  const tokensA = na.match(/[\u4e00-\u9fff]{3,}/g) || [];
  const tokensB = nb.match(/[\u4e00-\u9fff]{3,}/g) || [];
  const shared = tokensA.filter((t) => tokensB.some((u) => u === t || (t.length >= 4 && (u.includes(t) || t.includes(u)))));
  if (shared.length >= 1 && shared.some((t) => t.length >= 4)) return true;
  return false;
}

function getPlaceNames(place) {
  return [place.name, place.title, place.location].filter(Boolean);
}

function findMainIndex(originalPlaces, secItem) {
  const secNames = [secItem.name, secItem.title].filter(Boolean);
  for (let i = 0; i < originalPlaces.length; i++) {
    const main = originalPlaces[i];
    const mainNames = getPlaceNames(main);
    for (const sn of secNames) {
      for (const mn of mainNames) {
        if (namesMatch(sn, mn, secItem.city, main.city)) return i;
      }
    }
  }
  return -1;
}

function toArray(val) {
  if (val == null) return [];
  if (Array.isArray(val)) return val.filter((x) => x != null && String(x).trim());
  if (typeof val === "string" && val.trim()) return [val.trim()];
  return [];
}

function workKey(item) {
  const s = String(item).trim();
  const m = s.match(/《[^》]+》/);
  return m ? m[0] : s;
}

function dedupeArray(arr, { works = false } = {}) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const key = works ? workKey(item) : String(item).trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(String(item).trim());
  }
  return out;
}

function parseRelatedWorks(val) {
  if (Array.isArray(val)) return val.map(String);
  if (!val || typeof val !== "string") return [];
  return val
    .split(/[/／、,，|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatRelatedWorks(val) {
  const arr = dedupeArray(parseRelatedWorks(val), { works: true });
  return arr.length ? arr.join(" / ") : "";
}

function mapCategory(sec) {
  const cat = `${sec.category || ""} ${sec.type || ""}`;
  if (/电影|影院|拍摄/.test(cat)) return "电影";
  if (/戏剧|剧场|粤剧/.test(cat)) return "戏剧";
  if (/书店|图书馆/.test(cat)) return "书店";
  if (/散步|路线|湿地|公园|海滨|古村|街区/.test(cat)) return "散步";
  if (/故居|纪念馆|文学|历史|遗址|园林|博物馆|艺术|地标/.test(cat))
    return "文学";
  return "推荐";
}

function buildCoordinates(sec) {
  if (sec.coordinates && typeof sec.coordinates === "object") {
    const { lat, lng } = sec.coordinates;
    if (lat != null && lng != null) return { lat: Number(lat), lng: Number(lng) };
  }
  if (sec.lat != null && sec.lng != null)
    return { lat: Number(sec.lat), lng: Number(sec.lng) };
  return undefined;
}

function extractMergePayload(sec) {
  const payload = {};
  if (sec.description) payload.description = String(sec.description);
  if (sec.aiReason) payload.aiReason = String(sec.aiReason);
  const works = parseRelatedWorks(sec.relatedWorks);
  if (works.length) payload.relatedWorks = works;
  const people = toArray(sec.relatedPeople);
  if (people.length) payload.relatedPeople = people;
  const urls = toArray(sec.sourceUrls);
  if (urls.length) payload.sourceUrls = urls;
  const tags = dedupeArray([
    ...toArray(sec.tags),
    sec.type,
    sec.category,
  ].filter(Boolean));
  if (tags.length) payload.tags = tags;
  const images = toArray(sec.images);
  if (images.length) payload.images = images;
  if (sec.imageUrl && !images.length) payload.images = [sec.imageUrl];
  const coords = buildCoordinates(sec);
  if (coords) payload.coordinates = coords;
  if (sec.address) payload.address = String(sec.address);
  return payload;
}

function mergeFieldInto(target, key, secVal, isMainRecord) {
  let changed = false;

  if (key === "relatedWorks") {
    const existing = parseRelatedWorks(target.relatedWorks);
    const incoming = parseRelatedWorks(secVal);
    const merged = dedupeArray([...existing, ...incoming], { works: true });
    const formatted = formatRelatedWorks(merged);
    if (formatted && formatted !== (target.relatedWorks || "")) {
      if (!target.relatedWorks || merged.length > existing.length) {
        target.relatedWorks = formatted;
        changed = true;
      } else if (!isMainRecord || !target.relatedWorks) {
        target.relatedWorks = formatted;
        changed = true;
      }
    }
    return changed;
  }

  if (key === "aiReason") {
    const cur = (target.aiReason || "").trim();
    const inc = (secVal || "").trim();
    if (!inc) return false;
    if (!cur) {
      target.aiReason = inc;
      return true;
    }
    if (isMainRecord) return false;
    if (!cur.includes(inc.slice(0, Math.min(30, inc.length)))) {
      target.aiReason = inc;
      return true;
    }
    return false;
  }

  if (ARRAY_FIELDS.has(key)) {
    const existing = toArray(target[key]);
    const incoming = toArray(secVal);
    const merged = dedupeArray([...existing, ...incoming]);
    if (merged.length > existing.length) {
      target[key] = merged;
      return true;
    }
    if (!existing.length && merged.length) {
      target[key] = merged;
      return true;
    }
    return false;
  }

  if (key === "coordinates") {
    if (target.coordinates) return false;
    if (secVal) {
      target.coordinates = secVal;
      return true;
    }
    return false;
  }

  if (key === "description" || key === "address") {
    const cur = (target[key] || "").trim();
    const inc = (secVal || "").trim();
    if (!inc) return false;
    if (!cur) {
      target[key] = inc;
      return true;
    }
    if (isMainRecord) return false;
    return false;
  }

  if (key === "tags" && Array.isArray(target.tags)) {
    const existing = toArray(target.tags);
    const incoming = toArray(secVal);
    const merged = dedupeArray([...existing, ...incoming]);
    if (merged.length > existing.length) {
      target.tags = merged;
      return true;
    }
    return false;
  }

  return false;
}

function applyMergePayload(target, payload, isMainRecord) {
  let any = false;
  for (const key of MERGE_FIELDS) {
    if (payload[key] === undefined) continue;
    if (mergeFieldInto(target, key, payload[key], isMainRecord)) any = true;
  }
  return any;
}

function secToLiteraryPlace(sec) {
  const payload = extractMergePayload(sec);
  const tags =
    payload.tags ||
    dedupeArray([sec.type, sec.category].filter(Boolean));
  const works = formatRelatedWorks(sec.relatedWorks);
  const desc = sec.description || "";
  const poetic =
    desc.length > 0
      ? desc.length <= 48
        ? desc.endsWith("。")
          ? desc
          : desc + "。"
        : desc.slice(0, 45).replace(/[，,]$/, "") + "…"
      : "";

  const place = {
    id: sec.id,
    category: mapCategory(sec),
    city: sec.city,
    title: sec.name || sec.title || "未命名地点",
    location: sec.name || sec.address || "",
    currentLocationLabel: sec.address
      ? sec.address.replace(/^[^省市区县]+[省市区县]/, "").slice(0, 24) || "附近"
      : "附近",
    distance: "—",
    duration: String(sec.duration || "").match(/^约/)
      ? sec.duration
      : sec.duration
        ? `约${sec.duration}`
        : "约60分钟",
    tags: tags.length ? tags : ["文艺地点"],
    aiReason: sec.aiReason || desc || "",
    relatedWorks: works,
    poeticCaption: poetic,
    route: sec.address ? [sec.address.split("号")[0] + "号"].filter(Boolean) : [],
    imageUrl: sec.imageUrl || DEFAULT_IMAGE,
  };

  applyMergePayload(place, payload, false);
  return place;
}

function repairJsonText(text) {
  let fixed = text;
  fixed = fixed.replace(/,\s*([\]}])/g, "$1");
  return fixed;
}

function main() {
  const useSnapshot = process.argv.includes("--from-snapshot");
  let mainRaw = fs.readFileSync(
    useSnapshot ? snapshotPath : mainPath,
    "utf8"
  );
  let secRaw = fs.readFileSync(secPath, "utf8");
  mainRaw = repairJsonText(mainRaw);
  secRaw = repairJsonText(secRaw);

  let mainDb;
  let secList;
  try {
    mainDb = JSON.parse(mainRaw);
  } catch (e) {
    throw new Error(`主文件 JSON 解析失败: ${e.message}`);
  }
  try {
    secList = JSON.parse(secRaw);
  } catch (e) {
    throw new Error(`第二文件 JSON 解析失败: ${e.message}`);
  }

  if (!Array.isArray(secList)) {
    throw new Error("第二文件应为数组");
  }

  const ORIGINAL_IDS = new Set(mainDb.places.map((p) => p.id));
  const originalPlaces = mainDb.places.map((p) => JSON.parse(JSON.stringify(p)));
  const places = mainDb.places.map((p) => JSON.parse(JSON.stringify(p)));

  const duplicates = [];
  const updatedLabels = [];
  let addedCount = 0;
  let updatedCount = 0;

  const manualPairs = [
    ["gz-shamian", "沙面岛文学散步"],
    ["gz-shamian", "沙面"],
    ["gz-yongqingfang", "粤剧艺术博物馆"],
    ["gz-fangsuomuseum", "方所书店"],
    ["gz-fangsuomuseum", "方所"],
    ["sz-nantou", "南头古城"],
    ["fs-ancienttown", "岭南新天地"],
    ["fs-ancienttown", "岭南天地"],
    ["zh-lovers-road", "情侣路滨海散步"],
    ["zh-lovers-road", "情侣路"],
    ["dg-keyuan", "东莞可园"],
    ["dg-keyuan", "可园"],
    ["gz-haizhu", "海珠湿地公园"],
  ];

  for (const sec of secList) {
    let idx = findMainIndex(originalPlaces, sec);
    let matchedMainId = idx >= 0 ? originalPlaces[idx].id : null;

    if (idx < 0) {
      for (const [mainId, keyword] of manualPairs) {
        if (
          sec.name?.includes(keyword) ||
          normalizeName(sec.name).includes(normalizeName(keyword))
        ) {
          const mi = places.findIndex((p) => p.id === mainId);
          if (mi >= 0) {
            idx = mi;
            matchedMainId = mainId;
            break;
          }
        }
      }
    } else {
      matchedMainId = originalPlaces[idx].id;
      idx = places.findIndex((p) => p.id === matchedMainId);
    }

    const payload = extractMergePayload(sec);

    if (idx >= 0) {
      const mainPlace = places[idx];
      const label = `${mainPlace.location || mainPlace.title} ↔ ${sec.name}`;
      duplicates.push(label);
      const changed = applyMergePayload(mainPlace, payload, true);
      if (changed) {
        updatedCount++;
        updatedLabels.push(label);
      }
      if (!mainPlace.duration && sec.duration) {
        mainPlace.duration = String(sec.duration).match(/^约/)
          ? sec.duration
          : `约${sec.duration}`;
      }
      if (sec.address && mainPlace.currentLocationLabel === "附近") {
        mainPlace.currentLocationLabel = sec.address
          .replace(/^[^省市区县]+[省市区县]/, "")
          .slice(0, 24);
      }
    } else {
      const newPlace = secToLiteraryPlace(sec);
      places.push(newPlace);
      addedCount++;
    }
  }

  mainDb.places = places;
  mainDb.meta = {
    ...mainDb.meta,
    version: "1.1.0",
    description: "广东文艺地点本地数据库（已合并扩充数据）",
  };

  const out = JSON.stringify(mainDb, null, 2) + "\n";
  JSON.parse(out);
  fs.writeFileSync(mainPath, out, "utf8");

  console.log("=== 合并结果 ===");
  console.log("新增地点数量:", addedCount);
  console.log("合并更新的地点数量:", updatedCount);
  console.log("合并后总地点数:", places.length);
  console.log("\n重复地点列表（共 %d 组）:", duplicates.length);
  duplicates.forEach((d) => console.log("  -", d));
  if (updatedLabels.length) {
    console.log("\n实际字段有补充的重复项:");
    updatedLabels.forEach((d) => console.log("  *", d));
  }
}

main();
