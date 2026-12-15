# Danivix web redesign — Phase 4 story library and discovery

## Existing story architecture

The web client has two documented content paths: the catalog API for movies,
series, genres, search, and interactive stories, and the writing API for
published chapter-based text stories. Existing routes include `/explore`,
`/search`, `/library`, `/my-list`, `/watch-history`, `/stories/read/[storyId]`,
and interactive story routes under `/stories/[storyId]`.

## Discovery improvements

The existing Explore page continues to use `getExploreCatalog` and its real
genre/content-type filters. It now also requests published text stories through
the existing `getPublicTextStories` endpoint. A text-story service failure is
isolated to that section so movie/series discovery remains usable; no fallback
or fake records are created. The home recent-story area now uses the same
reusable story-card component.

## Shared story cards

`StoryCard` and `StoryGrid` live in `frontend/src/components/writing` and
display available data only: cover, title, author, genre, chapter count,
publication date, synopsis, and the existing `/stories/read/[storyId]` route.
Missing covers use the existing `MediaArtwork` placeholder. Cards preserve
keyboard focus, responsive grids, text truncation, and reduced-motion behavior.

## Search, filters, and library

Search still uses the existing `movies/search/` contract and clearly separates
movie, series, and creator destinations. Text-story search was not invented
because no documented text-story search endpoint exists. Explore genre and sort
links continue to use the existing catalog query parameters.

`LibraryHub` continues to use the authenticated platform endpoints for
watchlist and continue-watching data, including resume links, progress, remove
actions, loading/error states, and user isolation. The current backend contract
does not expose saved text-story bookmarks or text-story reading history, so no
fictional library categories were added.

## Story details and reading

Text-story cards link to the existing manuscript reader. Interactive story
details continue to use the existing story-detail and session routes. No API
contract or story URL was changed.

## Validation

From `frontend`:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test -- --run
npm run build
```

Final validation passed with 40 test files and 120 tests. The production build
completed successfully. Git diff checks also passed. Browser/device validation
was not claimed because no browser runner is configured in this repository.

## Known limitations

- The catalog API currently drives movie/series search and filters; text-story
  search and genre filtering are not exposed through a documented endpoint.
- The existing library backend contract covers movie watchlist and progress,
  not text-story bookmarks or chapter progress.
- Explore requests the public text-story list separately and shows up to eight
  records in its community section; server-side pagination for that endpoint is
  not currently represented in the web type layer.

## Recommended Phase 5

Focus on the text-story reading experience: chapter navigation, reading
preferences, progress persistence when an endpoint is available, author
context, and accessible reader controls. Keep interactive story sessions and
text manuscripts on their existing API boundaries.
