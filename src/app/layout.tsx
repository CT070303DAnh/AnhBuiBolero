import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { getArtistProfile } from "@/lib/store";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getArtistProfile();
  return {
    title: `${profile.stageName} — Official Artist Website`,
    description: profile.shortBio,
    openGraph: {
      title: `${profile.stageName} — Official Artist Website`,
      description: profile.shortBio,
      images: [profile.heroImage],
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-obsidian text-ivory selection:bg-gold/30">
        {children}
      </body>
    </html>
  );
}
