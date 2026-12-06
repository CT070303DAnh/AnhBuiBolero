"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Sparkles, X, Music, PartyPopper } from "lucide-react";
import { ArtistProfile } from "@/types/artist";
import MediaImage from "@/components/MediaImage";

/**
 * Đang bật = true để bạn xem thử ngay lập tức.
 * Sau khi test xong, đổi thành `false` để thiệp CHỈ tự động hiện vào ngày 08/12 hằng năm
 * (vẫn có thể xem thử bất cứ lúc nào bằng cách thêm `?birthday=1` vào cuối link trang chủ).
 */
const FORCE_SHOW_FOR_TEST = false;

interface BirthdayModalProps {
  profile: ArtistProfile;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  trail: { x: number; y: number }[];
}

interface FloatingDecor {
  id: number;
  kind: "heart" | "rose" | "sparkle";
  left: number;
  delay: number;
  duration: number;
  size: number;
  drift: number;
}

interface BurstHeart {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotate: number;
  delay: number;
  colorClass: string;
}

const BURST_HEART_COLORS = [
  "fill-rose-500 text-rose-400",
  "fill-pink-500 text-pink-300",
  "fill-red-500 text-red-400",
  "fill-amber-400 text-amber-300",
  "fill-rose-400 text-rose-200",
];

const FIREWORK_COLORS = [
  "#D4AF37", // Gold
  "#F5E6B3", // Champagne
  "#FB7185", // Rose pink
  "#E11D48", // Deep rose red
  "#FBBF24", // Amber gold
  "#FDA4AF", // Soft blush
  "#F8F5F0", // Ivory
];

const FLOATING_ITEMS: FloatingDecor[] = [
  { id: 1, kind: "rose", left: 6, delay: 0, duration: 9, size: 22, drift: 26 },
  { id: 2, kind: "heart", left: 14, delay: 1.2, duration: 8, size: 16, drift: -20 },
  { id: 3, kind: "sparkle", left: 22, delay: 0.6, duration: 7.5, size: 14, drift: 18 },
  { id: 4, kind: "rose", left: 31, delay: 2.1, duration: 10, size: 24, drift: -28 },
  { id: 5, kind: "heart", left: 42, delay: 0.4, duration: 8.5, size: 18, drift: 22 },
  { id: 6, kind: "sparkle", left: 54, delay: 1.7, duration: 7, size: 15, drift: -16 },
  { id: 7, kind: "rose", left: 66, delay: 0.9, duration: 9.5, size: 22, drift: 24 },
  { id: 8, kind: "heart", left: 75, delay: 2.4, duration: 8, size: 17, drift: -24 },
  { id: 9, kind: "rose", left: 84, delay: 1.5, duration: 10.5, size: 23, drift: 20 },
  { id: 10, kind: "heart", left: 92, delay: 0.3, duration: 8.2, size: 16, drift: -18 },
  { id: 11, kind: "sparkle", left: 18, delay: 3.1, duration: 7.8, size: 13, drift: 15 },
  { id: 12, kind: "heart", left: 88, delay: 2.8, duration: 9, size: 19, drift: -22 },
];

const BIRTHDAY_WISHES = [
  "Chúc mừng sinh nhật rực rỡ! Mong giọng hát ngọt ngào, sâu lắng của chị luôn chạm tới trái tim hàng triệu khán giả và mãi tỏa sáng trên mọi sân khấu.",
  "Chúc chị Ánh luôn xinh đẹp, mạnh khỏe, bình an, ngập tràn cảm hứng nghệ thuật và gặt hái thật nhiều đêm nhạc thăng hoa cùng những dấu ấn khó quên trong tuổi mới.",
];

function isDecemberEighthVietnam(): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());

  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return month === 12 && day === 8;
}

function RoseSvg({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 27C16 27 16 20 16 17"
        stroke="#4ADE80"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16 23C13 22 11 20 10.5 18C12.8 18.2 14.8 19.6 16 21.5"
        fill="#22C55E"
        fillOpacity="0.7"
      />
      <path
        d="M16 24.5C19 23.5 21 21.5 21.5 19.5C19.2 19.7 17.2 21.1 16 23"
        fill="#16A34A"
        fillOpacity="0.7"
      />
      <path
        d="M16 6C12.2 6 9.5 8.8 9.5 12.2C9.5 15.8 12.6 18.2 16 18.2C19.4 18.2 22.5 15.8 22.5 12.2C22.5 8.8 19.8 6 16 6Z"
        fill="#E11D48"
      />
      <path
        d="M16 7.8C13.5 7.8 11.7 9.6 11.7 11.9C11.7 14.2 13.7 15.9 16 15.9C18.3 15.9 20.3 14.2 20.3 11.9C20.3 9.6 18.5 7.8 16 7.8Z"
        fill="#FB7185"
      />
      <path
        d="M16 9.5C14.7 9.5 13.8 10.4 13.8 11.6C13.8 12.8 14.8 13.7 16 13.7C17.2 13.7 18.2 12.8 18.2 11.6C18.2 10.4 17.3 9.5 16 9.5Z"
        fill="#FFE4E6"
        fillOpacity="0.75"
      />
    </svg>
  );
}

export default function BirthdayModal({ profile }: BirthdayModalProps) {
  const [open, setOpen] = useState(false);
  const [loveCount, setLoveCount] = useState(812);
  const [justSentLove, setJustSentLove] = useState(false);
  const [burstHearts, setBurstHearts] = useState<BurstHeart[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstTriggerRef = useRef<((count?: number) => void) | null>(null);
  const heartIdRef = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forceQuery = params.get("birthday") === "1";
    const isBirthday = isDecemberEighthVietnam();

    const shouldShow = FORCE_SHOW_FOR_TEST || forceQuery || isBirthday;
    if (!shouldShow) return;

    if (!FORCE_SHOW_FOR_TEST && !forceQuery) {
      const dismissedKey = `birthday_dismissed_${new Date().getFullYear()}`;
      if (sessionStorage.getItem(dismissedKey) === "1") return;
    }

    const timer = window.setTimeout(() => setOpen(true), 350);
    return () => window.clearTimeout(timer);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (!FORCE_SHOW_FOR_TEST) {
      const dismissedKey = `birthday_dismissed_${new Date().getFullYear()}`;
      sessionStorage.setItem(dismissedKey, "1");
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  // HTML5 Canvas Fireworks Engine
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    const particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnBurst = (x?: number, y?: number) => {
      const cx =
        x ?? canvas.width * (0.15 + Math.random() * 0.7);
      const cy =
        y ?? canvas.height * (0.12 + Math.random() * 0.48);
      const primaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const secondaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = 42 + Math.floor(Math.random() * 26);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.8 + Math.random() * 4.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: i % 3 === 0 ? secondaryColor : primaryColor,
          size: 1.6 + Math.random() * 2.2,
          trail: [],
        });
      }
    };

    const spawnHeartBurst = (x?: number, y?: number) => {
      const cx = x ?? canvas.width * (0.22 + Math.random() * 0.56);
      const cy = y ?? canvas.height * (0.18 + Math.random() * 0.32);
      const count = 56;

      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        // Parametric heart curve
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const scale = 0.22 + Math.random() * 0.05;
        particles.push({
          x: cx,
          y: cy,
          vx: hx * scale,
          vy: hy * scale,
          alpha: 1,
          decay: 0.01 + Math.random() * 0.008,
          color: i % 4 === 0 ? "#F5E6B3" : i % 2 === 0 ? "#FB7185" : "#E11D48",
          size: 2 + Math.random() * 1.8,
          trail: [],
        });
      }
    };

    burstTriggerRef.current = (burstCount = 3) => {
      spawnHeartBurst(canvas.width * 0.28, canvas.height * 0.26);
      window.setTimeout(
        () => spawnHeartBurst(canvas.width * 0.72, canvas.height * 0.24),
        220
      );
      for (let i = 0; i < burstCount; i++) {
        window.setTimeout(() => spawnBurst(), i * 180 + 120);
      }
    };

    // Opening firework volley
    spawnBurst(canvas.width * 0.25, canvas.height * 0.25);
    window.setTimeout(
      () => spawnBurst(canvas.width * 0.75, canvas.height * 0.28),
      280
    );
    window.setTimeout(
      () => spawnBurst(canvas.width * 0.5, canvas.height * 0.18),
      560
    );

    const interval = window.setInterval(() => {
      spawnBurst();
    }, 1500);

    const render = () => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.045; // soft gravity
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.lineWidth = p.size * 0.7;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.clearInterval(interval);
      window.removeEventListener("resize", resize);
      burstTriggerRef.current = null;
    };
  }, [open]);

  function handleSendLove(e: React.MouseEvent<HTMLButtonElement>) {
    setLoveCount((c) => c + 1);
    setJustSentLove(true);
    burstTriggerRef.current?.(4);

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const batch: BurstHeart[] = Array.from({ length: 16 }, (_, idx) => {
      const id = ++heartIdRef.current;
      const spread = (idx / 15 - 0.5) * 240 + (Math.random() - 0.5) * 40;
      return {
        id,
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 12,
        dx: spread,
        dy: -(140 + Math.random() * 190),
        size: 16 + Math.floor(Math.random() * 16),
        rotate: (Math.random() - 0.5) * 55,
        delay: Math.random() * 0.18,
        colorClass:
          BURST_HEART_COLORS[
          Math.floor(Math.random() * BURST_HEART_COLORS.length)
          ],
      };
    });

    setBurstHearts((prev) => [...prev, ...batch]);
    const batchIds = new Set(batch.map((h) => h.id));
    window.setTimeout(() => {
      setBurstHearts((prev) => prev.filter((h) => !batchIds.has(h.id)));
    }, 1700);

    window.setTimeout(() => setJustSentLove(false), 1800);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={handleClose}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-obsidian/88 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Thiệp chúc mừng sinh nhật Ca sĩ ${profile.stageName}`}
        >
          {/* Fireworks Canvas Layer */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none fixed inset-0 h-full w-full"
          />

          {/* Floating Roses, Hearts & Sparkles */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            {FLOATING_ITEMS.map((item) => (
              <motion.div
                key={item.id}
                initial={{
                  y: "105vh",
                  x: 0,
                  opacity: 0,
                  rotate: -12,
                }}
                animate={{
                  y: "-15vh",
                  x: [0, item.drift, -item.drift * 0.6, item.drift * 0.4],
                  opacity: [0, 0.9, 0.9, 0],
                  rotate: [0, 14, -14, 10],
                }}
                transition={{
                  duration: item.duration,
                  delay: item.delay,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ left: `${item.left}%` }}
                className="absolute bottom-0"
              >
                {item.kind === "rose" && (
                  <RoseSvg className="h-7 w-7 drop-shadow-[0_0_8px_rgba(225,29,72,0.5)]" />
                )}
                {item.kind === "heart" && (
                  <Heart
                    style={{ width: item.size, height: item.size }}
                    className="fill-rose-500/85 text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.6)]"
                  />
                )}
                {item.kind === "sparkle" && (
                  <Sparkles
                    style={{ width: item.size, height: item.size }}
                    className="text-gold drop-shadow-[0_0_8px_rgba(212,175,55,0.7)]"
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Luxury Birthday Greeting Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl overflow-hidden border border-gold/45 bg-gradient-to-b from-[#1A1216] via-[#120D10] to-[#0B0A0D] shadow-[0_0_80px_rgba(212,175,55,0.2)]"
          >
            {/* Inner Gold Ornamental Frame */}
            <div className="pointer-events-none absolute inset-2.5 border border-gold/20" />

            {/* Soft Rose & Gold Ambient Glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-rose-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-64 rounded-full bg-gold/15 blur-3xl" />

            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng thiệp chúc mừng"
              className="cursor-pointer absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center border border-white/15 bg-obsidian/70 text-ivory/80 backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 px-6 py-9 text-center sm:px-10 sm:py-11">
              {/* Top Date & Event Pill */}
              <div className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.26em] text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>08 · 12 — Special Birthday</span>
                <Sparkles className="h-3.5 w-3.5" />
              </div>

              {/* Portrait with Floral & Halo Frame */}
              <div className="relative mx-auto mt-6 flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-dashed border-gold/50"
                />
                <div className="absolute inset-1.5 rounded-full bg-gradient-to-tr from-rose-500/40 via-gold/40 to-amber-200/30 p-[2px] shadow-[0_0_30px_rgba(225,29,72,0.35)]">
                  <div className="h-full w-full overflow-hidden rounded-full bg-obsidian">
                    <MediaImage
                      src={profile.heroImage}
                      alt={`Ca sĩ ${profile.stageName}`}
                      priority
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>

                {/* Decorative Roses on Portrait Rim */}
                <RoseSvg className="absolute -bottom-1 -left-1 h-9 w-9 -rotate-12 drop-shadow-lg" />
                <RoseSvg className="absolute -bottom-1 -right-1 h-9 w-9 rotate-12 drop-shadow-lg" />
                <div className="absolute -top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border border-gold/50 bg-obsidian text-rose-400 shadow-md">
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </div>
              </div>

              {/* Heading */}
              <p className="mt-6 font-serif text-lg italic tracking-wide text-rose-300/95 sm:text-xl">
                Chúc Mừng Sinh Nhật
              </p>
              <h2 className="mt-1 bg-gradient-to-r from-amber-200 via-gold to-rose-200 bg-clip-text font-serif text-4xl font-medium tracking-[0.08em] text-transparent sm:text-5xl">
                Ca Sĩ {profile.stageName}
              </h2>

              {/* Divider with Music Note */}
              <div className="mx-auto mt-4 flex max-w-xs items-center gap-3 text-gold/70">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/50" />
                <Music className="h-3.5 w-3.5" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/50" />
              </div>

              {/* Heartfelt Birthday Wishes */}
              <div className="mx-auto mt-5 max-w-lg space-y-3 text-sm font-light leading-relaxed text-ivory/85 sm:text-[15px]">
                {BIRTHDAY_WISHES.map((wish, idx) => (
                  <p key={idx}>{wish}</p>
                ))}
              </div>

              {/* Signature Line */}
              <p className="mt-5 font-serif text-base italic text-gold/90">
                — Yêu thương từ gia đình —
              </p>

              {/* Interactive Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSendLove}
                  className="cursor-pointer group inline-flex items-center gap-2.5 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-white shadow-[0_0_24px_rgba(225,29,72,0.4)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                >
                  <Heart
                    className={`h-4 w-4 fill-current transition-transform ${justSentLove ? "scale-125" : "group-hover:scale-110"
                      }`}
                  />
                  <span>
                    {justSentLove
                      ? "Đã gửi lời chúc!"
                      : "Thả tim & Bắn pháo hoa"}
                  </span>
                  <span className="ml-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] tracking-normal">
                    {loveCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer inline-flex items-center gap-2 border border-gold/45 bg-obsidian/60 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
                >
                  <PartyPopper className="h-3.5 w-3.5" />
                  Vào trang chủ
                </button>
              </div>


            </div>
          </motion.div>
          {/* Interactive Heart Burst Layer (above card) */}
          <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {burstHearts.map((heart) => (
              <motion.div
                key={heart.id}
                initial={{
                  x: heart.x,
                  y: heart.y,
                  scale: 0.3,
                  opacity: 1,
                  rotate: 0,
                }}
                animate={{
                  x: heart.x + heart.dx,
                  y: heart.y + heart.dy,
                  scale: [0.3, 1.25, 1, 0.75],
                  opacity: [1, 1, 0.85, 0],
                  rotate: heart.rotate,
                }}
                transition={{
                  duration: 1.45,
                  delay: heart.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2"
              >
                <Heart
                  style={{ width: heart.size, height: heart.size }}
                  className={`${heart.colorClass} drop-shadow-[0_0_10px_rgba(251,113,133,0.75)]`}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
