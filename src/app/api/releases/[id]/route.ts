import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getReleases, saveReleases } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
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

const updateReleaseSchema = z.object({
  title: z.string().trim().min(1).optional(),
  type: z.enum(["Album", "Single", "Live Session", "EP"]).optional(),
  year: z.string().trim().min(2).optional(),
  duration: z.string().trim().min(1).optional(),
  coverImage: imageUrlSchema.optional(),
  description: z.string().trim().min(1).optional(),
  featured: z.boolean().optional(),
  links: z
    .object({
      spotify: optionalUrlSchema,
      appleMusic: optionalUrlSchema,
      youtube: optionalUrlSchema,
      facebook: optionalUrlSchema,
    })
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateReleaseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Dữ liệu cập nhật sản phẩm âm nhạc không hợp lệ",
        },
        { status: 400 }
      );
    }

    const releases = await getReleases();
    const index = releases.findIndex((r) => r.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm âm nhạc" },
        { status: 404 }
      );
    }

    const current = releases[index];
    const nextLinks = parsed.data.links
      ? {
          spotify:
            parsed.data.links.spotify === ""
              ? undefined
              : parsed.data.links.spotify ?? current.links.spotify,
          appleMusic:
            parsed.data.links.appleMusic === ""
              ? undefined
              : parsed.data.links.appleMusic ?? current.links.appleMusic,
          youtube:
            parsed.data.links.youtube === ""
              ? undefined
              : parsed.data.links.youtube ?? current.links.youtube,
          facebook:
            parsed.data.links.facebook === ""
              ? undefined
              : parsed.data.links.facebook ?? current.links.facebook,
        }
      : current.links;

    releases[index] = {
      ...current,
      ...parsed.data,
      links: nextLinks,
    };

    await saveReleases(releases);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(releases[index]);
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm âm nhạc" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const { id } = await context.params;
    const releases = await getReleases();
    const filtered = releases.filter((r) => r.id !== id);

    if (filtered.length === releases.length) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm âm nhạc" },
        { status: 404 }
      );
    }

    await saveReleases(filtered);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm âm nhạc" },
      { status: 500 }
    );
  }
}

