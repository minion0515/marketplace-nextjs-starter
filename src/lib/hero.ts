import "server-only";

import { query } from "@/lib/db";

export type HeroSlide = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  sortOrder: number;
  isActive: boolean;
};

type SlideRow = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_label: string | null;
  cta_href: string | null;
  sort_order: number;
  is_active: boolean;
};

function resolveHeroImage(url: string) {
  if (url.includes("photo-1441986300917-64674bd600d8")) return "/hero/storefront.jpg";
  if (url.includes("photo-1505740420928-5e560c06d30e")) return "/hero/audio.jpg";
  if (url.includes("photo-1495474472287-4d71bcdd2085")) return "/hero/kitchen.jpg";
  if (url.includes("photo-1500530855697-b586d89ba3ee")) return "/hero/outdoor.jpg";
  return url;
}

function mapSlide(row: SlideRow): HeroSlide {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: resolveHeroImage(row.image_url),
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

export async function listHeroSlides(activeOnly = true) {
  const result = await query<SlideRow>(
    `SELECT id, title, subtitle, image_url, cta_label, cta_href, sort_order, is_active
     FROM hero_slides
     ${activeOnly ? "WHERE is_active = true" : ""}
     ORDER BY sort_order, created_at`,
  );
  return result.rows.map(mapSlide);
}
