# Rollback and recovery

For an application regression, stop promotion, disable affected feature flags, and redeploy the last verified immutable image. Never reverse a data migration casually. Use reviewed forward fixes or the migration-specific recovery plan.

For financial inconsistency, disable checkout and billable generation, preserve provider events and ledger rows, reconcile by idempotency reference, and use audited compensating entries rather than editing balances. For media or AI failure, stop new jobs and retain originals and job records.

Database recovery requires an encrypted backup, point-in-time recovery where configured, integrity checks, ledger reconciliation, and application smoke tests before reopening writes. Record incident timing, scope, RPO/RTO achieved, decisions, and follow-up actions. A production restore drill remains a launch blocker.
