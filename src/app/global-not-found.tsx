import type { Metadata } from "next";
import { fontVariables } from "@/components/public/fonts";
import { NotFoundView } from "@/components/public/not-found-view";
import "@/styles/public.css";

export const metadata: Metadata = {
  title: "Page not found · Bumble Nook",
  description: "We couldn't find that page.",
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <main className="flex flex-1 flex-col">
          <NotFoundView
            title="We couldn't find that page"
            text="Our little bee looked everywhere, but that page flew away."
            action="Back to home"
            href="/"
            localized={false}
          />
        </main>
      </body>
    </html>
  );
}
