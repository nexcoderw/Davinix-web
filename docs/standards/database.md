# Database standard

PostgreSQL is authoritative. Every schema change is a reviewed Django migration; never edit production schema manually. Public domain objects use UUIDs. Declare foreign-key deletion behavior, database constraints, uniqueness, and indexes matching measured query patterns. Avoid nullable ambiguity and unbounded text.

Use `atomic()` and row locking where required for balances, payments, inventory-like credits, and idempotency. Separate expand/backfill/contract phases for risky deploys; make backfills restartable. Test forward and rollback procedures in staging. Maintain encrypted backups, restricted access, documented retention, restoration drills, RPO/RTO targets, and post-restore integrity checks.
