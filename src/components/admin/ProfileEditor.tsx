"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Save, Trash2, Info } from "lucide-react";
import { ArtistProfile } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface ProfileEditorProps {
  profile: ArtistProfile;
  onSaved: (updated: ArtistProfile) => void;
  onNotify: (msg: string) => void;
}

export default function ProfileEditor({
  profile,
  onSaved,
  onNotify,
}: ProfileEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState<ArtistProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  function patchForm(updater: (prev: ArtistProfile) => ArtistProfile) {
    setSavedAt(null);
    setError(null);
    setForm(updater);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedAt(null);

    const cleanedBio = form.fullBio.map((p) => p.trim()).filter(Boolean);
    const cleanedHighlights = form.highlights.filter(
      (h) => h.label.trim() && h.value.trim()
    );

    const payload: ArtistProfile = {
      ...form,
      fullBio: cleanedBio.length > 0 ? cleanedBio : [""],
      highlights: cleanedHighlights,
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let data: ArtistProfile & { error?: string } = {} as ArtistProfile & {
        error?: string;
      };
      try {
        data = JSON.parse(text);
      } catch {
        // Non-JSON response
      }

      if (!res.ok) {
        setError(
          data.error ||
            (res.status === 401
              ? "Phiên đăng nhập hết hạn. Vui lòng tải lại trang (F5) và đăng nhập lại."
              : `Không thể lưu nội dung (Mã lỗi ${res.status}).`)
        );
      } else {
        setForm(data);
        onSaved(data);
        const timeStr = new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        setSavedAt(timeStr);
        onNotify(`Đã lưu nội dung & hồ sơ lúc ${timeStr}.`);
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối khi lưu nội dung. Hãy kiểm tra server local còn đang chạy không.");
    } finally {
      setSaving(false);
    }
  }

  function updateParagraph(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      fullBio: prev.fullBio.map((p, i) => (i === index ? value : p)),
    }));
  }

  function addParagraph() {
    setForm((prev) => ({ ...prev, fullBio: [...prev.fullBio, ""] }));
  }

  function removeParagraph(index: number) {
    if (form.fullBio.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      fullBio: prev.fullBio.filter((_, i) => i !== index),
    }));
  }

  function updateHighlight(
    index: number,
    field: "label" | "value",
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h, i) =>
        i === index ? { ...h, [field]: value } : h
      ),
    }));
  }

  function addHighlight() {
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, { label: "", value: "" }],
    }));
  }

  function removeHighlight(index: number) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
      {/* Top quick-save bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-surface/90 px-5 py-3.5">
        <div className="text-xs text-muted">
          {error ? (
            <span className="text-red-300">{error}</span>
          ) : savedAt ? (
            <span className="inline-flex items-center gap-1.5 text-gold">
              <Check className="h-3.5 w-3.5" />
              Đã lưu thành công lúc {savedAt}
            </span>
          ) : (
            <span>Chỉnh sửa xong bấm nút Lưu để cập nhật ngay lên trang chủ.</span>
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer inline-flex items-center gap-2 bg-gold px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Đang lưu..." : "Lưu nội dung"}
        </button>
      </div>
      {/* Facebook image link hint */}
      <div className="flex items-start gap-3 border border-gold/30 bg-gold/5 px-5 py-4 text-xs leading-relaxed text-ivory/85">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <div>
          <p className="font-medium text-gold">
            Mẹo nhúng link hình ảnh từ Facebook hoặc nguồn bên ngoài:
          </p>
          <p className="mt-1 text-muted">
            Mở ảnh trên Facebook → chuột phải vào ảnh → chọn{" "}
            <span className="text-ivory">Sao chép địa chỉ hình ảnh</span> (Copy
            image address) rồi dán link trực tiếp (dạng{" "}
            <code className="text-gold/90">https://scontent...fbcdn.net/...</code>
            ) vào các ô đường dẫn ảnh bên dưới. Khung xem trước sẽ hiển thị ngay
            lập tức.
          </p>
        </div>
      </div>

      {/* 1. Hero & Core Profile */}
      <section className="border border-white/10 bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ivory">
          Thông Tin Chính & Ảnh Bìa
        </h2>
        <p className="mt-1 text-xs text-muted">
          Hiển thị ở thanh điều hướng, phần đầu trang (Hero) và tiêu đề trình
          duyệt.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Nghệ danh *
            </label>
            <input
              required
              type="text"
              value={form.stageName}
              onChange={(e) => setForm({ ...form, stageName: e.target.value })}
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Dòng giới thiệu ngắn (Tagline) *
            </label>
            <input
              required
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
            Mô tả ngắn ở đầu trang (Hero) *
          </label>
          <textarea
            required
            rows={3}
            value={form.shortBio}
            onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
            className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Link ảnh nền đầu trang (Hero) *
            </label>
            <input
              required
              type="text"
              value={form.heroImage}
              onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
              placeholder="https://scontent... hoặc /images/hero.jpg"
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <div className="mt-3 h-44 overflow-hidden border border-white/10 bg-obsidian">
              <MediaImage
                src={form.heroImage}
                alt="Xem trước ảnh Hero"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Link ảnh phần Tiểu sử / Sân khấu *
            </label>
            <input
              required
              type="text"
              value={form.stageImage}
              onChange={(e) => setForm({ ...form, stageImage: e.target.value })}
              placeholder="https://scontent... hoặc /images/stage.jpg"
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <div className="mt-3 h-44 overflow-hidden border border-white/10 bg-obsidian">
              <MediaImage
                src={form.stageImage}
                alt="Xem trước ảnh Sân khấu"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Biography & Milestones */}
      <section className="border border-white/10 bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-ivory">
              Tiểu Sử & Cột Mốc Nghệ Thuật
            </h2>
            <p className="mt-1 text-xs text-muted">
              Các đoạn văn tiểu sử và con số nổi bật hiển thị trong mục Câu
              Chuyện Nghệ Thuật.
            </p>
          </div>
          <button
            type="button"
            onClick={addParagraph}
            className="cursor-pointer inline-flex items-center gap-1.5 border border-gold/40 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-gold hover:bg-gold hover:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm đoạn tiểu sử
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {form.fullBio.map((paragraph, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="flex-1">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Đoạn {idx + 1}
                </label>
                <textarea
                  required
                  rows={3}
                  value={paragraph}
                  onChange={(e) => updateParagraph(idx, e.target.value)}
                  className="mt-1 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              {form.fullBio.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeParagraph(idx)}
                  aria-label="Xóa đoạn"
                  className="cursor-pointer mt-6 border border-white/15 p-2.5 text-muted hover:border-red-400 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-[0.2em] text-gold">
              Các con số nổi bật
            </h3>
            <button
              type="button"
              onClick={addHighlight}
              className="cursor-pointer inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory/80 hover:border-gold hover:text-gold"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm chỉ số
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {form.highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 border border-white/10 bg-obsidian/70 p-3"
              >
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => updateHighlight(idx, "value", e.target.value)}
                  placeholder="24+"
                  className="w-24 border border-white/12 bg-surface px-2.5 py-2 text-sm text-gold focus:border-gold focus:outline-none"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateHighlight(idx, "label", e.target.value)}
                  placeholder="Đêm diễn Solo"
                  className="flex-1 border border-white/12 bg-surface px-2.5 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeHighlight(idx)}
                  aria-label="Xóa chỉ số"
                  className="cursor-pointer p-2 text-muted hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Contact & Social Links */}
      <section className="border border-white/10 bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ivory">
          Liên Hệ Quản Lý & Mạng Xã Hội
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Email Quản lý *
            </label>
            <input
              required
              type="email"
              value={form.managementEmail}
              onChange={(e) =>
                setForm({ ...form, managementEmail: e.target.value })
              }
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Hotline Booking *
            </label>
            <input
              required
              type="text"
              value={form.managementPhone}
              onChange={(e) =>
                setForm({ ...form, managementPhone: e.target.value })
              }
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Link Press Kit (EPK)
            </label>
            <input
              type="text"
              value={form.pressKitUrl}
              onChange={(e) =>
                setForm({ ...form, pressKitUrl: e.target.value })
              }
              placeholder="#booking hoặc https://..."
              className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["facebook", "Facebook"],
              ["youtube", "YouTube"],
              ["spotify", "Spotify"],
              ["instagram", "Instagram"],
              ["tiktok", "TikTok"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                {label}
              </label>
              <input
                type="text"
                value={form.socials[key]}
                onChange={(e) =>
                  patchForm((prev) => ({
                    ...prev,
                    socials: { ...prev.socials, [key]: e.target.value },
                  }))
                }
                placeholder={`https://${key}.com/...`}
                className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Section Headings & Copy */}
      <section className="border border-white/10 bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ivory">
          Tiêu Đề & Mô Tả Các Mục Trên Trang
        </h2>
        <p className="mt-1 text-xs text-muted">
          Tùy chỉnh toàn bộ chữ tiêu đề và đoạn giới thiệu của từng khu vực trên
          trang chủ.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Lịch Trình Diễn
            </p>
            <input
              type="text"
              value={form.siteCopy.scheduleEyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, scheduleEyebrow: e.target.value },
                })
              }
              placeholder="Nhãn nhỏ phía trên"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <input
              required
              type="text"
              value={form.siteCopy.scheduleTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, scheduleTitle: e.target.value },
                })
              }
              placeholder="Tiêu đề mục"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Âm Nhạc & Tuyển Tập
            </p>
            <input
              type="text"
              value={form.siteCopy.musicEyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, musicEyebrow: e.target.value },
                })
              }
              placeholder="Nhãn nhỏ phía trên"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <input
              required
              type="text"
              value={form.siteCopy.musicTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, musicTitle: e.target.value },
                })
              }
              placeholder="Tiêu đề mục"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <textarea
              rows={2}
              value={form.siteCopy.musicDescription}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, musicDescription: e.target.value },
                })
              }
              placeholder="Mô tả ngắn"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Sản Phẩm & Video Nổi Bật
            </p>
            <input
              type="text"
              value={form.siteCopy.videosEyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, videosEyebrow: e.target.value },
                })
              }
              placeholder="Nhãn nhỏ phía trên"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <input
              required
              type="text"
              value={form.siteCopy.videosTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, videosTitle: e.target.value },
                })
              }
              placeholder="Tiêu đề mục"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <textarea
              rows={2}
              value={form.siteCopy.videosDescription}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: {
                    ...form.siteCopy,
                    videosDescription: e.target.value,
                  },
                })
              }
              placeholder="Mô tả ngắn"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Hình Ảnh & Sân Khấu
            </p>
            <input
              type="text"
              value={form.siteCopy.galleryEyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, galleryEyebrow: e.target.value },
                })
              }
              placeholder="Nhãn nhỏ phía trên"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <input
              required
              type="text"
              value={form.siteCopy.galleryTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, galleryTitle: e.target.value },
                })
              }
              placeholder="Tiêu đề mục"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <textarea
              rows={2}
              value={form.siteCopy.galleryDescription}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: {
                    ...form.siteCopy,
                    galleryDescription: e.target.value,
                  },
                })
              }
              placeholder="Mô tả ngắn"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Tiểu Sử & EPK
            </p>
            <input
              type="text"
              value={form.siteCopy.aboutEyebrow}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, aboutEyebrow: e.target.value },
                })
              }
              placeholder="Nhãn nhỏ phía trên"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <input
              required
              type="text"
              value={form.siteCopy.aboutTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, aboutTitle: e.target.value },
                })
              }
              placeholder="Tiêu đề mục"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            />
            <textarea
              rows={2}
              value={form.siteCopy.epkDescription}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: { ...form.siteCopy, epkDescription: e.target.value },
                })
              }
              placeholder="Mô tả hộp Press Kit (EPK)"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="space-y-3 border border-white/8 bg-obsidian/50 p-4 md:col-span-2">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">
              Mục Liên Hệ Booking
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={form.siteCopy.bookingEyebrow}
                onChange={(e) =>
                  setForm({
                    ...form,
                    siteCopy: {
                      ...form.siteCopy,
                      bookingEyebrow: e.target.value,
                    },
                  })
                }
                placeholder="Nhãn nhỏ phía trên"
                className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
              />
              <input
                required
                type="text"
                value={form.siteCopy.bookingTitle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    siteCopy: { ...form.siteCopy, bookingTitle: e.target.value },
                  })
                }
                placeholder="Tiêu đề mục"
                className="w-full border border-white/12 bg-obsidian px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <textarea
              rows={2}
              value={form.siteCopy.bookingDescription}
              onChange={(e) =>
                setForm({
                  ...form,
                  siteCopy: {
                    ...form.siteCopy,
                    bookingDescription: e.target.value,
                  },
                })
              }
              placeholder="Mô tả mục Booking"
              className="w-full border border-white/12 bg-obsidian px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        </div>
      </section>

      {error && (
        <div className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-4">
        {savedAt && (
          <span className="inline-flex items-center gap-1.5 text-xs text-gold">
            <Check className="h-4 w-4" />
            Đã lưu thành công lúc {savedAt}
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer inline-flex items-center gap-2 bg-gold px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold-hover disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Đang lưu thay đổi..." : "Lưu toàn bộ nội dung"}
        </button>
      </div>
    </form>
  );
}

