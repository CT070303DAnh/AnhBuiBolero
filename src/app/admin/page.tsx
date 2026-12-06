import AdminDashboard from "@/components/AdminDashboard";
import AdminLogin from "@/components/admin/AdminLogin";
import {
  isAdminAuthenticated,
  isAdminPasswordConfigured,
} from "@/lib/auth";
import {
  getArtistProfile,
  getBookings,
  getGallery,
  getReleases,
  getShows,
  getStorageMode,
  getVideos,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const profile = await getArtistProfile();

  if (!authed) {
    return (
      <AdminLogin
        stageName={profile.stageName}
        usingDefaultPassword={!isAdminPasswordConfigured()}
      />
    );
  }

  const [shows, bookings, releases, gallery, videos] = await Promise.all([
    getShows(),
    getBookings(),
    getReleases(),
    getGallery(),
    getVideos(),
  ]);

  const storageMode = getStorageMode();
  const isVercelWithoutRedis =
    process.env.VERCEL === "1" && storageMode === "local";

  return (
    <AdminDashboard
      initialShows={shows}
      initialBookings={bookings}
      initialProfile={profile}
      initialReleases={releases}
      initialGallery={gallery}
      initialVideos={videos}
      storageMode={storageMode}
      isVercelWithoutRedis={isVercelWithoutRedis}
    />
  );
}
