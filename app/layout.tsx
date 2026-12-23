import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/lexend/index.css";
import "@fontsource-variable/anek-devanagari/index.css";
import "./globals.css";
import { LangProvider } from "@/components/Lang";

export const metadata: Metadata = {
  title: "What makes studying hard?",
  description: "A short, anonymous survey about focus, learning and ADHD for students, parents and teachers.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#dcd8fb" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
