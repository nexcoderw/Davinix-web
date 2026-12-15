# Cloudflare R2 staging setup

This runbook prepares a staging-only R2 environment. It does not create buckets,
credentials, DNS records, or deployments from the repository. Complete each
manual action in the Cloudflare dashboard or approved infrastructure tooling and
record the account owner and change ticket separately.

## Prerequisites

- A Cloudflare account approved for Danivix staging.
- A staging deployment owner and a separate production owner/account boundary.
- A staging HTTPS API origin and an approved staging public-media hostname, if
  public direct delivery is required.
- Managed secret storage for R2 credentials; never put them in Flutter, web
  JavaScript, Git, logs, or `.env` files committed to the repository.

## Bucket and credential layout

Create separate buckets for staging and production. Do not connect a public
custom domain to a bucket that contains private media. The current Danivix
backend can keep all media private and proxy public covers/profile images through
authenticated Django routes; a public bucket is optional and requires an
explicit product decision.

For each staging bucket, create a least-privilege R2 API token limited to that
bucket. The application needs object read/write/head/delete operations required
by the existing media worker and upload flow. Do not grant account-wide access
when bucket-scoped access is available. Record the token owner, scope, creation
date and rotation date in the infrastructure secret register, not here.

## Environment configuration

Inject these values only into the staging backend and worker:

```text
MEDIA_STORAGE_ACCOUNT_ID=<staging account id>
MEDIA_STORAGE_ENDPOINT_URL=https://<staging account id>.r2.cloudflarestorage.com
MEDIA_STORAGE_PUBLIC_ENDPOINT_URL=https://<staging account id>.r2.cloudflarestorage.com
MEDIA_STORAGE_PUBLIC_DOMAIN=<approved staging public domain or empty>
MEDIA_STORAGE_ACCESS_KEY=<staging bucket-scoped access key>
MEDIA_STORAGE_SECRET_KEY=<staging bucket-scoped secret>
MEDIA_STORAGE_BUCKET=<staging bucket>
MEDIA_STORAGE_REGION=auto
MEDIA_STORAGE_AUTO_CREATE_BUCKET=false
MEDIA_PRESIGNED_UPLOAD_EXPIRES_SECONDS=300
MEDIA_PRESIGNED_DOWNLOAD_EXPIRES_SECONDS=300
```

`MEDIA_STORAGE_AUTO_CREATE_BUCKET` must remain false outside local development.
The backend derives an R2 endpoint when an account ID is supplied, but staging
should set the endpoint explicitly so configuration review is unambiguous.
Credentials stay server-side. Flutter and browser bundles receive neither R2
keys nor account secrets.

## Public and private delivery

R2 presigned GET/PUT/HEAD URLs are generated against the S3 API endpoint and are
short-lived bearer credentials. Do not rewrite them to a custom domain. A
custom domain is appropriate only for a bucket/object path that is intentionally
public and has no private assets. For private HLS, retain the existing
entitlement-checked playback session and tokenized delivery path.

If public media delivery is approved:

1. Create a staging-only public bucket or an isolated public prefix whose
   contents are explicitly unrestricted.
2. Attach the approved staging custom domain in Cloudflare.
3. Configure cache headers and immutable/versioned object keys.
4. Verify that private objects cannot be fetched through the domain.
5. Record purge/invalidation ownership and the cache TTL policy.

Do not use an `r2.dev` URL as a production CDN.

## CORS policy

Configure bucket CORS only if the web client is later approved for direct
presigned uploads. Start with the exact staging web origin and the minimum
methods/headers, for example:

```json
[
  {
    "AllowedOrigins": ["https://staging.example.invalid"],
    "AllowedMethods": ["PUT", "HEAD"],
    "AllowedHeaders": ["Content-Type", "If-Match", "x-amz-checksum-sha256"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 300
  }
]
```

Replace the placeholder origin only with an owner-approved staging hostname.
Keep production origins in a separate policy. CORS does not replace backend
authentication or object authorization. R2 presigned POST uploads are not part
of this design; use the existing backend-mediated upload flow unless a later
review approves direct PUT uploads.

## Staging smoke test

Run these checks with synthetic, non-sensitive media and record the bucket,
artifact digest, timestamp and result:

1. Upload a permitted profile/story image through the authenticated API.
2. Confirm the object key is server-generated and no credentials appear in the
   response or logs.
3. Confirm `HEAD`/object verification and content type/size metadata.
4. Retrieve a public cover/profile image through its intended route.
5. Create an authorized private playback session and confirm its temporary
   delivery URL works before expiry.
6. Confirm a different account receives 403/404 for private playback.
7. Confirm an expired URL/session is rejected.
8. Replace an image and confirm the previous database reference is not reported
   successful until the new upload succeeds.
9. Repeat deletion; missing objects must be handled idempotently.
10. If direct web upload is enabled, verify CORS from the exact staging origin.

## Verification evidence

Verification attempt: **2026-12-15, local repository environment**.

- `MEDIA_STORAGE_*` names are present only in the local `.env`; values were not
  printed or copied into this report.
- No R2 endpoint, R2 account ID, `MEDIA_STORAGE_REGION=auto`, or staging R2
  credentials were present in the process environment.
- The configured local endpoint is not an `r2.cloudflarestorage.com` endpoint.
- No Cloudflare API call, bucket listing, upload, retrieval, expiry, replacement,
  or deletion test was attempted. This avoids accidentally touching local or
  production storage with an unverified credential set.
- Mocked storage coverage remains separate from real-provider evidence: the
  backend storage suite passed, but that does not verify R2 connectivity.

Real R2 connectivity is therefore **BLOCKED pending staging credentials and a
dedicated test bucket**. Once supplied through the staging secret manager, run
the smoke-test sequence above using only test-owned keys and record the bucket
name in the release evidence without recording credentials.

## Rotation, cleanup and rollback

Rotate the staging API token by creating a replacement, updating backend and
worker secrets, exercising the smoke test, then revoking the old token. Never
print secret values while diagnosing. To roll back, restore the last known-good
secret set and application artifact; do not delete buckets or bulk-delete
objects. Orphan cleanup requires a reviewed inventory, legal-hold check and an
explicit non-production execution window.

## Troubleshooting

- `SignatureDoesNotMatch`: confirm `MEDIA_STORAGE_REGION=auto`, endpoint/account
  ID, clock synchronization and that the URL uses the R2 S3 endpoint.
- `AccessDenied`: inspect bucket-scoped token permissions, bucket name and
  object key; do not make the bucket public as a workaround.
- Missing image: verify the database key, object `HEAD`, content type and the
  backend route’s fallback behavior.
- Stale public image: use a new immutable/versioned key or approved cache purge;
  do not shorten security controls for private media.
