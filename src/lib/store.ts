import { promises as fs } from "fs";
import path from "path";
import {
  ArtistProfile,
  BookingRequest,
  FeaturedVideo,
  GalleryItem,
  Release,
  Show,
} from "@/types/artist";
import {
  artistProfile as INITIAL_PROFILE,
  defaultSiteCopy,
  featuredVideos as INITIAL_VIDEOS,
  galleryItems as INITIAL_GALLERY,
  releases as INITIAL_RELEASES,
} from "@/data/artist";

const DATA_DIR = path.join(process.cwd(), "data");
const SHOWS_FILE = path.join(DATA_DIR, "shows.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const PROFILE_FILE = path.join(DATA_DIR, "profile.json");
const RELEASES_FILE = path.join(DATA_DIR, "releases.json");
const GALLERY_FILE = path.join(DATA_DIR, "gallery.json");
const VIDEOS_FILE = path.join(DATA_DIR, "videos.json");

const INITIAL_SHOWS: Show[] = [
  {
    id: "show-hcm-dec-2026",
    title: "Nocturne Acoustic Night — Đêm Nhạc Giới Thiệu Album",
    dateTime: "2026-12-12T20:00:00+07:00",
    venue: "Nhà Hát Thành Phố",
    city: "TP. Hồ Chí Minh",
    status: "upcoming",
    ticketUrl: "https://ticketbox.vn",
    mapsUrl: "https://maps.google.com/?q=Saigon+Opera+House",
    note: "Đêm diễn giới thiệu trọn vẹn 9 ca khúc trong album Ánh Sáng Trong Đêm cùng dàn nhạc dây.",
  },
  {
    id: "show-hn-dec-2026",
    title: "Lâm An Live in Hanoi — Phím Đàn Mùa Đông",
    dateTime: "2026-12-20T20:00:00+07:00",
    venue: "Nhà Hát Hồ Gươm",
    city: "Hà Nội",
    status: "upcoming",
    ticketUrl: "https://ticketbox.vn",
    mapsUrl: "https://maps.google.com/?q=Ho+Guom+Opera+Hanoi",
    note: "Khách mời đặc biệt sẽ được công bố trước đêm diễn 7 ngày.",
  },
  {
    id: "show-private-jan-2027",
    title: "Private Gala Dinner",
    dateTime: "2027-01-09T19:30:00+07:00",
    venue: "Sự kiện riêng tư",
    city: "Đà Nẵng",
    status: "private",
    note: "Lịch trình đã được đặt kín.",
  },
  {
    id: "show-dalat-jan-2027",
    title: "Chiều Trên Đồi Thông — Sunset Live Session",
    dateTime: "2027-01-23T17:00:00+07:00",
    venue: "Lululola Coffee & Stage",
    city: "Đà Lạt",
    status: "sold_out",
    ticketUrl: "https://ticketbox.vn",
    mapsUrl: "https://maps.google.com/?q=Da+Lat",
    note: "Toàn bộ hạng vé đã được đặt hết.",
  },
  {
    id: "show-hcm-oct-2026",
    title: "Minishow: Một Người Ở Lại",
    dateTime: "2026-10-18T20:30:00+07:00",
    venue: "Phòng Trà Bến Thành",
    city: "TP. Hồ Chí Minh",
    status: "sold_out",
    note: "Đêm nhạc tri ân khán giả thân thiết.",
  },
];

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

export function getStorageMode(): "redis" | "local" {
  return getRedisConfig() ? "redis" : "local";
}

async function redisCommand<T = unknown>(
  command: (string | number)[]
): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error("Upstash Redis chưa được cấu hình.");
  }

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  const text = await res.text();
  let parsed: { result?: T; error?: string } = {};
  try {
    parsed = JSON.parse(text) as { result?: T; error?: string };
  } catch {
    if (!res.ok) {
      throw new Error(`Lỗi Upstash Redis (${res.status}): ${text.slice(0, 120)}`);
    }
  }

  if (!res.ok || parsed.error) {
    throw new Error(
      `Lỗi Upstash Redis (${res.status}): ${parsed.error || text.slice(0, 120)}`
    );
  }

  return parsed.result as T;
}

async function redisGet<T>(key: string): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const raw = await redisCommand<string | null>(["GET", key]);
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "string") {
    return JSON.parse(raw) as T;
  }
  return raw as T;
}

async function redisSet<T>(key: string, value: T): Promise<void> {
  const cfg = getRedisConfig();
  if (!cfg) return;

  await redisCommand(["SET", key, JSON.stringify(value)]);
}

async function readLocalSeed<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readStore<T>(
  redisKey: string,
  filePath: string,
  fallback: T
): Promise<T> {
  if (getRedisConfig()) {
    try {
      const remote = await redisGet<T>(redisKey);
      if (remote !== null) return remote;

      const seed = await readLocalSeed<T>(filePath, fallback);
      await redisSet(redisKey, seed);
      return seed;
    } catch {
      return readLocalSeed<T>(filePath, fallback);
    }
  }

  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    try {
      await ensureDataDir();
      await fs.writeFile(filePath, JSON.stringify(fallback, null, 2), "utf-8");
    } catch {
      // Read-only filesystem (e.g. Vercel without Redis) — return fallback gracefully
    }
    return fallback;
  }
}

async function writeStore<T>(
  redisKey: string,
  filePath: string,
  value: T
): Promise<void> {
  if (getRedisConfig()) {
    await redisSet(redisKey, value);
    return;
  }

  try {
    await ensureDataDir();
    await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf-8");
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      throw new Error(
        "Môi trường Vercel chỉ đọc — hãy kết nối Upstash Redis trong Vercel Storage để lưu thay đổi."
      );
    }
    throw err;
  }
}

export async function getShows(): Promise<Show[]> {
  const data = await readStore<Show[]>("singer:shows", SHOWS_FILE, INITIAL_SHOWS);
  return Array.isArray(data) ? data : INITIAL_SHOWS;
}

export async function saveShows(shows: Show[]): Promise<void> {
  await writeStore("singer:shows", SHOWS_FILE, shows);
}

export async function getBookings(): Promise<BookingRequest[]> {
  const data = await readStore<BookingRequest[]>(
    "singer:bookings",
    BOOKINGS_FILE,
    []
  );
  return Array.isArray(data) ? data : [];
}

export async function addBooking(booking: BookingRequest): Promise<void> {
  const existing = await getBookings();
  existing.unshift(booking);
  await writeStore("singer:bookings", BOOKINGS_FILE, existing);
}

export async function getArtistProfile(): Promise<ArtistProfile> {
  const parsed = await readStore<Partial<ArtistProfile>>(
    "singer:profile",
    PROFILE_FILE,
    INITIAL_PROFILE
  );
  return {
    ...INITIAL_PROFILE,
    ...parsed,
    socials: {
      ...INITIAL_PROFILE.socials,
      ...(parsed.socials || {}),
    },
    siteCopy: {
      ...defaultSiteCopy,
      ...(parsed.siteCopy || {}),
    },
    fullBio:
      Array.isArray(parsed.fullBio) && parsed.fullBio.length > 0
        ? parsed.fullBio
        : INITIAL_PROFILE.fullBio,
    highlights: Array.isArray(parsed.highlights)
      ? parsed.highlights
      : INITIAL_PROFILE.highlights,
  };
}

export async function saveArtistProfile(profile: ArtistProfile): Promise<void> {
  await writeStore("singer:profile", PROFILE_FILE, profile);
}

export async function getReleases(): Promise<Release[]> {
  const data = await readStore<Release[]>(
    "singer:releases",
    RELEASES_FILE,
    INITIAL_RELEASES
  );
  return Array.isArray(data) ? data : INITIAL_RELEASES;
}

export async function saveReleases(items: Release[]): Promise<void> {
  await writeStore("singer:releases", RELEASES_FILE, items);
}

export async function getGallery(): Promise<GalleryItem[]> {
  const data = await readStore<GalleryItem[]>(
    "singer:gallery",
    GALLERY_FILE,
    INITIAL_GALLERY
  );
  return Array.isArray(data) ? data : INITIAL_GALLERY;
}

export async function saveGallery(items: GalleryItem[]): Promise<void> {
  await writeStore("singer:gallery", GALLERY_FILE, items);
}

export async function getVideos(): Promise<FeaturedVideo[]> {
  const data = await readStore<FeaturedVideo[]>(
    "singer:videos",
    VIDEOS_FILE,
    INITIAL_VIDEOS
  );
  return Array.isArray(data) ? data : INITIAL_VIDEOS;
}

export async function saveVideos(items: FeaturedVideo[]): Promise<void> {
  await writeStore("singer:videos", VIDEOS_FILE, items);
}
