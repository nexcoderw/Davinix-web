# Media pipeline

Authenticated creators upload MP4 or QuickTime sources for their own movie records through `/api/v1/media/uploads/`. The API enforces configured size and MIME limits, assigns an opaque key, stores the private source, and queues Celery processing.

The worker downloads by generated key, probes with FFprobe, rejects missing video streams and duration over four hours, and runs FFmpeg without a shell or user-controlled output path. The initial beta profile is one H.264/AAC rendition up to 720p with six-second MPEG-TS segments. A media asset becomes ready only after the manifest references generated segments and the uploaded manifest can be checked in storage.

Failures remain visible in asset metadata. Worker CPU/memory limits and malware scanning still require deployment-level configuration. Multi-rendition adaptive streaming, subtitles, DRM, thumbnails, and automated source lifecycle cleanup are not implemented.

For local playback verification, first run `seed_danivix_demo`, then run `python manage.py seed_development_media`. The second command creates an original 18-second color test pattern with a synthetic tone through FFmpeg, uploads HLS output to the configured private development bucket, and marks only the selected fictional demo title playable. It is idempotent, refuses non-demo titles, and is disabled outside development unless explicitly confirmed. It contains no commercial or third-party film material.

Local Compose uses Chainguard's minimal MinIO distribution pinned by an immutable amd64 manifest digest. This replaces the retired `minio/minio` Docker Hub delivery while retaining MinIO's S3-compatible server and AGPLv3 software. Compose keeps the historical `danivix-starter` project name so existing PostgreSQL and media volumes are reused. The MinIO API and console bind only for local development; production storage must use approved private networking, HTTPS, managed credentials, and the production deployment configuration.

When `MEDIA_DELIVERY_BASE_URL` is unset, Django serves an authenticated rewritten playlist and streams private MPEG-TS segments through session-owned API routes. This development path avoids forwarding a bearer token through a signed MinIO redirect. Production delivery should use the dedicated signed delivery origin rather than Django for high-volume media traffic.
