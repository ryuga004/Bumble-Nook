import type { Metadata } from "next";
import Link from "next/link";
import "@/styles/public.css";

export const metadata: Metadata = {
  title: "Page not found · Bumble Nook",
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen p-4">
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link href="/">Back to home</Link>
      </body>
    </html>
  );
}
