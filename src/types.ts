export type Category =
  | "文学"
  | "电影"
  | "戏剧"
  | "书店"
  | "散步"
  | "推荐";

export interface LiteraryPlace {
  id: string;
  category: Category;
  city: string;
  title: string;
  location: string;
  currentLocationLabel: string;
  distance: string;
  duration: string;
  tags: string[];
  aiReason: string;
  relatedWorks: string;
  poeticCaption: string;
  route: string[];
  imageUrl: string;
}

export interface PlacesDatabase {
  meta: {
    region: string;
    version: string;
    description: string;
  };
  places: LiteraryPlace[];
}

export type BottomTab = "home" | "discover" | "route" | "saved" | "profile";
