"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Phone, Send } from "lucide-react";
import { ArtistProfile } from "@/types/artist";

interface BookingSectionProps {
  profile: ArtistProfile;
}

export default function BookingSection({ profile }: BookingSectionProps) {
  const [form, setForm] = useState({
    organizerName: "",
    organization: "",
    email: "",
    phone: "",
    eventDate: "",
    location: "",
    eventType: "Concert / Phòng trà",
    budget: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi yêu cầu. Vui lòng kiểm tra lại thông tin.");
      } else {
        setSubmitted(true);
        setForm({
          organizerName: "",
          organization: "",
          email: "",
          phone: "",
          eventDate: "",
          location: "",
          eventType: "Concert / Phòng trà",
          budget: "",
          message: "",
        });
      }
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="border-t border-white/8 bg-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-6 lg:grid-cols-12 lg:px-10">
        {/* Left Info */}
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.28em] text-gold">
            {profile.siteCopy.bookingEyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
            {profile.siteCopy.bookingTitle}
          </h2>
          <p className="mt-6 text-sm font-light leading-relaxed text-muted">
            {profile.siteCopy.bookingDescription}
          </p>

          <div className="mt-10 space-y-5 border-t border-white/8 pt-8">
            <div className="flex items-start gap-4">
              <Mail className="mt-0.5 h-4 w-4 text-gold" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
                  Booking & Management Email
                </p>
                <a
                  href={`mailto:${profile.managementEmail}`}
                  className="mt-1 block text-base text-ivory transition-colors hover:text-gold"
                >
                  {profile.managementEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Phone className="mt-0.5 h-4 w-4 text-gold" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
                  Hotline Quản Lý
                </p>
                <a
                  href={`tel:${profile.managementPhone.replace(/\s/g, "")}`}
                  className="mt-1 block text-base text-ivory transition-colors hover:text-gold"
                >
                  {profile.managementPhone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-gold/35 bg-surface p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
              <h3 className="mt-4 font-serif text-3xl font-light text-ivory">
                Đã Nhận Yêu Cầu Booking
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm font-light leading-relaxed text-muted">
                Cảm ơn bạn đã liên hệ. Thông tin chương trình đã được chuyển đến đội ngũ quản lý và lưu trong hệ thống quản trị.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="cursor-pointer mt-8 border border-gold/50 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
              >
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 border border-white/10 bg-surface p-6 sm:p-9"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Người liên hệ *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.organizerName}
                    onChange={(e) =>
                      setForm({ ...form, organizerName: e.target.value })
                    }
                    placeholder="Nguyễn Minh Anh"
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Đơn vị / Nhãn hàng *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.organization}
                    onChange={(e) =>
                      setForm({ ...form, organization: e.target.value })
                    }
                    placeholder="Tên công ty / Ban tổ chức"
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="contact@agency.vn"
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Số điện thoại *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0909 123 456"
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Ngày dự kiến *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm({ ...form, eventDate: e.target.value })
                    }
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Địa điểm *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="TP.HCM / Hà Nội..."
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                    Loại sự kiện *
                  </label>
                  <select
                    value={form.eventType}
                    onChange={(e) =>
                      setForm({ ...form, eventType: e.target.value })
                    }
                    className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
                  >
                    <option value="Concert / Phòng trà">Concert / Phòng trà</option>
                    <option value="Gala Dinner / Doanh nghiệp">
                      Gala Dinner / Doanh nghiệp
                    </option>
                    <option value="Brand Event / Ra mắt sản phẩm">
                      Brand Event / Ra mắt sản phẩm
                    </option>
                    <option value="Festival / Âm nhạc ngoài trời">
                      Festival / Ngoài trời
                    </option>
                    <option value="Hợp tác truyền thông / TVC">
                      Hợp tác truyền thông / TVC
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
                  Chi tiết chương trình & Yêu cầu *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Mô tả quy mô khán giả, thời lượng biểu diễn dự kiến, yêu cầu ban nhạc..."
                  className="mt-2 w-full border border-white/12 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/50 focus:border-gold focus:outline-none"
                />
              </div>

              {error && (
                <p className="border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2.5 bg-gold px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-obsidian transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu Booking"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
