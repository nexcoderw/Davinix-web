# Coding standard

Format Dart with `dart format` and Python with Ruff-compatible formatting; lint both in CI. Prefer small cohesive functions, immutable Dart models, type annotations on public Python APIs, descriptive names, and dependency injection at I/O boundaries. Handle errors deliberately; never swallow exceptions or expose stack traces to clients.

Code review rejects duplicated business rules, hardcoded secrets/configuration, blocking I/O in request paths, unbounded queries, and unexplained ignores. Public modules and non-obvious decisions require concise documentation. Dependencies must be maintained, pinned to compatible ranges, license-reviewed, and introduced only when they reduce total complexity.
