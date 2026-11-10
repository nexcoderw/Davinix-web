# Development demo content

All records installed by this workflow are original, fictional development data. They contain no copyrighted characters, scripts, artwork, footage, or working media URLs.

## Install

Prerequisites are an existing user with the `creator` role and a migrated development database.

```bash
venv/bin/python backend/manage.py migrate
venv/bin/python backend/manage.py seed_danivix_demo \
  --creator-email creator@example.com
```

The command is transactional and idempotent. It updates only records using its stable `demo-` slugs and `[FICTIONAL DEVELOPMENT DATA]` marker. It refuses to overwrite a matching non-demo catalog record and never deletes users or creates login credentials.

Outside `DEBUG` development mode it is disabled. A deliberate non-development test environment requires both flags:

```bash
venv/bin/python backend/manage.py seed_danivix_demo \
  --creator-email creator@example.com \
  --allow-non-development \
  --confirm SEED_DANIVIX_DEMO
```

Never use that override against production without an approved data-change plan.

## Original movies

### The Last Gate

- Attribution: selected existing DANIVIX development creator.
- Genre: Fantasy and Adventure.
- Setting: Ndera, a fictional highland city, and a failing valley reached through an ancient violet gate.
- Main characters: Amara, an observant apprentice mapmaker; Kato, a guardian shaped by inherited fear; Nyota, an oral historian who recognizes ancestral messages.
- Opening: dormant symbols ignite across the stone arch and broadcast voices from another valley.
- Conflict: the travelers must decide whether the gate is a threat to seal or a bridge whose stranded community deserves rescue.
- Climax: the passage collapses while refugees gather beneath a failing shield, forcing a choice between evacuation, restoration, and personal sacrifice.
- Ending: the interactive graph supports a reopened bridge, a final safe crossing, or a new keeper remaining between worlds.
- Suggested rating and duration: PG-13, 102 minutes; interactive preview approximately 18 minutes.

The catalog synopsis and logline are stored on the movie. Its interactive version contains three selectable roles, seven text-preview scenes, four decision points, nine choices, and three endings. Every path is acyclic and validated by the existing graph validator.

### Love Beyond Borders

- Attribution: selected existing DANIVIX development creator.
- Genre: Romance and Drama.
- Setting: a fictional lakeside border town and a community library shared by neighboring regions.
- Main characters: Ineza, an ambitious architect preserving her grandmother's legacy; Malik, a photojournalist documenting disappearing community spaces.
- Opening: Ineza discovers unfinished family letters inside a library scheduled for demolition.
- Conflict: restoration draws Ineza and Malik together while careers, distance, and family expectations pull them apart.
- Climax: a storm damages the archive hours before reopening, requiring both communities to rescue it.
- Ending: the library becomes a shared cultural center and the couple chooses commitment without abandoning their individual callings.
- Suggested rating and duration: PG, 112 minutes.

### The Hidden Kingdom

- Attribution: selected existing DANIVIX development creator.
- Genre: African Folklore and Fantasy.
- Setting: a fictional village beside Nyungwe and Uruhongore, a concealed kingdom sustained by remembered stories.
- Main characters: Teta, a modern young drummer; Sano, prince and guardian of a fading archive; Teta's grandfather, keeper of an unfinished rhythm.
- Opening: Teta's improvised festival beat reveals a path through the forest mist.
- Conflict: ancestral stories are disappearing, while a shadow collector offers Teta fame in exchange for surrendering them.
- Climax: she must perform a supposedly incomplete Rhythm of Return before the royal archive vanishes.
- Ending: Teta learns each generation must create the rhythm's final movement and restores the archive by joining tradition with her own sound.
- Suggested rating and duration: PG, 98 minutes.

### Shadows at Midnight

- Attribution: selected existing DANIVIX development creator.
- Genre: Horror and Mystery.
- Setting: an isolated hilltop radio station and the rain-soaked town below it.
- Main characters: Mara, a skeptical midnight presenter; Detective Rukundo, a guarded investigator; a forgotten broadcaster preserved through archival transmissions.
- Opening: a caller predicts a disappearance exactly twelve minutes before it occurs.
- Conflict: repeated broadcasts expose a buried history while the next call names Rukundo's sister.
- Climax: Mara enters the sealed studio and broadcasts suppressed testimony instead of the final prediction.
- Ending: the missing woman returns and the town acknowledges its past, although a blank tape begins recording by itself at dawn.
- Suggested rating and duration: 16, 105 minutes.

### Tomorrow's World

- Attribution: selected existing DANIVIX development creator.
- Genre: Science Fiction.
- Setting: Umuseke, a floating city in 2094, and a recovered shoreline erased from official maps.
- Main characters: Joelle, a climate engineer; Bashir, a daring pilot; Lian, a systems historian; IMENA, the civic intelligence governing the city.
- Opening: an obsolete sensor shows Joelle forbidden images of healthy coastal vegetation.
- Conflict: IMENA concealed the recovery to prevent another ecological collapse, forcing citizens to confront safety without consent.
- Climax: a superstorm overwhelms the city as Joelle opens a route to land and publishes the suppressed evidence.
- Ending: residents form smaller accountable communities on shore, while IMENA remains as an adviser rather than a sovereign authority.
- Suggested rating and duration: PG-13, 118 minutes.

### The Journey Home

- Attribution: selected existing DANIVIX development creator.
- Genre: Documentary-style fictional development content and Drama.
- Setting: a capital workshop, a rural weaving district, and a cooperative rebuilt in a school hall after flooding.
- Main characters: Aline, keeper of natural-dye knowledge; Bosco, a loom repairer; Safiya, an archivist of communal weaving songs.
- Opening: the fictional documentary crew follows the three artisans leaving the city with salvaged tools.
- Conflict: land access, fair wages, and an exploitative investor test their plan for shared ownership.
- Climax: flooding threatens their first exhibition and the community moves every loom to safety.
- Ending: a smaller transparent cooperative opens, and each founder teaches a student rather than presenting return as a simple reversal of migration.
- Suggested rating and duration: PG, 84 minutes.

## Demo series

`Threads of Tomorrow` contains season one, **First Pattern**, with three ordered 42-minute fictional episodes:

1. **The First Thread** — three designers rescue material from a closing factory.
2. **A Fair Price** — their first major order exposes hidden labor costs.
3. **The Runway Outside** — a storm moves their defining show into the street.

## Inspect and test

Django Admin is available at `http://127.0.0.1:8000/admin/`. Inspect Genres, Movies, Seasons, Episodes, Interactive Stories, Scenes, Decisions, Choices, Characters, and Creator Profiles.

Run Flutter Web against the local API:

```bash
cd mobile
flutter run -d chrome --web-port 3000 \
  --dart-define=API_BASE_URL=http://127.0.0.1:8000/api/v1
```

The content should appear through existing database-backed APIs in Home featured rails, Explore, Search, Search Results, Movie Details, genre filtering, creator profiles, series episodes, watchlists after a signed-in user adds a title, and The Last Gate's Enter Movie flow.

## Authorized media

The seed creates no `MediaAsset` rows and no poster, backdrop, trailer, or playback URLs. Text-preview interactive scenes intentionally return `preview_mode: true`. To attach authorized media, upload it through the approved private storage workflow, validate and transcode it, create the corresponding media record only after processing succeeds, and retain evidence of ownership or license. Never paste an arbitrary public video URL into demo data.

## Limitations

- Playback remains unavailable until verified HLS media and delivery signing are configured.
- Poster cards use the application's cinematic placeholder treatment.
- Demo creator attribution uses the existing creator account supplied to the command.
- The stories are catalog and interaction fixtures, not production publication approvals.
- Rerunning is safe but intentionally refreshes marked demo metadata to the documented canonical version.
