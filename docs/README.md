# DANIVIX documentation

These documents are mandatory engineering policy. Read the relevant standards before proposing or implementing a change.

- `standards/`: enforceable design, engineering, security, delivery, media, AI, moderation, and documentation rules.
- `product/`: product scope, roles, screens, and staged roadmap.
- `architecture/`: current system, data, and API boundaries.

## Local setup

Copy `.env.example` to `.env`, set a strong secret, then run `docker compose up --build`. API: `http://localhost:8000/api/v1/`; client health: `http://localhost:8000/api/v1/health/`; infrastructure health: `http://localhost:8000/health/`; OpenAPI UI: `http://localhost:8000/api/docs/`; schema: `http://localhost:8000/api/schema/`.

Run Flutter with `cd mobile && flutter pub get && flutter run --dart-define=API_BASE_URL=<url>/api/v1`. Use `http://10.0.2.2:8000` on Android Emulator, `http://127.0.0.1:8000` on iOS Simulator, and `http://<development-machine-LAN-IP>:8000` on a physical device. Keep both devices on the same trusted network and permit port 8000 only on that network.

Password reset uses console email locally and includes a six-digit web code plus a one-time link. Set a real email backend, SMTP credentials, sender, and HTTPS `PASSWORD_RESET_URL` outside development; verified mobile links are a production release requirement.

For the local reset-link fallback, run `cd mobile && flutter run -d chrome --web-port 3000 --dart-define=API_BASE_URL=http://127.0.0.1:8000/api/v1`, then open the reset URL printed by Django's console email backend.

Quality commands are in the root `Makefile`. Never claim a command passed unless its output was observed.

The initialized toolchain resolved to Flutter 3.38.8, Dart 3.10.7, Django 5.2.18, and Python 3.14.5 locally. Containers deliberately use Python 3.12 for the supported reproducible backend runtime.
