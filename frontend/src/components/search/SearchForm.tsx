"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";

export function SearchForm({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(
      value ? `/search?${new URLSearchParams({ q: value })}` : "/search",
    );
  }

  return (
    <form className="search-form" role="search" onSubmit={submit}>
      <Icon name="search" />
      <label className="sr-only" htmlFor="catalog-search">
        Search movies and interactive stories
      </label>
      <input
        id="catalog-search"
        type="search"
        maxLength={120}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search movies and interactive stories"
      />
      <button className="button button--primary button--compact" type="submit">
        Search
      </button>
    </form>
  );
}
