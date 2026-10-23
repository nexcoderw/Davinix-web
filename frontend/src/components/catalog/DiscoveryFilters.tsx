"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Genre } from "@/lib/catalog/types";

export function DiscoveryFilters({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function update(name: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="discovery-filters" aria-label="Movie filters">
      <label>
        <span className="sr-only">Genre</span>
        <select
          value={searchParams.get("genre") ?? ""}
          onChange={(event) => update("genre", event.target.value)}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.slug}>
              {genre.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Release year</span>
        <select aria-label="Release year" defaultValue="all">
          <option value="all">All years</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Sort titles</span>
        <select
          value={searchParams.get("ordering") ?? "-view_count"}
          onChange={(event) => update("ordering", event.target.value)}
        >
          <option value="-view_count">Popular</option>
          <option value="-release_date">Newest</option>
          <option value="title">A–Z</option>
        </select>
      </label>
    </div>
  );
}
