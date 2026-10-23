import {
  CINEMATIC_ARTWORK,
  cinematicArtwork,
} from "@/components/catalog/cinematicArtwork";

export const HOME_ARTWORK = {
  hero: CINEMATIC_ARTWORK[0],
  studio: CINEMATIC_ARTWORK[2],
  cards: CINEMATIC_ARTWORK,
} as const;

export function homeCardArtwork(index: number, offset = 0): string {
  return cinematicArtwork(index, offset);
}
