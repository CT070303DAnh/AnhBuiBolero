import Link from "next/link";
import { ArtistProfile } from "@/types/artist";

interface FooterProps {
  profile: ArtistProfile;
}

export default function Footer({ profile }: FooterProps) {
  return (
    <footer className="border-t border-white/8 bg-obsidian py-14">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 md:flex-row lg:px-10">
        <div>
          <p className="font-serif text-2xl tracking-[0.22em] text-ivory">
            {profile.stageName}
          </p>
          <p className="mt-1.5 text-xs text-muted">
            © {new Date().getFullYear()} {profile.stageName} Official. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.18em] text-muted">
          {profile.socials.spotify && (
            <a
              href={profile.socials.spotify}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              Spotify
            </a>
          )}
          {profile.socials.youtube && (
            <a
              href={profile.socials.youtube}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              YouTube
            </a>
          )}
          {profile.socials.instagram && (
            <a
              href={profile.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              Instagram
            </a>
          )}
          {profile.socials.facebook && (
            <a
              href={profile.socials.facebook}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              Facebook
            </a>
          )}
          {profile.socials.tiktok && (
            <a
              href={profile.socials.tiktok}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              TikTok
            </a>
          )}
          <Link
            href="/admin"
            className="border-l border-white/15 pl-6 text-gold/80 transition-colors hover:text-gold"
          >
            Admin CMS
          </Link>
        </div>
      </div>
    </footer>
  );
}
