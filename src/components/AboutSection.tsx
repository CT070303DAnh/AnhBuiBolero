"use client";

import { motion } from "framer-motion";
import { FileDown, Mail } from "lucide-react";
import { ArtistProfile } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface AboutSectionProps {
  profile: ArtistProfile;
}

export default function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="border-t border-white/8 bg-surface py-24 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:px-10">
        {/* Left Visual */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="relative lg:col-span-5"
        >
          <div className="relative aspect-[4/5] overflow-hidden border border-white/10 bg-obsidian">
            <MediaImage
              src={profile.stageImage}
              alt={`Nghệ sĩ ${profile.stageName} trên sân khấu`}
              className="h-full w-full object-cover"
            />
          </div>
          {/* <div className="mt-5 border border-gold/25 bg-obsidian/90 p-5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-gold">
              Electronic Press Kit (EPK)
            </p>
            <p className="mt-1.5 text-sm font-light text-muted">
              {profile.siteCopy.epkDescription}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={profile.pressKitUrl || "#booking"}
                target={
                  profile.pressKitUrl?.startsWith("http") ? "_blank" : undefined
                }
                rel={
                  profile.pressKitUrl?.startsWith("http")
                    ? "noreferrer"
                    : undefined
                }
                className="inline-flex items-center gap-2 border border-gold/50 px-4 py-2 text-xs uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
              >
                <FileDown className="h-3.5 w-3.5" />
                Yêu cầu Press Kit
              </a>
              <a
                href={`mailto:${profile.managementEmail}`}
                className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:border-ivory"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Quản lý
              </a>
            </div>
          </div> */}
        </motion.div>

        {/* Right Biography & Milestones */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-7"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-gold">
            {profile.siteCopy.aboutEyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
            {profile.siteCopy.aboutTitle}
          </h2>

          <div className="mt-8 space-y-5 text-base font-light leading-relaxed text-muted">
            {profile.fullBio.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {profile.highlights.length > 0 && (
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 sm:grid-cols-4">
              {profile.highlights.map((item, idx) => (
                <div key={`${item.label}-${idx}`}>
                  <p className="font-serif text-3xl font-light text-gold sm:text-4xl">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs uppercase tracking-[0.15em] text-muted">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
