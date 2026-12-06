"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X, Star } from "lucide-react";
import { Release } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface ReleasesManagerProps {
  releases: Release[];
  onChange: (next: Release[]) => void;
  onNotify: (msg: string) => void;
}

const RELEASE_TYPES: Release["type"][] = [
  "Album",
  "Single",
  "Live Session",
  "EP",
];

const EMPTY_FORM = {
  title: "",
  type: "Album" as Release["type"],
  year: String(new Date().getFullYear()),
  duration: "",
  coverImage: "",
  description: "",
  featured: false,
  spotify: "",
  appleMusic: "",
  youtube: "",
  facebook: "",
};

export default function ReleasesManager({
  releases,
  onChange,
  onNotify,
}: ReleasesManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(release: Release) {
    setEditingId(release.id);
    setForm({
      title: release.title,
      type: release.type,
      year: release.year,
      duration: release.duration,
      coverImage: release.coverImage,
      description: release.description,
      featured: Boolean(release.featured),
      spotify: release.links.spotify || "",
      appleMusic: release.links.appleMusic || "",
      youtube: release.links.youtube || "",
      facebook: release.links.facebook || "",
    });
    setError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      type: form.type,
      year: form.year,
      duration: form.duration,
      coverImage: form.coverImage,
      description: form.description,
      featured: form.featured,
      links: {
        spotify: form.spotify,
        appleMusic: form.appleMusic,
        youtube: form.youtube,
        facebook: form.facebook,
      },
    };

    try {
      const url = editingId ? `/api/releases/${editingId}` : "/api/releases";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Không thể lưu sản phẩm âm nhạc.");
      } else {
        if (editingId) {
          onChange(releases.map((r) => (r.id === editingId ? data : r)));
          onNotify("Đã cập nhật sản phẩm âm nhạc thành công.");
        } else {
          onChange([data, ...releases]);
          onNotify("Đã thêm sản phẩm âm nhạc mới.");
        }
        setModalOpen(false);
      }
    } catch {
      setError("Lỗi kết nối khi lưu sản phẩm âm nhạc.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Bạn chắc chắn muốn xóa sản phẩm âm nhạc này?")) return;
    try {
      const res = await fetch(`/api/releases/${id}`, { method: "DELETE" });
      if (res.ok) {
        onChange(releases.filter((r) => r.id !== id));
        onNotify("Đã xóa sản phẩm âm nhạc.");
      }
    } catch {
      onNotify("Không thể xóa sản phẩm âm nhạc.");
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Quản lý Album, Single, EP và Live Session hiển thị trong mục Âm Nhạc &
          Tuyển Tập.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="cursor-pointer inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm âm nhạc
        </button>
      </div>

      {releases.length === 0 ? (
        <div className="mt-6 border border-white/10 bg-surface p-12 text-center text-sm text-muted">
          Chưa có sản phẩm âm nhạc nào. Nhấn &ldquo;Thêm sản phẩm âm nhạc&rdquo;
          để bắt đầu.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {releases.map((release) => (
            <div
              key={release.id}
              className="flex flex-col gap-4 border border-white/10 bg-surface p-5 sm:flex-row"
            >
              <div className="h-32 w-32 shrink-0 overflow-hidden border border-white/10 bg-obsidian">
                <MediaImage
                  src={release.coverImage}
                  alt={release.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                    <span className="border border-gold/40 bg-gold/10 px-2 py-0.5 text-gold">
                      {release.type}
                    </span>
                    <span className="text-muted">
                      {release.year} • {release.duration}
                    </span>
                    {release.featured && (
                      <span className="inline-flex items-center gap-1 text-gold">
                        <Star className="h-3 w-3 fill-current" /> Mới phát hành
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-ivory">
                    {release.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {release.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                  <div className="flex flex-wrap gap-2 text-[11px] text-muted">
                    {release.links.spotify && <span>Spotify</span>}
                    {release.links.appleMusic && <span>Apple Music</span>}
                    {release.links.youtube && <span>YouTube</span>}
                    {release.links.facebook && <span>Facebook</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(release)}
                      aria-label="Sửa sản phẩm"
                      className="cursor-pointer border border-white/15 p-2 text-muted transition-colors hover:border-gold hover:text-gold"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(release.id)}
                      aria-label="Xóa sản phẩm"
                      className="cursor-pointer border border-white/15 p-2 text-muted transition-colors hover:border-red-400 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit Release */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-obsidian/85 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl border border-white/15 bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl text-ivory">
                {editingId
                  ? "Cập Nhật Sản Phẩm Âm Nhạc"
                  : "Thêm Sản Phẩm Âm Nhạc Mới"}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Tên Album / Ca khúc *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Ánh Sáng Trong Đêm"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Loại sản phẩm *
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as Release["type"],
                      })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {RELEASE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Năm phát hành *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Thời lượng / Số ca khúc *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    placeholder="38 phút • 9 ca khúc"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link ảnh bìa (Facebook / nguồn ngoài) *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.coverImage}
                    onChange={(e) =>
                      setForm({ ...form, coverImage: e.target.value })
                    }
                    placeholder="https://scontent...fbcdn.net/... hoặc /images/album-1.jpg"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-ivory/85">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-gold"
                    />
                    Gắn nhãn &ldquo;Mới phát hành&rdquo;
                  </label>
                </div>
                <div className="sm:col-span-4">
                  <div className="h-28 w-full overflow-hidden border border-white/10 bg-obsidian">
                    <MediaImage
                      src={form.coverImage}
                      alt="Xem trước ảnh bìa"
                      fallbackText="Xem trước"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Mô tả sản phẩm *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Giới thiệu ngắn về album hoặc đĩa đơn..."
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link Spotify (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.spotify}
                    onChange={(e) =>
                      setForm({ ...form, spotify: e.target.value })
                    }
                    placeholder="https://open.spotify.com/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link Apple Music (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.appleMusic}
                    onChange={(e) =>
                      setForm({ ...form, appleMusic: e.target.value })
                    }
                    placeholder="https://music.apple.com/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link YouTube (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.youtube}
                    onChange={(e) =>
                      setForm({ ...form, youtube: e.target.value })
                    }
                    placeholder="https://youtube.com/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link Facebook (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.facebook}
                    onChange={(e) =>
                      setForm({ ...form, facebook: e.target.value })
                    }
                    placeholder="https://facebook.com/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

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
                  {saving ? "Đang lưu..." : "Lưu sản phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

