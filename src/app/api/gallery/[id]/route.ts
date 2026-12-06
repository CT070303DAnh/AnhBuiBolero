import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getGallery, saveGallery } from "@/lib/store";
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
    "Link ảnh phải bắt đầu bằng https://, http:// hoặc /images/..."
  );

const updateGallerySchema = z.object({
  src: imageUrlSchema.optional(),
  caption: z.string().trim().min(1).optional(),
  alt: z.string().trim().optional(),
  category: z.enum(["Editorial", "Sân khấu", "Hậu trường"]).optional(),
  aspect: z.enum(["wide", "square", "portrait"]).optional(),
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
    const parsed = updateGallerySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ" },
        { status: 400 }
      );
    }

    const gallery = await getGallery();
    const index = gallery.findIndex((item) => item.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Không tìm thấy hình ảnh" },
        { status: 404 }
      );
    }

    const current = gallery[index];
    gallery[index] = {
      ...current,
      ...parsed.data,
      alt:
        parsed.data.alt !== undefined
          ? parsed.data.alt || parsed.data.caption || current.caption
          : current.alt,
    };

    await saveGallery(gallery);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(gallery[index]);
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật hình ảnh" },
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
    const gallery = await getGallery();
    const filtered = gallery.filter((item) => item.id !== id);

    if (filtered.length === gallery.length) {
      return NextResponse.json(
        { error: "Không tìm thấy hình ảnh" },
        { status: 404 }
      );
    }

    await saveGallery(filtered);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể xóa hình ảnh" },
      { status: 500 }
    );
  }
}

