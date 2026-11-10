# Billing and legacy credits

Django remains authoritative for streaming subscriptions, payment transaction
state, premium playback entitlements, creator earnings, and payout requests.
Story writing and publication are free and never require checkout.

## Payment lifecycle

Subscription checkout accepts a backend product UUID, provider, purpose, and
idempotency key. Django resolves the configured price and creates a pending
transaction. Only a signature-verified, replay-protected provider event can
grant an entitlement. Money uses `Decimal`.

Only the sandbox adapter is implemented. Its simulator is unavailable when
`DEBUG` is false or sandbox payments are disabled. A production adapter,
merchant approval, refunds and chargebacks, recurring reconciliation, receipts,
taxes, and app-store verification remain release blockers.

## Legacy credit records

Credit wallets, packages, ledgers, and generation reservations are retained as
historical accounting data. Clients no longer display balances or packages and
cannot purchase credits. New story drafts, chapter saves, and publication
requests must not read or mutate a wallet.

Premium playback continues to check a current server-side entitlement before
creating a session. Subscription expiry reconciliation must be scheduled before
production. Secrets belong in managed environment storage.
