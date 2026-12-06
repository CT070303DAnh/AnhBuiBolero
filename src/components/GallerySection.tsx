"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Expand } from "lucide-react";
import { GalleryItem, SiteCopy } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

interface GallerySectionProps {
  items: GalleryItem[];
  copy: Pick<SiteCopy, "galleryEyebrow" | "galleryTitle" | "galleryDescription">;
}

export default function GallerySection({ items, copy }: GallerySectionProps) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section
      id="gallery"
      className="border-t border-white/8 bg-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-gold">
              {copy.galleryEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-ivory sm:text-5xl">
              {copy.galleryTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-muted">
            {copy.galleryDescription}
          </p>
        </div>

        {/* Asymmetric Editorial Grid */}
        {items.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-surface/60 p-12 text-center text-sm text-muted">
            Chưa có hình ảnh nào. Hãy thêm link ảnh từ trang quản trị.
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
            {items.map((item, idx) => {
              const colSpan =
                item.aspect === "wide"
                  ? "md:col-span-7"
                  : item.aspect === "portrait"
                  ? "md:col-span-4"
                  : "md:col-span-5";
              const heightClass =
                item.aspect === "portrait"
                  ? "h-[26rem] sm:h-[30rem]"
                  : "h-80 sm:h-96";
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.07 }}
                  className={`group relative cursor-pointer overflow-hidden border border-white/8 bg-surface text-left ${colSpan} ${heightClass}`}
                >
                  <MediaImage
                    src={item.src}
                    alt={item.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-white/15 bg-obsidian/60 text-ivory opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-gold">
                      {item.category}
                    </p>
                    <p className="mt-1 font-serif text-xl text-ivory">
                      {item.caption}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 p-4 backdrop-blur-md sm:p-10"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Đóng ảnh"
              className="cursor-pointer absolute right-6 top-6 flex h-11 w-11 items-center justify-center border border-white/15 bg-surface text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/10 bg-surface">
                <MediaImage
                  src={selected.src}
                  alt={selected.alt}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-gold">
                    {selected.category}
                  </p>
                  <p className="mt-1 font-serif text-xl text-ivory">
                    {selected.caption}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
