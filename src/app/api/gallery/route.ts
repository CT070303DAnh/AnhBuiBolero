import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getGallery, saveGallery } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";
import { GalleryItem } from "@/types/artist";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Vui lòng dán đường dẫn hình ảnh")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Link ảnh phải bắt đầu bằng https://, http:// hoặc /images/..."
  );

const gallerySchema = z.object({
  src: imageUrlSchema,
  caption: z.string().trim().min(1, "Vui lòng nhập chú thích cho hình ảnh"),
  alt: z.string().trim().optional(),
  category: z.enum(["Editorial", "Sân khấu", "Hậu trường"]),
  aspect: z.enum(["wide", "square", "portrait"]),
});

export async function GET() {
  const gallery = await getGallery();
  return NextResponse.json(gallery);
}

export async function POST(request: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const parsed = gallerySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu hình ảnh không hợp lệ" },
        { status: 400 }
      );
    }

    const gallery = await getGallery();
    const newItem: GalleryItem = {
      id: `g-${Date.now()}`,
      src: parsed.data.src,
      caption: parsed.data.caption,
      alt: parsed.data.alt || parsed.data.caption,
      category: parsed.data.category,
      aspect: parsed.data.aspect,
    };

    gallery.unshift(newItem);
    await saveGallery(gallery);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể thêm hình ảnh" },
      { status: 500 }
    );
  }
}

