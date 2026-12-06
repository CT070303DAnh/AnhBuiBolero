"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { Release, SiteCopy } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface DiscographySectionProps {
  releases: Release[];
  copy: Pick<SiteCopy, "musicEyebrow" | "musicTitle" | "musicDescription">;
}

export default function DiscographySection({
  releases,
  copy,
}: DiscographySectionProps) {
  return (
    <section
      id="music"
      className="border-t border-white/8 bg-surface py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-gold">
              {copy.musicEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
              {copy.musicTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-muted">
            {copy.musicDescription}
          </p>
        </div>

        {releases.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-obsidian/50 p-12 text-center text-sm text-muted">
            Chưa có sản phẩm âm nhạc nào. Hãy thêm từ trang quản trị.
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {releases.map((release, index) => {
              const primaryLink =
                release.links.spotify ||
                release.links.youtube ||
                release.links.appleMusic ||
                release.links.facebook ||
                "#";
              return (
                <motion.article
                  key={release.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.08 }}
                  className="group flex flex-col border border-white/8 bg-obsidian/70 transition-colors duration-300 hover:border-gold/40"
                >
                  <div className="relative aspect-square overflow-hidden bg-elevated">
                    <MediaImage
                      src={release.coverImage}
                      alt={release.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    {release.featured && (
                      <span className="absolute left-4 top-4 border border-gold/50 bg-obsidian/80 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur-sm">
                        Mới phát hành
                      </span>
                    )}
                    <a
                      href={primaryLink}
                      target={primaryLink === "#" ? undefined : "_blank"}
                      rel="noreferrer"
                      aria-label={`Nghe ${release.title}`}
                      className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold text-obsidian opacity-90 shadow-lg transition-all duration-300 group-hover:scale-105 group-hover:bg-gold-hover group-hover:opacity-100"
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </a>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
                      <span className="text-gold">{release.type}</span>
                      <span>
                        {release.year} • {release.duration}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl font-normal text-ivory">
                      {release.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm font-light leading-relaxed text-muted">
                      {release.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-white/8 pt-5">
                      {release.links.spotify && (
                        <a
                          href={release.links.spotify}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-gold"
                        >
                          Spotify <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {release.links.appleMusic && (
                        <a
                          href={release.links.appleMusic}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-gold"
                        >
                          Apple Music <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {release.links.youtube && (
                        <a
                          href={release.links.youtube}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-gold"
                        >
                          YouTube <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {release.links.facebook && (
                        <a
                          href={release.links.facebook}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-gold"
                        >
                          Facebook <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
