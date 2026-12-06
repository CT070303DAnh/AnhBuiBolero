import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getReleases, saveReleases } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";
import { Release } from "@/types/artist";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập link ảnh bìa")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Link ảnh bìa phải bắt đầu bằng https://, http:// hoặc /images/..."
  );

const optionalUrlSchema = z
  .string()
  .trim()
  .url("Đường dẫn nghe nhạc không hợp lệ")
  .optional()
  .or(z.literal(""));

const releaseSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tên sản phẩm âm nhạc"),
  type: z.enum(["Album", "Single", "Live Session", "EP"]),
  year: z.string().trim().min(2, "Vui lòng nhập năm phát hành"),
  duration: z.string().trim().min(1, "Vui lòng nhập thời lượng hoặc số ca khúc"),
  coverImage: imageUrlSchema,
  description: z.string().trim().min(1, "Vui lòng nhập mô tả sản phẩm"),
  featured: z.boolean().optional(),
  links: z.object({
    spotify: optionalUrlSchema,
    appleMusic: optionalUrlSchema,
    youtube: optionalUrlSchema,
    facebook: optionalUrlSchema,
  }),
});

export async function GET() {
  const releases = await getReleases();
  return NextResponse.json(releases);
}

export async function POST(request: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const parsed = releaseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const releases = await getReleases();
    const newRelease: Release = {
      id: `release-${Date.now()}`,
      title: parsed.data.title,
      type: parsed.data.type,
      year: parsed.data.year,
      duration: parsed.data.duration,
      coverImage: parsed.data.coverImage,
      description: parsed.data.description,
      featured: Boolean(parsed.data.featured),
      links: {
        spotify: parsed.data.links.spotify || undefined,
        appleMusic: parsed.data.links.appleMusic || undefined,
        youtube: parsed.data.links.youtube || undefined,
        facebook: parsed.data.links.facebook || undefined,
      },
    };

    releases.unshift(newRelease);
    await saveReleases(releases);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(newRelease, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể thêm sản phẩm âm nhạc" },
      { status: 500 }
    );
  }
}

