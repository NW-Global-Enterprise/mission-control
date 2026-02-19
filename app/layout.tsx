import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CommandPalette } from "@/components/command/command-palette";
import { TopNav } from "@/components/layout/top-nav";
import { ConvexClientProvider } from "@/lib/convex-provider";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "NW Mission Control",
  description: "AI operations command center"
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="en">
      <body className="font-sans">
        <ConvexClientProvider>
          <div className="min-h-screen">
            <TopNav />
            <main className="mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8">{children}</main>
          </div>
          <CommandPalette />
        </ConvexClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
