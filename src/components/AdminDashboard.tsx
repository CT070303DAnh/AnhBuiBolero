"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Inbox,
  Pencil,
  Plus,
  Trash2,
  X,
  Check,
  FileText,
  Disc3,
  Image as ImageIcon,
  Video,
  LogOut,
  Database,
  AlertTriangle,
} from "lucide-react";
import {
  ArtistProfile,
  BookingRequest,
  FeaturedVideo,
  GalleryItem,
  Release,
  Show,
  ShowStatus,
} from "@/types/artist";
import ProfileEditor from "@/components/admin/ProfileEditor";
import ReleasesManager from "@/components/admin/ReleasesManager";
import GalleryManager from "@/components/admin/GalleryManager";
import VideosManager from "@/components/admin/VideosManager";

interface AdminDashboardProps {
  initialShows: Show[];
  initialBookings: BookingRequest[];
  initialProfile: ArtistProfile;
  initialReleases: Release[];
  initialGallery: GalleryItem[];
  initialVideos: FeaturedVideo[];
  storageMode: "redis" | "local";
  isVercelWithoutRedis: boolean;
}

type AdminTab =
  | "shows"
  | "profile"
  | "releases"
  | "videos"
  | "gallery"
  | "bookings";

const STATUS_LABELS: Record<ShowStatus, string> = {
  upcoming: "Mở bán vé",
  sold_out: "Hết vé",
  private: "Show kín",
  cancelled: "Đã hủy",
};

function toLocalInputValue(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminDashboard({
  initialShows,
  initialBookings,
  initialProfile,
  initialReleases,
  initialGallery,
  initialVideos,
  storageMode,
  isVercelWithoutRedis,
}: AdminDashboardProps) {
  const router = useRouter();
  const [shows, setShows] = useState<Show[]>(initialShows);
  const [bookings] = useState<BookingRequest[]>(initialBookings);
  const [profile, setProfile] = useState<ArtistProfile>(initialProfile);
  const [releases, setReleases] = useState<Release[]>(initialReleases);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [videos, setVideos] = useState<FeaturedVideo[]>(initialVideos);

  const [activeTab, setActiveTab] = useState<AdminTab>("profile");
  const [showFormOpen, setShowFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    dateTime: "",
    venue: "",
    city: "",
    status: "upcoming" as ShowStatus,
    ticketUrl: "",
    mapsUrl: "",
    note: "",
  });

  function notify(msg: string) {
    setMessage(msg);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  function openCreateForm() {
    setEditingId(null);
    setForm({
      title: "",
      dateTime: "",
      venue: "",
      city: "TP. Hồ Chí Minh",
      status: "upcoming",
      ticketUrl: "",
      mapsUrl: "",
      note: "",
    });
    setShowFormOpen(true);
  }

  function openEditForm(show: Show) {
    setEditingId(show.id);
    setForm({
      title: show.title,
      dateTime: toLocalInputValue(show.dateTime),
      venue: show.venue,
      city: show.city,
      status: show.status,
      ticketUrl: show.ticketUrl || "",
      mapsUrl: show.mapsUrl || "",
      note: show.note || "",
    });
    setShowFormOpen(true);
  }

  async function handleSaveShow(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      ...form,
      dateTime: new Date(form.dateTime).toISOString(),
    };

    try {
      const url = editingId ? `/api/shows/${editingId}` : "/api/shows";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Không thể lưu lịch diễn.");
      } else {
        if (editingId) {
          setShows((prev) =>
            prev.map((item) => (item.id === editingId ? data : item))
          );
          setMessage("Đã cập nhật lịch diễn thành công.");
        } else {
          setShows((prev) => [...prev, data]);
          setMessage("Đã thêm lịch diễn mới thành công.");
        }
        setShowFormOpen(false);
      }
    } catch {
      setMessage("Lỗi kết nối khi lưu lịch diễn.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(id: string, status: ShowStatus) {
    try {
      const res = await fetch(`/api/shows/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setShows((prev) => prev.map((s) => (s.id === id ? updated : s)));
      }
    } catch {
      setMessage("Không thể đổi trạng thái.");
    }
  }

  async function handleDeleteShow(id: string) {
    if (!confirm("Bạn chắc chắn muốn xóa lịch diễn này?")) return;
    try {
      const res = await fetch(`/api/shows/${id}`, { method: "DELETE" });
      if (res.ok) {
        setShows((prev) => prev.filter((s) => s.id !== id));
        setMessage("Đã xóa lịch diễn.");
      }
    } catch {
      setMessage("Không thể xóa lịch diễn.");
    }
  }

  const sortedShows = [...shows].sort(
    (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
  );

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" />
              Về trang nghệ sĩ
            </Link>
            <span className="text-white/15">|</span>
            <span className="font-serif text-xl tracking-[0.18em] text-ivory">
              {profile.stageName}{" "}
              <span className="text-sm text-gold">STUDIO CMS</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] ${
                storageMode === "redis"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-white/15 bg-obsidian/70 text-muted"
              }`}
            >
              <Database className="h-3 w-3" />
              {storageMode === "redis" ? "Cloud Redis" : "Local JSON"}
            </span>

            {activeTab === "shows" && (
              <button
                type="button"
                onClick={openCreateForm}
                className="cursor-pointer inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover"
              >
                <Plus className="h-4 w-4" />
                Thêm lịch diễn
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:border-red-400 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {isVercelWithoutRedis && (
          <div className="mb-6 flex items-start gap-3 border border-amber-500/40 bg-amber-500/10 px-5 py-4 text-xs leading-relaxed text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-medium text-amber-100">
                Chưa kết nối Upstash Redis trên Vercel
              </p>
              <p className="mt-1 text-amber-200/85">
                Hệ thống đang ở chế độ Local JSON nên không thể lưu thay đổi
                trên Vercel. Hãy vào <strong>Vercel → Storage → Upstash Redis</strong>{" "}
                để kết nối (tự thêm{" "}
                <code>UPSTASH_REDIS_REST_URL</code> và{" "}
                <code>UPSTASH_REDIS_REST_TOKEN</code>) rồi Redeploy.
              </p>
            </div>
          </div>
        )}
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex flex-wrap border border-white/10 bg-surface p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("profile");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "profile"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Nội dung & Hồ sơ
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("releases");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "releases"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <Disc3 className="h-3.5 w-3.5" />
              Âm nhạc ({releases.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("videos");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "videos"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              Video ({videos.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("gallery");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "gallery"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Hình ảnh ({gallery.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("shows");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "shows"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Lịch diễn ({shows.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("bookings");
                setMessage(null);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                activeTab === "bookings"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              Booking ({bookings.length})
            </button>
          </div>

          {message && (
            <div className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-xs text-gold">
              <Check className="h-3.5 w-3.5" />
              {message}
            </div>
          )}
        </div>

        {/* Profile & Text Content Editor */}
        {activeTab === "profile" && (
          <ProfileEditor
            profile={profile}
            onSaved={setProfile}
            onNotify={notify}
          />
        )}

        {/* Releases / Discography Tab */}
        {activeTab === "releases" && (
          <ReleasesManager
            releases={releases}
            onChange={setReleases}
            onNotify={notify}
          />
        )}

        {/* Featured Videos Tab */}
        {activeTab === "videos" && (
          <VideosManager
            videos={videos}
            onChange={setVideos}
            onNotify={notify}
          />
        )}

        {/* Gallery Tab */}
        {activeTab === "gallery" && (
          <GalleryManager
            items={gallery}
            onChange={setGallery}
            onNotify={notify}
          />
        )}

        {/* Shows Management Tab */}
        {activeTab === "shows" && (
          <div className="mt-8 space-y-4">
            {sortedShows.map((show) => (
              <div
                key={show.id}
                className="flex flex-col justify-between gap-5 border border-white/10 bg-surface p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-gold">
                    {new Date(show.dateTime).toLocaleString("vi-VN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    • {show.city}
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl text-ivory">
                    {show.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{show.venue}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Trạng thái show"
                    value={show.status}
                    onChange={(e) =>
                      handleQuickStatus(show.id, e.target.value as ShowStatus)
                    }
                    className="cursor-pointer border border-white/15 bg-obsidian px-3 py-2 text-xs uppercase tracking-[0.14em] text-ivory focus:border-gold focus:outline-none"
                  >
                    {Object.entries(STATUS_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditForm(show)}
                    aria-label="Sửa lịch diễn"
                    className="cursor-pointer border border-white/15 p-2.5 text-muted transition-colors hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteShow(show.id)}
                    aria-label="Xóa lịch diễn"
                    className="cursor-pointer border border-white/15 p-2.5 text-muted transition-colors hover:border-red-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="mt-8 space-y-4">
            {bookings.length === 0 ? (
              <div className="border border-white/10 bg-surface p-12 text-center text-sm text-muted">
                Chưa có yêu cầu booking nào từ website.
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="border border-white/10 bg-surface p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold">
                      {b.eventType}
                    </span>
                    <span className="text-xs text-muted">
                      Gửi lúc {new Date(b.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl text-ivory">
                    {b.organization} — {b.organizerName}
                  </h3>
                  <p className="mt-1 text-sm text-gold/90">
                    Ngày dự kiến: {b.eventDate} • Địa điểm: {b.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {b.message}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-6 border-t border-white/8 pt-4 text-xs text-ivory/80">
                    <span>Email: {b.email}</span>
                    <span>SĐT: {b.phone}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Modal Add / Edit Show */}
      {showFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl border border-white/15 bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl text-ivory">
                {editingId ? "Cập Nhật Lịch Diễn" : "Thêm Lịch Diễn Mới"}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormOpen(false)}
                className="cursor-pointer text-muted hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShow} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Tên chương trình *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Đêm nhạc Acoustic..."
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Ngày & Giờ diễn *
                  </label>
                  <input
                    required
                    type="datetime-local"
                    value={form.dateTime}
                    onChange={(e) =>
                      setForm({ ...form, dateTime: e.target.value })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Trạng thái *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ShowStatus })
                    }
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    {Object.entries(STATUS_LABELS).map(([val, label]) => (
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
                    Sân khấu / Địa điểm *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="Nhà Hát Thành Phố"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Thành phố *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="TP. Hồ Chí Minh"
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link mua vé (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.ticketUrl}
                    onChange={(e) =>
                      setForm({ ...form, ticketUrl: e.target.value })
                    }
                    placeholder="https://ticketbox.vn/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Link Google Maps (tùy chọn)
                  </label>
                  <input
                    type="url"
                    value={form.mapsUrl}
                    onChange={(e) =>
                      setForm({ ...form, mapsUrl: e.target.value })
                    }
                    placeholder="https://maps.google.com/..."
                    className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Ghi chú thêm
                </label>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Thông tin khách mời, dress code..."
                  className="mt-1.5 w-full border border-white/12 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowFormOpen(false)}
                  className="cursor-pointer border border-white/15 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-muted hover:text-ivory"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer bg-gold px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian hover:bg-gold-hover disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu lịch diễn"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
