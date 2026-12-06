"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Disc3, Calendar } from "lucide-react";
import { ArtistProfile } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface HeroProps {
  profile: ArtistProfile;
  nextShowTitle?: string;
  nextShowDate?: string;
}

export default function Hero({
  profile,
  nextShowTitle,
  nextShowDate,
}: HeroProps) {
  return (
    <section className="relative flex min-h-screen items-end overflow-hidden bg-obsidian pb-20 pt-32 lg:items-center lg:pb-0 lg:pt-20">
      {/* Background editorial portrait */}
      <div className="absolute inset-0">
        <MediaImage
          src={profile.heroImage}
          alt={profile.stageName}
          priority
          className="h-full w-full object-cover object-center lg:object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-burgundy/10 to-obsidian/45" />
      </div>

      {/* Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-6 inline-flex items-center gap-3 border-b border-gold/40 pb-2 text-xs uppercase tracking-[0.28em] text-gold"
          >
            <Disc3 className="h-3.5 w-3.5" />
            <span>{profile.tagline}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: "easeOut" }}
            className="font-serif text-6xl font-light tracking-[0.12em] text-ivory sm:text-7xl lg:text-8xl"
          >
            {profile.stageName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: "easeOut" }}
            className="mt-6 max-w-lg text-base font-light leading-relaxed text-muted sm:text-lg"
          >
            {profile.shortBio}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3, ease: "easeOut" }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a
              href="#schedule"
              className="group inline-flex items-center gap-3 bg-gold px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-all duration-200 hover:bg-gold-hover"
            >
              <span>Xem lịch trình diễn</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href="#booking"
              className="inline-flex items-center gap-3 border border-white/20 bg-obsidian/40 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-ivory backdrop-blur-sm transition-all duration-200 hover:border-gold hover:text-gold"
            >
              Liên hệ Booking
            </a>
          </motion.div>

          {nextShowTitle && nextShowDate && (
            <motion.a
              href="#schedule"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="mt-14 inline-flex items-center gap-4 border border-white/10 bg-surface/70 px-5 py-3.5 backdrop-blur-md transition-colors hover:border-gold/40"
            >
              <Calendar className="h-4 w-4 shrink-0 text-gold" />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-[0.22em] text-gold">
                  Đêm diễn tiếp theo • {nextShowDate}
                </p>
                <p className="mt-0.5 text-sm text-ivory/90">{nextShowTitle}</p>
              </div>
            </motion.a>
          )}
        </div>
      </div>
    </section>
  );
}
