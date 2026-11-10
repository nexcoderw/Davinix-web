# Administrative audit policy

Audit events record actor, action, target, outcome, reason, non-sensitive metadata, request identifier, and UTC timestamp. Role changes, restrictions, verification, publication decisions, moderation, financial adjustments, payout review, and settings changes must be covered. Audit rows are read-only in Django Admin and ordinary administrative APIs.

Never record credentials, tokens, private prompts, provider secrets, raw card data, or unnecessary reporter details. Production must define encrypted retention, restricted export, integrity monitoring, incident access, and legal-hold handling.
