# Payment sandbox

The local sandbox tests checkout and verified events without real money. It must never be enabled in production.

1. Enable Django debug and `PAYMENT_SANDBOX_ENABLED`; set a non-production webhook secret.
2. Configure plans and credit packages in Django admin. Flutter never defines prices.
3. Create checkout through `/api/v1/billing/checkout/`.
4. As the transaction owner, POST `transaction_id` and `outcome` (`success`, `failed`, `pending`, or `refund`) to `/api/v1/payments/sandbox/complete/`.
5. Inspect transactions, ledger, subscription, and entitlements. Duplicate provider events must not grant value twice.

The simulator signs an in-process event and uses the same reconciliation service as the webhook. Production additionally requires provider-specific verification, reconciliation, alerts, and chargeback handling.

Digital products may require Apple or Google billing. Distribution channels, merchant eligibility, Rwanda payment support, tax, and store exceptions must be checked against current official terms before live checkout.
