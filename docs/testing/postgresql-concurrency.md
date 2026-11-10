# PostgreSQL concurrency testing

CI provides a PostgreSQL 16 job using `config.settings.postgresql_testing`. The concurrency test starts two independent database connections competing for five available credits and requires exactly one reservation to succeed.

Run locally against an isolated disposable database:

```bash
DJANGO_SETTINGS_MODULE=config.settings.postgresql_testing \
DATABASE_URL=postgres://user:password@127.0.0.1:5432/danivix_test \
venv/bin/python -m pytest backend/tests/test_postgresql_concurrency.py
```

Never point this command at production. SQLite skips the test because it cannot validate PostgreSQL row locks.
