.PHONY: up down migrate superuser backend-test backend-lint mobile-analyze mobile-test
up:
	docker compose up --build
down:
	docker compose down
migrate:
	docker compose run --rm api python manage.py migrate
superuser:
	docker compose run --rm api python manage.py createsuperuser
backend-test:
	docker compose run --rm api pytest
backend-lint:
	docker compose run --rm api ruff check .
mobile-analyze:
	cd mobile && flutter analyze
mobile-test:
	cd mobile && flutter test
