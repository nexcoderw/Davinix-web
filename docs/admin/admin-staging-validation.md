# Administration staging validation

Required checks before staging approval:

1. Run the backend and frontend against isolated staging services.
2. Verify each role with controlled accounts and direct API requests.
3. Capture browser screenshots at 1920, 1440, 1280, 1024, 768, 390 and 320px.
4. Test light/dark themes, session expiry, logout and mobile navigation.
5. Verify payment webhooks and R2/storage health with staging credentials only.
6. Confirm monitoring, backups, restore procedures and audit retention.

The current local audit did not perform external provider or browser screenshot
verification, so those checks remain blocked rather than claimed as passed.
