export type ShowStatus = "upcoming" | "sold_out" | "private" | "cancelled";

export interface Show {
  id: string;
  title: string;
  dateTime: string; // ISO string e.g. "2026-12-18T20:00:00+07:00"
  venue: string;
  city: string;
  status: ShowStatus;
  ticketUrl?: string;
  mapsUrl?: string;
  note?: string;
}

export interface Release {
  id: string;
  title: string;
  type: "Album" | "Single" | "Live Session" | "EP";
  year: string;
  duration: string;
  coverImage: string;
  description: string;
  featured?: boolean;
  links: {
    spotify?: string;
    appleMusic?: string;
    youtube?: string;
    facebook?: string;
  };
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: "Editorial" | "Sân khấu" | "Hậu trường";
  aspect: "wide" | "square" | "portrait";
}

export interface BookingRequest {
  id: string;
  organizerName: string;
  organization: string;
  email: string;
  phone: string;
  eventDate: string;
  location: string;
  eventType: string;
  budget?: string;
  message: string;
  createdAt: string;
}

export type VideoPlatform = "youtube" | "facebook" | "tiktok";
export type VideoOrientation = "landscape" | "portrait";

export interface FeaturedVideo {
  id: string;
  title: string;
  platform: VideoPlatform;
  url: string;
  orientation: VideoOrientation;
  subtitle?: string;
  featured?: boolean;
}

export interface SiteCopy {
  scheduleEyebrow: string;
  scheduleTitle: string;
  musicEyebrow: string;
  musicTitle: string;
  musicDescription: string;
  videosEyebrow: string;
  videosTitle: string;
  videosDescription: string;
  galleryEyebrow: string;
  galleryTitle: string;
  galleryDescription: string;
  aboutEyebrow: string;
  aboutTitle: string;
  epkDescription: string;
  bookingEyebrow: string;
  bookingTitle: string;
  bookingDescription: string;
}

export interface ArtistProfile {
  stageName: string;
  tagline: string;
  shortBio: string;
  fullBio: string[];
  heroImage: string;
  stageImage: string;
  managementEmail: string;
  managementPhone: string;
  pressKitUrl: string;
  socials: {
    instagram: string;
    youtube: string;
    spotify: string;
    facebook: string;
    tiktok: string;
  };
  highlights: {
    label: string;
    value: string;
  }[];
  siteCopy: SiteCopy;
}
