import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVideos, saveVideos } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";

const updateVideoSchema = z.object({
  title: z.string().trim().min(1).optional(),
  platform: z.enum(["youtube", "facebook", "tiktok"]).optional(),
  url: z.string().trim().url("Đường dẫn video không hợp lệ").optional(),
  orientation: z.enum(["landscape", "portrait"]).optional(),
  subtitle: z.string().trim().optional(),
  featured: z.boolean().optional(),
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
    const parsed = updateVideoSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ" },
        { status: 400 }
      );
    }

    const videos = await getVideos();
    const index = videos.findIndex((v) => v.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: "Không tìm thấy video" },
        { status: 404 }
      );
    }

    const current = videos[index];
    videos[index] = {
      ...current,
      ...parsed.data,
      subtitle:
        parsed.data.subtitle === ""
          ? undefined
          : parsed.data.subtitle ?? current.subtitle,
    };

    await saveVideos(videos);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(videos[index]);
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật video" },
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
    const videos = await getVideos();
    const filtered = videos.filter((v) => v.id !== id);

    if (filtered.length === videos.length) {
      return NextResponse.json(
        { error: "Không tìm thấy video" },
        { status: 404 }
      );
    }

    await saveVideos(filtered);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể xóa video" },
      { status: 500 }
    );
  }
}

