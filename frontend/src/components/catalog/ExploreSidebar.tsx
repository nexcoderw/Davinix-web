import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import type { Genre } from "@/lib/catalog/types";

const quickLinks = [
  { label: "All Titles", href: "/explore", icon: "compass" as const },
  {
    label: "New Releases",
    href: "/explore?sort=new",
    icon: "sparkles" as const,
  },
  { label: "Trending", href: "/movies", icon: "film" as const },
  { label: "Top Rated", href: "/explore?sort=top", icon: "bookmark" as const },
];

export function ExploreSidebar({
  genres,
  selectedGenre,
}: {
  genres: Genre[];
  selectedGenre?: string;
}) {
  return (
    <aside className="browse-sidebar" aria-label="Explore categories">
      <h1>Explore</h1>
      <nav>
        {quickLinks.map((item, index) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={index === 0 && !selectedGenre ? "page" : undefined}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        ))}
        {genres.map((genre) => (
          <Link
            key={genre.id}
            href={`/explore?${new URLSearchParams({ genre: genre.slug })}`}
            aria-current={selectedGenre === genre.slug ? "page" : undefined}
          >
            <span className="browse-sidebar__dot" aria-hidden="true" />
            {genre.name}
          </Link>
        ))}
      </nav>
      <Link className="browse-sidebar__creators" href="/creators">
        <Icon name="user" /> Creators
      </Link>
    </aside>
  );
}
