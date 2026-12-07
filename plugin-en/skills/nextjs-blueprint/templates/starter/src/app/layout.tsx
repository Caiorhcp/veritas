import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // Absolute URLs for Open Graph and canonical links come from this base.
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: { default: "Starter", template: "%s · Starter" },
  description: "A production-ready Next.js starter.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
