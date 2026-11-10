# DANIVIX contributor instructions

Read `docs/README.md` and every relevant rule in `docs/standards/` before changing code. Keep product decisions aligned with `docs/product/` and architecture aligned with `docs/architecture/`. Never commit secrets or bypass tests, authorization, migrations, or documented review requirements.

Use `docs/design/references/danivix-screen-storyboard.png` as the official visual reference. Preserve its dark cinematic identity, purple accents, poster and card treatments, controls, navigation, and layouts. Flutter visuals must use reusable widgets and centralized tokens; do not embed feature-level visual constants or replace the established style.

Keep the 40 mobile screens and 12 admin pages documented in `docs/product/screen-inventory.md`, clearly distinguishing implemented work from roadmap work. Develop progressively, beginning with authentication and onboarding. Connect Fluttr features only to ready, documented Django REST endpoints, and keep PostgreSQL as the authoritative database.

Never run `git add`, `git commit`, `git push`, or any other command that changes Git repository state. After every task:

1. List every created or modified file.
2. Summarize the changes.
3. Report each check or test run and its observed result.
4. Provide one professional Conventional Commit message for every created,
   modified, renamed, or deleted file, following the one-file-per-commit rule in
   `docs/standards/git.md`. Present each file as an explicit command pair using
   its real path:

   ```bash
   git add -- path/to/file.dart
   git commit -m "type(scope): imperative summary"
   ```

   Generate these commands for the project owner to run manually; never execute
   them.
5. State explicitly that no Git commit or push was performed.

Preserve working code and unrelated documentation. Store development standards only in `docs/standards/` and design reference images only in `docs/design/references/`.
