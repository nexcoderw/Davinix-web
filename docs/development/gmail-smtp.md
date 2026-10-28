# Gmail SMTP for transactional email

DANIVIX sends registration verification and password-reset messages through Django's native SMTP backend. Gmail uses authenticated STARTTLS on `smtp.gmail.com:587`; TLS certificate verification remains enabled.

## Google account setup

Enable 2-Step Verification on the sending Google Account, then create a dedicated App Password for DANIVIX. Google documents the current process in [Sign in with app passwords](https://support.google.com/mail/answer/185833). App Passwords are 16-character credentials and may be unavailable for organization-managed accounts, Advanced Protection, or security-key-only 2-Step Verification. Changing the Google Account password revokes existing App Passwords.

Never use the normal Google Account password. Never commit, paste into issue trackers, or print the App Password.

## Local environment

Copy `.env.example` to the ignored root `.env` and set:

```dotenv
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-gmail-address@gmail.com
EMAIL_HOST_PASSWORD=your-google-app-password
DEFAULT_FROM_EMAIL=your-gmail-address@gmail.com
```

`EMAIL_HOST_USER` and the email address in `DEFAULT_FROM_EMAIL` must match. This prevents Gmail from silently rewriting or rejecting an unapproved sender.

Google documents `smtp.gmail.com`, authenticated TLS/STARTTLS, and port 587 in its [Gmail client configuration](https://support.google.com/mail/answer/7104828). Do not add `EMAIL_USE_SSL`; STARTTLS is selected by `EMAIL_USE_TLS=True`.

The root Compose file already loads `.env` into both `api` and `worker` through `env_file`. It does not contain or interpolate the App Password into source-controlled configuration.

## Restart and verify

After changing `.env`, recreate the API and worker so they receive the new environment:

```bash
docker compose up -d --build --force-recreate api worker
docker compose exec api python manage.py check
```

Send one test message to the configured Gmail account without placing an address or password in shell history:

```bash
docker compose exec api python manage.py shell -c "from django.conf import settings; from django.core.mail import send_mail; print('accepted=', send_mail('DANIVIX SMTP test', 'Gmail SMTP is configured.', settings.DEFAULT_FROM_EMAIL, [settings.EMAIL_HOST_USER], fail_silently=False))"
```

An `accepted= 1` response means Gmail accepted the SMTP submission. Confirm arrival, including the Spam folder, before considering delivery verified.

## Troubleshooting

- `SMTPAuthenticationError`: confirm 2-Step Verification is active, use the App Password rather than the account password, ensure `EMAIL_HOST_USER` is the account that created it, and generate a new App Password if the Google Account password changed.
- Connection timeout or refusal: confirm outbound TCP port 587 is allowed by Docker, the host, VPN, firewall, and hosting provider.
- TLS negotiation failure: keep `EMAIL_USE_TLS=True`, port 587, and certificate verification enabled. Do not work around the failure by disabling TLS validation.
- Accepted but not delivered: check Spam and the Gmail Sent folder, recipient spelling, Google sending limits, and account security alerts.
- Missing App Password option: consult Google's App Password eligibility guidance; organization policy or Advanced Protection may prevent its use.

Application logs include only a safe exception class for SMTP failures. They never include the username, recipient, message token, password, or raw provider response.
