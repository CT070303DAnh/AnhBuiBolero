import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getShows, saveShows } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";
import { Show } from "@/types/artist";

const showSchema = z.object({
  title: z.string().min(2, "Tên chương trình phải có ít nhất 2 ký tự"),
  dateTime: z.string().min(1, "Vui lòng chọn ngày và giờ diễn"),
  venue: z.string().min(2, "Vui lòng nhập tên sân khấu / địa điểm"),
  city: z.string().min(2, "Vui lòng nhập thành phố"),
  status: z.enum(["upcoming", "sold_out", "private", "cancelled"]),
  ticketUrl: z.string().url("Đường dẫn vé không hợp lệ").optional().or(z.literal("")),
  mapsUrl: z.string().url("Đường dẫn Google Maps không hợp lệ").optional().or(z.literal("")),
  note: z.string().optional(),
});

export async function GET() {
  const shows = await getShows();
  return NextResponse.json(shows);
}

export async function POST(request: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const parsed = showSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const shows = await getShows();
    const newShow: Show = {
      id: `show-${Date.now()}`,
      ...parsed.data,
      ticketUrl: parsed.data.ticketUrl || undefined,
      mapsUrl: parsed.data.mapsUrl || undefined,
      note: parsed.data.note || undefined,
    };

    shows.push(newShow);
    await saveShows(shows);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(newShow, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Không thể tạo lịch diễn",
      },
      { status: 500 }
    );
  }
}
