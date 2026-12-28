import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getNotifications } from "@/lib/notifications";
import { getSetting } from "@/lib/queries";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LifeOS",
    template: "%s · LifeOS",
  },
  description:
    "Kişisel yaşam işletim sistemi: görevler, alışkanlıklar, hedefler, antrenman, finans, ders ve notlar tek bir yerde.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Profil adı ve bildirimler mevcut yerel verilerden türetilir
  const profileName = getSetting("display_name", "Abdul");
  const notifications = getNotifications();

  return (
    <html
      lang="tr"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AppShell profileName={profileName} notifications={notifications}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
