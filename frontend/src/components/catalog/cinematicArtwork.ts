import type { CatalogTitle } from "@/lib/catalog/types";

export const CINEMATIC_ARTWORK = [
  "/Braided warrior over a golden kingdom-1.png",
  "/Golden Dawn Over a Misty Castle Valley-2.png",
  "/Lone Traveler Beneath the Violet Moon-3.png",
  "/Violet Mountain Valley at Midnight-4.png",
] as const;

export const DISCOVERY_HERO_ARTWORK: Record<
  CatalogTitle["contentType"],
  string
> = {
  movie: CINEMATIC_ARTWORK[0],
  series: CINEMATIC_ARTWORK[2],
};

export function cinematicArtwork(index: number, offset = 0): string {
  return CINEMATIC_ARTWORK[(index + offset) % CINEMATIC_ARTWORK.length];
}
