import { NextResponse } from "next/server";
import { z } from "zod";
import { addBooking, getBookings } from "@/lib/store";
import { requireAdminApi } from "@/lib/auth";
import { BookingRequest } from "@/types/artist";

const bookingSchema = z.object({
  organizerName: z.string().min(2, "Vui lòng nhập họ tên người liên hệ"),
  organization: z.string().min(2, "Vui lòng nhập tên đơn vị / nhãn hàng"),
  email: z.string().email("Địa chỉ email không hợp lệ"),
  phone: z.string().min(8, "Số điện thoại không hợp lệ"),
  eventDate: z.string().min(1, "Vui lòng chọn ngày dự kiến"),
  location: z.string().min(2, "Vui lòng nhập địa điểm tổ chức"),
  eventType: z.string().min(2, "Vui lòng chọn loại sự kiện"),
  budget: z.string().optional(),
  message: z.string().min(5, "Vui lòng mô tả ngắn gọn yêu cầu chương trình"),
});

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  const bookings = await getBookings();
  return NextResponse.json(bookings);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin đặt lịch chưa hợp lệ" },
        { status: 400 }
      );
    }

    const newBooking: BookingRequest = {
      id: `booking-${Date.now()}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };

    await addBooking(newBooking);

    // Gợi ý tích hợp Resend khi lên production:
    // if (process.env.RESEND_API_KEY) { ... gửi email thông báo tới quản lý ... }

    return NextResponse.json(
      { success: true, booking: newBooking },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Đã có lỗi xảy ra khi gửi yêu cầu booking" },
      { status: 500 }
    );
  }
}
