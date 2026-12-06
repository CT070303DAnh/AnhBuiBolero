# Website Cá Nhân Ca Sĩ — Phong Cách Tối Giản Sang Trọng

Dự án xây dựng bằng **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Framer Motion** và **Zod** với phong cách editorial tối giản sang trọng (Obsidian `#09090B` + Champagne Gold `#C9A96E` + Warm Ivory `#F5F2EB`, font `Cormorant Garamond` & `Inter`).

## Tính năng đã hoàn thiện

1. **Trang công khai (`/`):**
   - **Hero Editorial toàn màn hình:** Ảnh chân dung độ phân giải cao, thông báo đêm diễn gần nhất và CTA nổi bật.
   - **Lịch trình diễn thông minh (`#schedule`):** Tự động tách tab **Sắp diễn** và **Đã diễn**, hiển thị trạng thái (`Mở bán vé`, `Hết vé`, `Show kín`, `Đã hủy`), hỗ trợ **Thêm vào Google Calendar** và tải file **`.ICS`** cho iPhone/Apple Calendar.
   - **Âm nhạc & Tuyển tập (`#music`):** Giới thiệu Album, Live Session, Single kèm liên kết Spotify, Apple Music, YouTube.
   - **Thư viện hình ảnh (`#gallery`):** Lưới ảnh editorial kèm **Lightbox** xem toàn màn hình.
   - **Tiểu sử & Press Kit (`#about`):** Câu chuyện nghệ sĩ, các cột mốc sự nghiệp và khu vực EPK.
   - **Form Đặt lịch diễn (`#booking`):** Kiểm tra dữ liệu bằng `Zod`, lưu yêu cầu trực tiếp vào hệ thống quản trị.

2. **Trang quản lý lịch diễn & Booking (`/admin`):**
   - Thêm mới, chỉnh sửa, đổi trạng thái nhanh (`Mở bán vé` / `Hết vé` / `Show kín` / `Đã hủy`) và xóa lịch diễn.
   - Xem danh sách toàn bộ yêu cầu Booking từ bầu show / nhãn hàng.
   - Dữ liệu được lưu tại thư mục `data/shows.json` và `data/bookings.json`, cấu trúc chuẩn sẵn sàng nâng cấp lên **Sanity CMS** hoặc **PostgreSQL/Supabase** khi triển khai production.

## Chạy dự án trên máy

```bash
cd D:\singer-website
npm run dev
```

Mở trình duyệt tại:
- Trang nghệ sĩ: `http://localhost:3000`
- Trang quản lý lịch diễn: `http://localhost:3000/admin`

## Tùy chỉnh nhanh thông tin ca sĩ

- Đổi nghệ danh, tiểu sử, liên kết mạng xã hội, danh sách Album/MV và Gallery tại: `src/data/artist.ts`
- Thay thế bộ ảnh trong thư mục: `public/images/` (`hero.jpg`, `stage.jpg`, `album-1.jpg`, `album-2.jpg`)
