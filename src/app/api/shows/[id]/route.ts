import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getShows, saveShows } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";

const updateShowSchema = z.object({
  title: z.string().min(2).optional(),
  dateTime: z.string().min(1).optional(),
  venue: z.string().min(2).optional(),
  city: z.string().min(2).optional(),
  status: z.enum(["upcoming", "sold_out", "private", "cancelled"]).optional(),
  ticketUrl: z.string().url().optional().or(z.literal("")),
  mapsUrl: z.string().url().optional().or(z.literal("")),
  note: z.string().optional(),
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
    const parsed = updateShowSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ" },
        { status: 400 }
      );
    }

    const shows = await getShows();
    const index = shows.findIndex((s) => s.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Không tìm thấy lịch diễn" }, { status: 404 });
    }

    shows[index] = {
      ...shows[index],
      ...parsed.data,
      ticketUrl:
        parsed.data.ticketUrl === "" ? undefined : parsed.data.ticketUrl ?? shows[index].ticketUrl,
      mapsUrl:
        parsed.data.mapsUrl === "" ? undefined : parsed.data.mapsUrl ?? shows[index].mapsUrl,
    };

    await saveShows(shows);
    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json(shows[index]);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Không thể cập nhật lịch diễn",
      },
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
    const shows = await getShows();
    const filtered = shows.filter((s) => s.id !== id);

    if (filtered.length === shows.length) {
      return NextResponse.json({ error: "Không tìm thấy lịch diễn" }, { status: 404 });
    }

    await saveShows(filtered);
    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Không thể xóa lịch diễn",
      },
      { status: 500 }
    );
  }
}
