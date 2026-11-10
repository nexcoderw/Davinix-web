# Folder structure standard

The repository has three application workspaces:

- `backend/`: Django REST API, domain logic, workers, and backend tests.
- `frontend/`: standalone web application and web-specific tests.
- `mobile/`: Flutter mobile application and mobile-specific tests.

Cross-platform documentation remains in `docs/`. Repository-wide files such
as `README.md`, `AGENTS.md`, `.github/`, `docker-compose.yml`, and `Makefile`
remain at the root because moving them would break tooling or discovery.

Flutter is feature-first under `lib/features/<feature>/{data,domain,presentation}`; data contains datasources/models/repositories, domain contains entities/contracts/use cases, and presentation contains screens/widgets/Riverpod providers. Shared router/theme belong in `app`; transport, storage, errors, configuration, and reusable widgets belong in `core`. Use Riverpod, GoRouter, Dio, and typed JSON models. A new state library requires an ADR.

Django is a modular monolith under `apps/`. Each domain app may contain models, serializers, selectors (reads), services (writes), permissions, views, urls, tasks, migrations, and tests. Shared primitives live in `common`, never as a dumping ground. Views orchestrate HTTP only; transactions and business rules live in services. Use the custom user from the first migration. Avoid circular imports, cross-app model internals, duplicate logic, speculative abstraction, and oversized modules.
