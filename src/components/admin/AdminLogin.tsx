"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";

interface AdminLoginProps {
  stageName: string;
  passwordConfigured: boolean;
}

export default function AdminLogin({
  stageName,
  passwordConfigured,
}: AdminLoginProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 py-12 text-ivory">
      <div className="w-full max-w-md border border-white/10 bg-surface p-8 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về trang chủ
          </Link>
          <Lock className="h-4 w-4 text-gold" />
        </div>

        <div className="mt-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold">
            Studio CMS
          </p>
          <h1 className="mt-2 font-serif text-3xl font-light tracking-[0.14em] text-ivory">
            {stageName}
          </h1>
          <p className="mt-2 text-xs font-light leading-relaxed text-muted">
            Nhập mật khẩu quản trị để chỉnh sửa nội dung, lịch diễn, âm nhạc,
            video và hình ảnh.
          </p>
        </div>



        {!passwordConfigured && (
          <div className="mt-5 flex items-start gap-2.5 border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Chưa cấu hình biến môi trường{" "}
              <code className="text-amber-100">ADMIN_PASSWORD</code>. Hãy thêm{" "}
              <code className="text-amber-100">ADMIN_PASSWORD=...</code> vào
              file <code className="text-amber-100">.env.local</code> (local)
              hoặc <strong>Vercel Environment Variables</strong> rồi khởi động
              lại server.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-muted">
              Mật khẩu quản trị
            </label>
            <input
              required
              autoFocus
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              className="mt-2 w-full border border-white/15 bg-obsidian px-4 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !passwordConfigured}
            className="cursor-pointer w-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.22em] text-obsidian transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập quản trị"}
          </button>
        </form>
      </div>
    </div>
  );
}
