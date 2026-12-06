import {
  ArtistProfile,
  FeaturedVideo,
  GalleryItem,
  Release,
  SiteCopy,
} from "@/types/artist";

export const defaultSiteCopy: SiteCopy = {
  scheduleEyebrow: "Live Performances",
  scheduleTitle: "Lịch Trình Diễn",
  musicEyebrow: "Discography & Releases",
  musicTitle: "Âm Nhạc & Tuyển Tập",
  musicDescription:
    "Các sản phẩm phòng thu và bản ghi hình trực tiếp được tuyển chọn — lắng nghe trên Spotify, Apple Music và YouTube.",
  videosEyebrow: "Featured Videos & Social Showcase",
  videosTitle: "Sản Phẩm & Video Nổi Bật",
  videosDescription:
    "Tuyển tập MV, sân khấu phòng trà và khoảnh khắc biểu diễn mới nhất được nhúng trực tiếp từ YouTube, Facebook và TikTok.",
  galleryEyebrow: "Visual Archive",
  galleryTitle: "Hình Ảnh & Sân Khấu",
  galleryDescription:
    "Lưu giữ những khoảnh khắc nghệ thuật từ bộ ảnh editorial đến ánh đèn sân khấu nhà hát. Nhấn vào từng ảnh để xem toàn màn hình.",
  aboutEyebrow: "Biography & Artistic Vision",
  aboutTitle: "Câu Chuyện Nghệ Thuật",
  epkDescription:
    "Dành cho báo chí, đối tác truyền thông & ban tổ chức sự kiện: bộ ảnh độ phân giải cao, tiểu sử chính thức và rider kỹ thuật sân khấu.",
  bookingEyebrow: "Booking & Inquiries",
  bookingTitle: "Liên Hệ Đặt Lịch Diễn",
  bookingDescription:
    "Dành cho đơn vị tổ chức sự kiện, nhãn hàng, phòng trà và đối tác truyền thông. Đội ngũ quản lý sẽ phản hồi trong vòng 24 giờ làm việc.",
};

export const artistProfile: ArtistProfile = {
  stageName: "Ánh Bùi",
  tagline: "Giọng Hát Trữ Tình • Bolero & Nhạc Tình Xưa",
  shortBio:
    "Gìn giữ nét đẹp sâu lắng của những tình khúc Bolero vượt thời gian trong không gian phòng trà và sân khấu đương đại sang trọng.",
  fullBio: [
    "Ánh Bùi là giọng ca trữ tình theo đuổi dòng nhạc Bolero và tình khúc vượt thời gian. Với chất giọng ngọt ngào, truyền cảm cùng lối xử lý tinh tế, mỗi đêm diễn của cô mang đến một không gian hoài niệm ấm áp, nơi từng giai điệu chạm thẳng vào ký ức người nghe.",
    "Sau những đêm nhạc phòng trà cháy vé tại TP.HCM, Hà Nội và Đà Lạt, Ánh Bùi tiếp tục ra mắt chuỗi ấn phẩm thu âm mộc chất lượng cao và thực hiện các đêm nhạc trữ tình chọn lọc trên toàn quốc.",
  ],
  heroImage: "/images/hero.jpg",
  stageImage: "/images/stage.jpg",
  managementEmail: "booking@laman-official.vn",
  managementPhone: "+84 909 888 268",
  pressKitUrl: "#booking",
  socials: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    spotify: "https://open.spotify.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
  },
  highlights: [
    { label: "Đêm diễn Solo", value: "24+" },
    { label: "Lượt nghe trực tuyến", value: "18M+" },
    { label: "Album & EP", value: "04" },
    { label: "Thành phố lưu diễn", value: "09" },
  ],
  siteCopy: defaultSiteCopy,
};

export const releases: Release[] = [
  {
    id: "anh-sang-trong-dem",
    title: "Ánh Sáng Trong Đêm",
    type: "Album",
    year: "2026",
    duration: "38 phút • 9 ca khúc",
    coverImage: "/images/album-1.jpg",
    description:
      "Album phòng thu thứ hai khai thác sự tĩnh lặng và ánh sáng nội tâm với phần hòa âm dàn dây kết hợp piano mộc.",
    featured: true,
    links: {
      spotify: "https://open.spotify.com",
      appleMusic: "https://music.apple.com",
      youtube: "https://youtube.com",
    },
  },
  {
    id: "phim-dan-mua-thu",
    title: "Phím Đàn Mùa Thu",
    type: "Live Session",
    year: "2026",
    duration: "14 phút • 3 bản thu mộc",
    coverImage: "/images/album-2.jpg",
    description:
      "Phiên bản thu trực tiếp một lần duy nhất cùng dương cầm trong không gian nhà hát không khán giả.",
    links: {
      spotify: "https://open.spotify.com",
      appleMusic: "https://music.apple.com",
      youtube: "https://youtube.com",
    },
  },
  {
    id: "mot-nguoi-o-lai",
    title: "Một Người Ở Lại",
    type: "Single",
    year: "2025",
    duration: "04:18",
    coverImage: "/images/stage.jpg",
    description:
      "Đĩa đơn mở đường đạt hơn 5 triệu lượt nghe và trở thành ca khúc kết màn quen thuộc trong mọi đêm nhạc.",
    links: {
      spotify: "https://open.spotify.com",
      appleMusic: "https://music.apple.com",
      youtube: "https://youtube.com",
    },
  },
];

export const galleryItems: GalleryItem[] = [
  {
    id: "g-1",
    src: "/images/hero.jpg",
    alt: "Ánh Bùi - Bộ ảnh Editorial Thu Đông 2026",
    caption: "Nocturne Editorial — Studio Session 2026",
    category: "Editorial",
    aspect: "wide",
  },
  {
    id: "g-2",
    src: "/images/album-1.jpg",
    alt: "Chân dung nghệ thuật ánh sáng vàng",
    caption: "Ánh Sáng Trong Đêm — Album Artwork",
    category: "Editorial",
    aspect: "square",
  },
  {
    id: "g-3",
    src: "/images/album-2.jpg",
    alt: "Dương cầm và lụa tối màu",
    caption: "Phím Đàn Mùa Thu — Acoustic Concept",
    category: "Hậu trường",
    aspect: "square",
  },
  {
    id: "g-4",
    src: "/images/stage.jpg",
    alt: "Đêm diễn Acoustic tại Nhà hát Thành phố",
    caption: "Live in Concert — Nhà hát Thành phố",
    category: "Sân khấu",
    aspect: "wide",
  },
];

export const featuredVideos: FeaturedVideo[] = [
  {
    id: "vid-yt-1",
    title: "Ánh Sáng Trong Đêm — Official Live Session",
    subtitle: "Nhà Hát Thành Phố • Full Acoustic Band",
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    orientation: "landscape",
    featured: true,
  },
  {
    id: "vid-yt-2",
    title: "Phím Đàn Mùa Thu — Piano & Vocal",
    subtitle: "Studio Session 2026",
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=5qap5aO4i9A",
    orientation: "landscape",
  },
  {
    id: "vid-yt-3",
    title: "Một Người Ở Lại — Official MV",
    subtitle: "Đĩa đơn mở đường",
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=DWcJFNfaw9c",
    orientation: "landscape",
  },
  {
    id: "vid-yt-4",
    title: "Liên Khúc Tình Khúc Xưa — Phòng Trà Đêm Đông",
    subtitle: "Live Recording",
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=lTRiuFIWV54",
    orientation: "landscape",
  },
];
