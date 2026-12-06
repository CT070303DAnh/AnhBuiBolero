"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarPlus,
  Download,
  ExternalLink,
  Lock,
  MapPin,
  Ticket,
} from "lucide-react";
import { Show, ShowStatus, SiteCopy } from "@/types/artist";
import { downloadIcsFile, getGoogleCalendarUrl } from "@/lib/calendar";

interface ScheduleSectionProps {
  shows: Show[];
  stageName: string;
  copy: Pick<SiteCopy, "scheduleEyebrow" | "scheduleTitle">;
  nowTimestamp: number;
}

const STATUS_META: Record<
  ShowStatus,
  { label: string; className: string }
> = {
  upcoming: {
    label: "Mở bán vé",
    className: "border-gold/40 bg-gold/10 text-gold",
  },
  sold_out: {
    label: "Hết vé",
    className: "border-white/15 bg-white/5 text-muted",
  },
  private: {
    label: "Show kín",
    className: "border-burgundy/60 bg-burgundy/25 text-ivory/90",
  },
  cancelled: {
    label: "Đã hủy",
    className: "border-red-500/30 bg-red-500/10 text-red-300",
  },
};

function formatShowDate(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("vi-VN", { day: "2-digit" });
  const monthYear = date.toLocaleDateString("vi-VN", {
    month: "short",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return { day, monthYear, time };
}

export default function ScheduleSection({
  shows,
  stageName,
  copy,
  nowTimestamp,
}: ScheduleSectionProps) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const { upcomingShows, pastShows } = useMemo(() => {
    const upcoming = shows
      .filter((s) => new Date(s.dateTime).getTime() >= nowTimestamp)
      .sort(
        (a, b) =>
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      );
    const past = shows
      .filter((s) => new Date(s.dateTime).getTime() < nowTimestamp)
      .sort(
        (a, b) =>
          new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
      );
    return { upcomingShows: upcoming, pastShows: past };
  }, [shows, nowTimestamp]);

  const activeList = tab === "upcoming" ? upcomingShows : pastShows;

  return (
    <section
      id="schedule"
      className="border-t border-white/8 bg-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header & Filter Tabs */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-gold">
              {copy.scheduleEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
              {copy.scheduleTitle}
            </h2>
          </div>

          <div className="inline-flex border border-white/10 bg-surface p-1">
            <button
              type="button"
              onClick={() => setTab("upcoming")}
              className={`cursor-pointer px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition-all duration-200 ${
                tab === "upcoming"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              Sắp diễn ({upcomingShows.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("past")}
              className={`cursor-pointer px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition-all duration-200 ${
                tab === "past"
                  ? "bg-gold text-obsidian font-medium"
                  : "text-muted hover:text-ivory"
              }`}
            >
              Đã diễn ({pastShows.length})
            </button>
          </div>
        </div>

        {/* Schedule List */}
        <div className="mt-14 divide-y divide-white/8 border-y border-white/8">
          {activeList.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted">
              Chưa có lịch diễn nào trong mục này.
            </div>
          ) : (
            activeList.map((show, idx) => {
              const { day, monthYear, time } = formatShowDate(show.dateTime);
              const meta = STATUS_META[show.status];

              return (
                <motion.article
                  key={show.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="group grid grid-cols-1 items-center gap-6 py-7 transition-colors duration-200 hover:bg-surface/60 md:grid-cols-[140px_1fr_auto] md:px-4"
                >
                  {/* Date Column */}
                  <div className="flex items-baseline gap-3 md:flex-col md:gap-0.5">
                    <span className="font-serif text-4xl font-light text-ivory">
                      {day}
                    </span>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted">
                      <span>{monthYear}</span>
                      <span className="mx-1.5 text-gold/50">•</span>
                      <span>{time}</span>
                    </div>
                  </div>

                  {/* Show Info Column */}
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] ${meta.className}`}
                      >
                        {show.status === "private" && (
                          <Lock className="h-2.5 w-2.5" />
                        )}
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-muted">
                        <MapPin className="h-3.5 w-3.5 text-gold/80" />
                        {show.city}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-2xl font-normal text-ivory transition-colors group-hover:text-gold sm:text-[26px]">
                      {show.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                      <span>{show.venue}</span>
                      {show.mapsUrl && show.status !== "private" && (
                        <a
                          href={show.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-gold/80 underline-offset-4 hover:text-gold hover:underline"
                        >
                          Bản đồ <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    {show.note && (
                      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted/80">
                        {show.note}
                      </p>
                    )}
                  </div>

                  {/* Actions Column */}
                  <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
                    {tab === "upcoming" && show.status === "upcoming" && show.ticketUrl && (
                      <a
                        href={show.ticketUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-hover"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        Mua vé
                      </a>
                    )}

                    {tab === "upcoming" && show.status !== "private" && show.status !== "cancelled" && (
                      <>
                        <a
                          href={getGoogleCalendarUrl(show, stageName)}
                          target="_blank"
                          rel="noreferrer"
                          title="Thêm vào Google Calendar"
                          className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-ivory/85 transition-colors hover:border-gold hover:text-gold"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Google Cal</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadIcsFile(show, stageName)}
                          title="Tải file lịch .ics cho iPhone / Apple Calendar"
                          className="cursor-pointer inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-ivory/85 transition-colors hover:border-gold hover:text-gold"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>.ICS</span>
                        </button>
                      </>
                    )}
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
