# Administration security checklist

- Backend capability permissions protect every administrative endpoint.
- Browser requests pass through the CSRF-protected platform BFF.
- Ordinary users and creators are denied administrative access server-side.
- Sensitive actions require validated reasons and audit records.
- Finance totals remain separated by currency.
- Payment success comes from verified provider processing, not dashboard input.
- Reporter identity and private messages are not exposed in report lists.
- No secrets, tokens, card data or payout destination details are rendered.
- Superadministrator and self-restriction safeguards remain in the backend.
- Production payments, payouts, announcements and migrations are prohibited.
