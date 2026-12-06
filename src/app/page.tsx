import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScheduleSection from "@/components/ScheduleSection";
import DiscographySection from "@/components/DiscographySection";
import VideoShowcaseSection from "@/components/VideoShowcaseSection";
import GallerySection from "@/components/GallerySection";
import AboutSection from "@/components/AboutSection";
import BookingSection from "@/components/BookingSection";
import Footer from "@/components/Footer";
import BirthdayModal from "@/components/BirthdayModal";
import {
  getArtistProfile,
  getGallery,
  getReleases,
  getShows,
  getVideos,
} from "@/lib/store";

export const dynamic = "force-dynamic";

function getNowTimestamp(): number {
  return Date.now();
}

export default async function HomePage() {
  const [shows, profile, releases, gallery, videos] = await Promise.all([
    getShows(),
    getArtistProfile(),
    getReleases(),
    getGallery(),
    getVideos(),
  ]);

  const now = getNowTimestamp();

  const nextShow = shows
    .filter(
      (s) =>
        new Date(s.dateTime).getTime() >= now &&
        s.status !== "cancelled" &&
        s.status !== "private"
    )
    .sort(
      (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
    )[0];

  const nextShowDate = nextShow
    ? new Date(nextShow.dateTime).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : undefined;

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <BirthdayModal profile={profile} />
      <Navbar stageName={profile.stageName} />
      <main>
        <Hero
          profile={profile}
          nextShowTitle={nextShow?.title}
          nextShowDate={nextShowDate}
        />
        <ScheduleSection
          shows={shows}
          stageName={profile.stageName}
          copy={profile.siteCopy}
          nowTimestamp={now}
        />
        <DiscographySection releases={releases} copy={profile.siteCopy} />
        <VideoShowcaseSection
          videos={videos}
          socials={profile.socials}
          copy={profile.siteCopy}
        />
        <GallerySection items={gallery} copy={profile.siteCopy} />
        <AboutSection profile={profile} />
        <BookingSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
