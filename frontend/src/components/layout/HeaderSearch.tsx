"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";

export function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(
      value ? `/search?${new URLSearchParams({ q: value })}` : "/search",
    );
  }

  return (
    <form className="header-search" role="search" onSubmit={submit}>
      <Icon name="search" />
      <label className="sr-only" htmlFor="header-search">
        Search movies, series, and creators
      </label>
      <input
        id="header-search"
        type="search"
        value={query}
        maxLength={120}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search movies, series, creators…"
      />
    </form>
  );
}
