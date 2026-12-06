"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, Video, ChevronDown, ChevronUp } from "lucide-react";
import {
  ArtistProfile,
  FeaturedVideo,
  SiteCopy,
  VideoPlatform,
} from "@/types/artist";
import { getVideoEmbedUrl } from "@/lib/videoEmbed";

interface VideoShowcaseSectionProps {
  videos: FeaturedVideo[];
  socials: ArtistProfile["socials"];
  copy: Pick<SiteCopy, "videosEyebrow" | "videosTitle" | "videosDescription">;
}

interface PlatformMeta {
  key: VideoPlatform;
  name: string;
  tagline: string;
  accentClass: string;
  badgeClass: string;
  defaultPortrait: boolean;
}

const PLATFORMS: PlatformMeta[] = [
  {
    key: "youtube",
    name: "YouTube",
    tagline: "MV chính thức, Live Session & Đêm nhạc phòng trà",
    accentClass: "text-red-400",
    badgeClass: "border-red-500/35 bg-red-500/10 text-red-300",
    defaultPortrait: false,
  },
  {
    key: "facebook",
    name: "Facebook",
    tagline: "Facebook Watch, Livestream & Reels sân khấu",
    accentClass: "text-sky-400",
    badgeClass: "border-sky-500/35 bg-sky-500/10 text-sky-300",
    defaultPortrait: false,
  },
  {
    key: "tiktok",
    name: "TikTok",
    tagline: "Khoảnh khắc ngắn, hậu trường & đoạn hát mộc",
    accentClass: "text-pink-400",
    badgeClass: "border-pink-500/35 bg-pink-500/10 text-pink-300",
    defaultPortrait: true,
  },
];

function VideoCard({ video }: { video: FeaturedVideo }) {
  const embedUrl = getVideoEmbedUrl(video.url, video.platform);
  const isPortrait = video.orientation === "portrait";

  return (
    <article className="flex flex-col border border-white/10 bg-obsidian/80 transition-colors duration-300 hover:border-gold/40">
      <div
        className={`relative w-full overflow-hidden bg-black ${
          isPortrait ? "aspect-[9/16] max-h-[560px]" : "aspect-video"
        }`}
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="flex h-full w-full flex-col items-center justify-center gap-3 bg-surface p-6 text-center transition-colors hover:bg-elevated"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-gold/10 text-gold">
              <Play className="ml-0.5 h-5 w-5" />
            </div>
            <p className="text-xs uppercase tracking-[0.18em] text-ivory">
              Mở video trực tiếp
            </p>
            <p className="max-w-xs text-[11px] text-muted">
              Link rút gọn không hỗ trợ nhúng iframe — nhấn để xem trên nền tảng
              gốc.
            </p>
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.2em] text-muted">
            <span>{isPortrait ? "Video Dọc (9:16)" : "Video Ngang (16:9)"}</span>
            {video.featured && (
              <span className="border border-gold/40 bg-gold/10 px-2 py-0.5 text-gold">
                Nổi bật
              </span>
            )}
          </div>
          <h4 className="mt-2 font-serif text-xl font-normal text-ivory">
            {video.title}
          </h4>
          {video.subtitle && (
            <p className="mt-1 text-xs font-light text-muted">
              {video.subtitle}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-white/8 pt-3">
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-ivory/75 transition-colors hover:text-gold"
          >
            Xem trên{" "}
            {video.platform === "youtube"
              ? "YouTube"
              : video.platform === "facebook"
              ? "Facebook"
              : "TikTok"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function VideoShowcaseSection({
  videos,
  socials,
  copy,
}: VideoShowcaseSectionProps) {
  const [expanded, setExpanded] = useState<Record<VideoPlatform, boolean>>({
    youtube: false,
    facebook: false,
    tiktok: false,
  });

  return (
    <section
      id="videos"
      className="border-t border-white/8 bg-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-gold">
              {copy.videosEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
              {copy.videosTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-muted">
            {copy.videosDescription}
          </p>
        </div>

        {/* 3 Dedicated Platform Frames */}
        <div className="mt-14 space-y-12">
          {PLATFORMS.map((platform, idx) => {
            const list = videos.filter((v) => v.platform === platform.key);
            const portraitCount = list.filter(
              (v) => v.orientation === "portrait"
            ).length;
            const isPortraitFrame =
              list.length > 0
                ? portraitCount >= list.length / 2
                : platform.defaultPortrait;

            // Portrait frames show up to 6 videos (3 cols x 2 rows); Landscape frames show up to 4 videos (2 cols x 2 rows)
            const defaultLimit = isPortraitFrame ? 6 : 4;
            const isExpanded = expanded[platform.key];
            const visibleVideos = isExpanded
              ? list
              : list.slice(0, defaultLimit);
            const hiddenCount = Math.max(0, list.length - defaultLimit);
            const channelUrl = socials[platform.key];

            return (
              <motion.div
                key={platform.key}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className="border border-white/10 bg-surface/65 p-6 sm:p-8"
              >
                {/* Frame Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] ${platform.badgeClass}`}
                      >
                        <Video className="h-3 w-3" />
                        {platform.name}
                      </span>
                      <span className="text-xs text-muted">
                        {list.length} video •{" "}
                        {isPortraitFrame
                          ? "Khung dọc (tối đa 6 video)"
                          : "Khung ngang (tối đa 4 video)"}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-light text-ivory sm:text-3xl">
                      {platform.name} Showcase
                    </h3>
                    <p className="mt-1 text-xs font-light text-muted">
                      {platform.tagline}
                    </p>
                  </div>

                  {channelUrl && (
                    <a
                      href={channelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-fit items-center gap-2 border border-gold/40 px-4 py-2 text-xs uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
                    >
                      Kênh {platform.name}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {/* Videos Grid */}
                {list.length === 0 ? (
                  <div className="mt-6 border border-dashed border-white/10 bg-obsidian/40 px-6 py-10 text-center text-sm font-light text-muted">
                    Chưa có video {platform.name} nào. Bạn có thể dán link video{" "}
                    {platform.name} trong trang Quản trị để hiển thị tại khung
                    này.
                  </div>
                ) : (
                  <>
                    <div
                      className={`mt-6 grid grid-cols-1 gap-6 ${
                        isPortraitFrame
                          ? "sm:grid-cols-2 lg:grid-cols-3"
                          : "md:grid-cols-2"
                      }`}
                    >
                      {visibleVideos.map((video) => (
                        <VideoCard key={video.id} video={video} />
                      ))}
                    </div>

                    {hiddenCount > 0 && (
                      <div className="mt-6 flex justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((prev) => ({
                              ...prev,
                              [platform.key]: !prev[platform.key],
                            }))
                          }
                          className="cursor-pointer inline-flex items-center gap-2 border border-white/15 bg-obsidian/70 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-ivory/85 transition-colors hover:border-gold hover:text-gold"
                        >
                          {isExpanded ? (
                            <>
                              Thu gọn <ChevronUp className="h-4 w-4" />
                            </>
                          ) : (
                            <>
                              Xem thêm {hiddenCount} video {platform.name}{" "}
                              <ChevronDown className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

