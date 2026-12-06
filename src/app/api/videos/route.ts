import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVideos, saveVideos } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";
import { FeaturedVideo } from "@/types/artist";

const videoSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề video"),
  platform: z.enum(["youtube", "facebook", "tiktok"]),
  url: z
    .string()
    .trim()
    .url("Đường dẫn video không hợp lệ (cần bắt đầu bằng https://)"),
  orientation: z.enum(["landscape", "portrait"]),
  subtitle: z.string().trim().optional(),
  featured: z.boolean().optional(),
});

export async function GET() {
  const videos = await getVideos();
  return NextResponse.json(videos);
}

export async function POST(request: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const parsed = videoSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu video không hợp lệ" },
        { status: 400 }
      );
    }

    const videos = await getVideos();
    const newVideo: FeaturedVideo = {
      id: `vid-${Date.now()}`,
      title: parsed.data.title,
      platform: parsed.data.platform,
      url: parsed.data.url,
      orientation: parsed.data.orientation,
      subtitle: parsed.data.subtitle || undefined,
      featured: Boolean(parsed.data.featured),
    };

    videos.unshift(newVideo);
    await saveVideos(videos);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(newVideo, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể thêm video nổi bật" },
      { status: 500 }
    );
  }
}

