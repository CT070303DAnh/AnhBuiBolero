"use client";

import { useState } from "react";
import { Info, Pencil, Plus, Trash2, X } from "lucide-react";
import { GalleryItem } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface GalleryManagerProps {
  items: GalleryItem[];
  onChange: (next: GalleryItem[]) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES: GalleryItem["category"][] = [
  "Editorial",
  "Sân khấu",
  "Hậu trường",
];

const ASPECT_LABELS: Record<GalleryItem["aspect"], string> = {
  wide: "Khung rộng (Ngang)",
  square: "Khung vuông",
  portrait: "Khung dọc (Chân dung)",
};

const EMPTY_FORM = {
  src: "",
  caption: "",
  alt: "",
  category: "Sân khấu" as GalleryItem["category"],
  aspect: "wide" as GalleryItem["aspect"],
};

export default function GalleryManager({
  items,
  onChange,
  onNotify,
}: GalleryManagerProps) {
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

  function openEdit(item: GalleryItem) {
    setEditingId(item.id);
    setForm({
      src: item.src,
      caption: item.caption,
      alt: item.alt,
      category: item.category,
      aspect: item.aspect,
    });
    setError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const url = editingId ? `/api/gallery/${editingId}` : "/api/gallery";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Không thể lưu hình ảnh.");
      } else {
        if (editingId) {
          onChange(items.map((item) => (item.id === editingId ? data : item)));
          onNotify("Đã cập nhật hình ảnh thành công.");
        } else {
          onChange([data, ...items]);
          onNotify("Đã thêm hình ảnh mới vào thư viện.");
        }
        setModalOpen(false);
      }
    } catch {
      setError("Lỗi kết nối khi lưu hình ảnh.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Bạn chắc chắn muốn xóa hình ảnh này?")) return;
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      if (res.ok) {
        onChange(items.filter((item) => item.id !== id));
        onNotify("Đã xóa hình ảnh khỏi thư viện.");
      }
    } catch {
      onNotify("Không thể xóa hình ảnh.");
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Nhúng trực tiếp link hình ảnh từ Facebook hoặc các nguồn lưu trữ ảnh
          khác để hiển thị trong mục Hình Ảnh & Sân Khấu.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="cursor-pointer inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          Thêm link hình ảnh
        </button>
      </div>

      <div className="mt-5 flex items-start gap-3 border border-gold/30 bg-gold/5 px-5 py-3.5 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <span>
          Cách lấy link ảnh Facebook: Mở ảnh trên Facebook → chuột phải chọn{" "}
          <strong className="text-ivory">Sao chép địa chỉ hình ảnh</strong> →
          dán vào ô Đường dẫn hình ảnh. Hỗ trợ mọi link ảnh trực tiếp (
          <code className="text-gold/90">fbcdn.net</code>, Imgur, Cloudinary,
          hoặc ảnh nội bộ <code className="text-gold/90">/images/...</code>).
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 border border-white/10 bg-surface p-12 text-center text-sm text-muted">
          Chưa có hình ảnh nào trong thư viện.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col border border-white/10 bg-surface"
            >
              <div className="relative h-56 overflow-hidden bg-obsidian">
                <MediaImage
                  src={item.src}
                  alt={item.alt}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 border border-gold/40 bg-obsidian/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold backdrop-blur-sm">
                  {item.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="font-serif text-xl text-ivory">
                    {item.caption}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted">
                    {ASPECT_LABELS[item.aspect]}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] text-muted/70">
                    {item.src}
                  </p>
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-white/8 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Sửa hình ảnh"
                    className="cursor-pointer border border-white/15 p-2 text-muted transition-colors hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Xóa hình ảnh"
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

      {/* Modal Add / Edit Gallery Item */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-obsidian/85 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-xl border border-white/15 bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl text-ivory">
                {editingId ? "Cập Nhật Hình Ảnh" : "Thêm Hình Ảnh Từ Link"}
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
                  Link hình ảnh (Facebook / nguồn ngoài) *
                </label>
                <input
                  required
                  type="text"
                  value={form.src}
                  onChange={(e) => setForm({ ...form, src: e.target.value })}
                  placeholder="https://scontent...fbcdn.net/..."
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="h-52 w-full overflow-hidden border border-white/10 bg-obsidian">
                <MediaImage
                  src={form.src}
                  alt={form.caption || "Xem trước hình ảnh"}
                  fallbackText="Dán link ảnh ở trên để xem trước"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Chú thích hiển thị trên ảnh *
                </label>
                <input
                  required
                  type="text"
                  value={form.caption}
                  onChange={(e) =>
                    setForm({ ...form, caption: e.target.value })
                  }
                  placeholder="Live in Concert — Nhà hát Thành phố"
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Danh mục *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as GalleryItem["category"],
                      })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Tỷ lệ khung hiển thị *
                  </label>
                  <select
                    value={form.aspect}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        aspect: e.target.value as GalleryItem["aspect"],
                      })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {Object.entries(ASPECT_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Mô tả ảnh SEO / Alt text (tùy chọn)
                </label>
                <input
                  type="text"
                  value={form.alt}
                  onChange={(e) => setForm({ ...form, alt: e.target.value })}
                  placeholder="Để trống sẽ tự dùng chú thích"
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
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
                  {saving ? "Đang lưu..." : "Lưu hình ảnh"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

