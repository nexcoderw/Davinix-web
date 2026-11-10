# Object storage

Local development uses MinIO with a private bucket. Credentials and endpoints come from `MEDIA_STORAGE_*` environment variables and are never sent to Flutter. Source objects use `sources/<movie UUID>/<opaque UUID>`; HLS output uses `hls/<source asset UUID>/`.

The API/worker use the internal endpoint while signed delivery uses the public endpoint. HLS manifests are returned only after Django authorizes a playback session. Segment requests are user/session scoped and redirect to two-minute signed object URLs.

Production requires a private managed bucket, encryption, least-privilege IAM, lifecycle and retention policies, access logging, malware controls, and a CDN that protects both manifests and segments. MinIO development credentials are not production credentials.
