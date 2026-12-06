import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getArtistProfile, saveArtistProfile } from "@/lib/store";
import { defaultSiteCopy } from "@/data/artist";
import { requireAdminApi } from "@/lib/auth";

function normalizeOptionalLink(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập đường dẫn hình ảnh")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Link ảnh phải bắt đầu bằng https://, http:// hoặc đường dẫn nội bộ /images/..."
  );

const optionalLinkSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => normalizeOptionalLink(val));

const profileSchema = z.object({
  stageName: z.string().trim().min(1, "Vui lòng nhập nghệ danh"),
  tagline: z.string().trim().min(1, "Vui lòng nhập dòng giới thiệu ngắn"),
  shortBio: z.string().trim().min(1, "Vui lòng nhập mô tả ngắn"),
  fullBio: z
    .array(z.string().trim().min(1))
    .min(1, "Vui lòng nhập ít nhất 1 đoạn tiểu sử"),
  heroImage: imageUrlSchema,
  stageImage: imageUrlSchema,
  managementEmail: z.string().trim().email("Email quản lý không hợp lệ"),
  managementPhone: z.string().trim().min(5, "Số điện thoại không hợp lệ"),
  pressKitUrl: optionalLinkSchema,
  socials: z.object({
    instagram: optionalLinkSchema,
    youtube: optionalLinkSchema,
    spotify: optionalLinkSchema,
    facebook: optionalLinkSchema,
    tiktok: optionalLinkSchema,
  }),
  highlights: z.array(
    z.object({
      label: z.string().trim().min(1, "Nhãn thống kê không được để trống"),
      value: z.string().trim().min(1, "Giá trị thống kê không được để trống"),
    })
  ),
  siteCopy: z
    .object({
      scheduleEyebrow: z.string().trim().optional(),
      scheduleTitle: z.string().trim().optional(),
      musicEyebrow: z.string().trim().optional(),
      musicTitle: z.string().trim().optional(),
      musicDescription: z.string().trim().optional(),
      videosEyebrow: z.string().trim().optional(),
      videosTitle: z.string().trim().optional(),
      videosDescription: z.string().trim().optional(),
      galleryEyebrow: z.string().trim().optional(),
      galleryTitle: z.string().trim().optional(),
      galleryDescription: z.string().trim().optional(),
      aboutEyebrow: z.string().trim().optional(),
      aboutTitle: z.string().trim().optional(),
      epkDescription: z.string().trim().optional(),
      bookingEyebrow: z.string().trim().optional(),
      bookingTitle: z.string().trim().optional(),
      bookingDescription: z.string().trim().optional(),
    })
    .optional(),
});

export async function GET() {
  const profile = await getArtistProfile();
  return NextResponse.json(profile);
}

export async function PUT(request: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const fieldPath = issue?.path?.length ? ` (${issue.path.join(".")})` : "";
      return NextResponse.json(
        {
          error: `${issue?.message || "Dữ liệu hồ sơ không hợp lệ"}${fieldPath}`,
        },
        { status: 400 }
      );
    }

    const incomingCopy = parsed.data.siteCopy || {};
    const updated = {
      ...parsed.data,
      siteCopy: {
        scheduleEyebrow:
          incomingCopy.scheduleEyebrow ?? defaultSiteCopy.scheduleEyebrow,
        scheduleTitle:
          incomingCopy.scheduleTitle || defaultSiteCopy.scheduleTitle,
        musicEyebrow: incomingCopy.musicEyebrow ?? defaultSiteCopy.musicEyebrow,
        musicTitle: incomingCopy.musicTitle || defaultSiteCopy.musicTitle,
        musicDescription:
          incomingCopy.musicDescription ?? defaultSiteCopy.musicDescription,
        videosEyebrow:
          incomingCopy.videosEyebrow ?? defaultSiteCopy.videosEyebrow,
        videosTitle: incomingCopy.videosTitle || defaultSiteCopy.videosTitle,
        videosDescription:
          incomingCopy.videosDescription ?? defaultSiteCopy.videosDescription,
        galleryEyebrow:
          incomingCopy.galleryEyebrow ?? defaultSiteCopy.galleryEyebrow,
        galleryTitle: incomingCopy.galleryTitle || defaultSiteCopy.galleryTitle,
        galleryDescription:
          incomingCopy.galleryDescription ?? defaultSiteCopy.galleryDescription,
        aboutEyebrow: incomingCopy.aboutEyebrow ?? defaultSiteCopy.aboutEyebrow,
        aboutTitle: incomingCopy.aboutTitle || defaultSiteCopy.aboutTitle,
        epkDescription:
          incomingCopy.epkDescription ?? defaultSiteCopy.epkDescription,
        bookingEyebrow:
          incomingCopy.bookingEyebrow ?? defaultSiteCopy.bookingEyebrow,
        bookingTitle: incomingCopy.bookingTitle || defaultSiteCopy.bookingTitle,
        bookingDescription:
          incomingCopy.bookingDescription ?? defaultSiteCopy.bookingDescription,
      },
    };

    await saveArtistProfile(updated);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Không thể lưu nội dung hồ sơ",
      },
      { status: 500 }
    );
  }
}
