import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://batoo.it"),
  title: {
    default: "Batoo Search",
    template: "%s | Batoo Search",
  },
  description: "Cerca barche in vendita in Europa dal database Batoo.",
  icons: {
    icon: "/icons/batoo-favicon.svg",
  },
  openGraph: {
    siteName: "Batoo Search",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
