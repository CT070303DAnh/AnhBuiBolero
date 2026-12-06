import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    if (!isAdminPasswordConfigured()) {
      return NextResponse.json(
        {
          error:
            "Chưa cấu hình biến môi trường ADMIN_PASSWORD (.env.local hoặc Vercel Environment Variables).",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === "string" ? body.password : "";

    if (!password.trim()) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu quản trị." },
        { status: 400 }
      );
    }

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";
    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions(isHttps));
    return res;
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý đăng nhập." },
      { status: 500 }
    );
  }
}
