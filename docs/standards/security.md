# Security standard

Administrative APIs deny by default and enforce capabilities server-side. Sensitive actions require reasons, confirmation in the client, and immutable audit events. Ordinary moderators cannot restrict accounts, access finance, change settings, or elevate privileges. Production privileged accounts require additional strong authentication and reduced session lifetime.

Payment notifications require provider-specific signature verification, unique event identifiers, replay protection, reconciliation, redacted audit logs, and transactional grants. Checkout or client success is never payment proof. Sandbox simulation is forbidden in production. Never store card numbers or CVVs or ship payment credentials to Flutter.

Use Django password hashers and validation; never log credentials or tokens. JWT access tokens are short-lived; rotate and revoke refresh tokens. Store tokens only in OS secure storage. Apply least-privilege role and object permissions for viewers, creators, moderators, and administrators. Subscription and credit checks are server-side.

Password-reset requests always return the same response regardless of account existence. Password-reset codes are randomly generated, stored only as hashes, short-lived, attempt-limited, and one-use. Email-verification links are cryptographically signed, email-bound, expiring, and one-use. Reset links use Django's expiring, one-time password-reset tokens; successful password changes invalidate the link. Throttle request and confirmation endpoints, never place codes or tokens in analytics or logs, and configure an approved HTTPS web fallback plus verified mobile app links before production. Transactional providers receive credentials only from managed environment secrets.

Registration always assigns the Viewer role. Public registration and profile serializers never accept staff roles, active status, or permission fields. Only audited administrative workflows may elevate roles.

Secrets come from environment/managed secret storage and rotate without app releases. Restrict CORS/hosts, enforce TLS in production, validate upload type by content, size, ownership, and malware policy, and issue short-lived storage URLs. Rate-limit authentication and expensive operations. Protect against OWASP injection, broken access control, CSRF where cookie auth exists, SSRF, unsafe redirects, and dependency risks. Audit sensitive admin/moderation/payment actions without storing unnecessary personal data.

Require rights declarations and copyright review/reporting. AI likeness and voice cloning require explicit, recorded, revocable consent. Minimize data collection, define retention/deletion, redact logs, and limit staff access.

Community endpoints expose public profile fields only. Follow, comment, review, report, and notification writes require authentication, object ownership where applicable, and scoped throttling. Prevent self-follow and duplicate relationships server-side. Notifications are recipient-scoped and must originate from verified backend events rather than client claims. Creator verification and moderation state are staff-controlled fields.
