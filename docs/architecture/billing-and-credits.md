# Billing and credits

Phase 7 provides a sandbox-first billing foundation owned by Django. Django is authoritative for products, transaction state, subscriptions, entitlements, and credit balances. Flutter never receives provider secrets or grants access from a client-side success state.

## Payment lifecycle

The client submits a backend product UUID, provider, purpose, and idempotency key. Django resolves the configured price and creates a pending transaction. Only a signature-verified, replay-protected provider event can grant an entitlement or credits. Money uses `Decimal`; credits use integers.

Only the sandbox adapter is implemented. Its simulator is unavailable when `DEBUG` is false or sandbox payments are disabled. A production adapter, merchant approval, refunds/chargebacks, recurring reconciliation, receipts, taxes, and app-store verification remain release blockers.

## Credit ledger and Studio

The wallet caches available and reserved units. Purchases, reservations, consumption, releases, refunds, and adjustments create immutable ledger entries. Wallet mutations use transactions and row locks. Studio costs come from `AI_GENERATION_CREDIT_COSTS`; job creation and reservation are atomic, success consumes, and failure or cancellation releases.

Premium playback checks a current server-side entitlement before creating a session. Subscription expiry reconciliation must be scheduled before production.

Configuration: `PAYMENT_SANDBOX_ENABLED`, `PAYMENT_SANDBOX_WEBHOOK_SECRET`, `AI_GENERATION_CREDIT_COSTS`, and `CREATOR_MINIMUM_PAYOUT`. Secrets belong in managed environment storage.
