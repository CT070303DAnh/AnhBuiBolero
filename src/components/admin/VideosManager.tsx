"use client";

import { useState } from "react";
import {
  Info,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
  ExternalLink,
} from "lucide-react";
import {
  FeaturedVideo,
  VideoOrientation,
  VideoPlatform,
} from "@/types/artist";
import { detectVideoMeta, getVideoEmbedUrl } from "@/lib/videoEmbed";

interface VideosManagerProps {
  videos: FeaturedVideo[];
  onChange: (next: FeaturedVideo[]) => void;
  onNotify: (msg: string) => void;
}

const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: "YouTube",
  facebook: "Facebook",
  tiktok: "TikTok",
};

const ORIENTATION_LABELS: Record<VideoOrientation, string> = {
  landscape: "Ngang (16:9) — khung hiển thị 4 video",
  portrait: "Dọc (9:16) — khung hiển thị 6 video",
};

const EMPTY_FORM = {
  title: "",
  subtitle: "",
  platform: "youtube" as VideoPlatform,
  url: "",
  orientation: "landscape" as VideoOrientation,
  featured: false,
};

export default function VideosManager({
  videos,
  onChange,
  onNotify,
}: VideosManagerProps) {
  const [filterPlatform, setFilterPlatform] = useState<"all" | VideoPlatform>(
    "all"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate(defaultPlatform?: VideoPlatform) {
    setEditingId(null);
    const plat = defaultPlatform || "youtube";
    setForm({
      ...EMPTY_FORM,
      platform: plat,
      orientation: plat === "tiktok" ? "portrait" : "landscape",
    });
    setError(null);
    setModalOpen(true);
  }

  function openEdit(video: FeaturedVideo) {
    setEditingId(video.id);
    setForm({
      title: video.title,
      subtitle: video.subtitle || "",
      platform: video.platform,
      url: video.url,
      orientation: video.orientation,
      featured: Boolean(video.featured),
    });
    setError(null);
    setModalOpen(true);
  }

  function handleUrlChange(nextUrl: string) {
    const meta = detectVideoMeta(nextUrl);
    setForm((prev) => ({
      ...prev,
      url: nextUrl,
      platform: meta.platform || prev.platform,
      orientation: meta.platform ? meta.orientation : prev.orientation,
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const url = editingId ? `/api/videos/${editingId}` : "/api/videos";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Không thể lưu video.");
      } else {
        if (editingId) {
          onChange(videos.map((v) => (v.id === editingId ? data : v)));
          onNotify("Đã cập nhật video nổi bật thành công.");
        } else {
          onChange([data, ...videos]);
          onNotify("Đã thêm video nổi bật mới.");
        }
        setModalOpen(false);
      }
    } catch {
      setError("Lỗi kết nối khi lưu video.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Bạn chắc chắn muốn xóa video này?")) return;
    try {
      const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
      if (res.ok) {
        onChange(videos.filter((v) => v.id !== id));
        onNotify("Đã xóa video.");
      }
    } catch {
      onNotify("Không thể xóa video.");
    }
  }

  const filtered =
    filterPlatform === "all"
      ? videos
      : videos.filter((v) => v.platform === filterPlatform);

  const countByPlatform = {
    youtube: videos.filter((v) => v.platform === "youtube").length,
    facebook: videos.filter((v) => v.platform === "facebook").length,
    tiktok: videos.filter((v) => v.platform === "tiktok").length,
  };

  const previewEmbed = getVideoEmbedUrl(form.url, form.platform);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap border border-white/10 bg-surface p-1">
          {(
            [
              ["all", `Tất cả (${videos.length})`],
              ["youtube", `YouTube (${countByPlatform.youtube})`],
              ["facebook", `Facebook (${countByPlatform.facebook})`],
              ["tiktok", `TikTok (${countByPlatform.tiktok})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterPlatform(key)}
              className={`cursor-pointer px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                filterPlatform === key
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            openCreate(filterPlatform === "all" ? "youtube" : filterPlatform)
          }
          className="cursor-pointer inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          Thêm video nổi bật
        </button>
      </div>

      <div className="mt-5 flex items-start gap-3 border border-gold/30 bg-gold/5 px-5 py-3.5 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <div>
          <span className="text-ivory">Tự động nhận diện nền tảng & khung hình:</span>{" "}
          Dán trực tiếp link YouTube (Watch / Shorts), Facebook (Video / Reels /
          Watch) hoặc TikTok (dạng đầy đủ{" "}
          <code className="text-gold/90">
            https://www.tiktok.com/@ten/video/...
          </code>
          ). Trên trang chủ, mỗi nền tảng có 1 khung riêng hiển thị{" "}
          <strong className="text-ivory">4 video ngang (16:9)</strong> hoặc{" "}
          <strong className="text-ivory">6 video dọc (9:16)</strong>.
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 border border-white/10 bg-surface p-12 text-center text-sm text-muted">
          Chưa có video nào trong mục này. Nhấn &ldquo;Thêm video nổi bật&rdquo;
          để nhúng link.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((video) => (
            <div
              key={video.id}
              className="flex flex-col justify-between gap-4 border border-white/10 bg-surface p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                  <span className="border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-gold">
                    {PLATFORM_LABELS[video.platform]}
                  </span>
                  <span className="border border-white/10 bg-obsidian px-2.5 py-0.5 text-muted">
                    {video.orientation === "portrait"
                      ? "Dọc 9:16"
                      : "Ngang 16:9"}
                  </span>
                  {video.featured && (
                    <span className="inline-flex items-center gap-1 text-gold">
                      <Star className="h-3 w-3 fill-current" /> Nổi bật
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-serif text-2xl text-ivory">
                  {video.title}
                </h3>
                {video.subtitle && (
                  <p className="mt-1 text-xs text-muted">{video.subtitle}</p>
                )}
                <p className="mt-2 truncate text-[11px] text-muted/75">
                  {video.url}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/8 pt-3">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-gold/85 hover:text-gold"
                >
                  Mở link gốc <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(video)}
                    aria-label="Sửa video"
                    className="cursor-pointer border border-white/15 p-2 text-muted transition-colors hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(video.id)}
                    aria-label="Xóa video"
                    className="cursor-pointer border border-white/15 p-2 text-muted transition-colors hover:border-red-400 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit Video */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-obsidian/85 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl border border-white/15 bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl text-ivory">
                {editingId ? "Cập Nhật Video Nổi Bật" : "Thêm Video Nổi Bật"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-muted hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Link Video (YouTube / Facebook / TikTok) *
                </label>
                <input
                  required
                  type="url"
                  value={form.url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... hoặc link Facebook / TikTok"
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Nền tảng (khung hiển thị) *
                  </label>
                  <select
                    value={form.platform}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        platform: e.target.value as VideoPlatform,
                      })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {Object.entries(PLATFORM_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Định dạng video *
                  </label>
                  <select
                    value={form.orientation}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        orientation: e.target.value as VideoOrientation,
                      })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {Object.entries(ORIENTATION_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Tiêu đề video *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Ánh Sáng Trong Đêm — Live Session"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Mô tả ngắn (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) =>
                      setForm({ ...form, subtitle: e.target.value })
                    }
                    placeholder="Phòng trà Không Tên • 2026"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ivory/85">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-gold"
                />
                Gắn nhãn &ldquo;Nổi bật&rdquo;
              </label>

              {/* Live Embed Preview */}
              {previewEmbed && (
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-gold">
                    Xem trước khung nhúng
                  </p>
                  <div
                    className={`mx-auto overflow-hidden border border-white/10 bg-black ${
                      form.orientation === "portrait"
                        ? "aspect-[9/16] max-h-72"
                        : "aspect-video max-h-60 w-full"
                    }`}
                  >
                    <iframe
                      src={previewEmbed}
                      title="Video preview"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer border border-white/15 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-muted hover:text-ivory"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer bg-gold px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian hover:bg-gold-hover disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

