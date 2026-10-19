# Web testing standard

Every change must pass formatting, linting, strict type checking, unit tests,
and a production build. Critical user journeys require integration coverage
against mocked API contracts, and release candidates require browser-level
tests against a controlled backend environment.

Test loading, empty, success, validation, authorization, offline, throttled,
and recoverable-error states. Tests must not hide missing endpoints with demo
data. Include keyboard navigation, accessible names, focus behavior, reduced
motion, 200% zoom, and representative compact and desktop widths.

Visual regression baselines must use deterministic fixtures and the approved
storyboard. A screenshot match does not replace semantic or behavioral tests.
