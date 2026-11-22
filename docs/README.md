# DANIVIX documentation.

These documents are mandatory engineering policy. Read the relevant standards before proposing or implementing a change.

- `standards/`: enforceable design, engineering, security, delivery, media, AI, moderation, and documentation rules.
- `product/`: product scope, roles, screens, and staged roadmap.
- `architecture/`: current system, data, and API boundaries.

## Local setup

Copy `.env.example` to `.env`, set a strong secret, and configure Gmail SMTP with a Google App Password as described in `development/gmail-smtp.md`, then run `docker compose up --build`. API: `http://localhost:8000/api/v1/`; client health: `http://localhost:8000/api/v1/health/`; infrastructure health: `http://localhost:8000/health/`; OpenAPI UI: `http://localhost:8000/api/docs/`; schema: `http://localhost:8000/api/schema/`.

Run Flutter with `cd mobile && flutter pub get && flutter run --dart-define=API_BASE_URL=<url>/api/v1 --dart-define=WEB_BASE_URL=<web-url>`. Use `http://10.0.2.2:8000` on Android Emulator, `http://127.0.0.1:8000` on iOS Simulator, and `http://<development-machine-LAN-IP>:8000` on a physical device. `WEB_BASE_URL` is the absolute web origin used by native story sharing. Keep devices on the same trusted network and permit port 8000 only on that network. Voice/video calling additionally requires the Django `WEBRTC_ICE_SERVERS` setting and a production TURN service for reliable connectivity across restrictive networks.

Email verification and password reset use Django's SMTP backend with Gmail STARTTLS on port 587. Password reset includes a six-digit web code plus a one-time link. Set the documented `EMAIL_*` variables, `DEFAULT_FROM_EMAIL`, and `FRONTEND_URL`; use HTTPS outside local development. A separate `PASSWORD_RESET_URL` is optional when a verified mobile deep link is required.

For a local web reset-link fallback, run the frontend on port 3000 and set `FRONTEND_URL=http://localhost:3000`. Gmail delivery requires 2-Step Verification and an App Password; never use the normal Google Account password or log SMTP credentials.

Quality commands are in the root `Makefile`. Never claim a command passed unless its output was observed.

The initialized toolchain resolved to Flutter 3.38.8, Dart 3.10.7, Django 5.2.18, and Python 3.14.5 locally. Containers deliberately use Python 3.12 for the supported reproducible backend runtime.
