# Administrative MFA

Administrative MFA remains a beta blocker. Do not implement a bespoke TOTP secret store. Select a maintained Django authentication package after reviewing JWT compatibility, encrypted secret storage, recovery codes, enrollment confirmation, rate limiting, audit events, administrator recovery, and session invalidation.

Existing administrators must not be locked out until enrollment and recovery have passed staging tests. Until then, the admin console must remain restricted to a trusted internal network and must not be approved for public production use.
