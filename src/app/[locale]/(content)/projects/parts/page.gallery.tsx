import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Gallery } from "./gallery";

// next.config.ts registers *.gallery.tsx only when NAEIL_PARTS_GALLERY=1.
export const metadata: Metadata = {
  title: "부품 모음",
  robots: { index: false, follow: false },
  alternates: null,
};

export default async function PartsPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ part?: string; view?: string }>;
}) {
  const { locale } = await params;
  if (process.env.NAEIL_PARTS_GALLERY !== "1" || locale !== "ko") notFound();
  setRequestLocale(locale);
  const { part, view } = await searchParams;
  return <Gallery only={part} overview={view === "overview"} />;
}
