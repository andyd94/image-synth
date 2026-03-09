.PHONY: setup backend frontend dev migrate test-backend

setup:
	cd backend && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
	cd frontend && npm install

backend:
	cd backend && . .venv/bin/activate && python manage.py runserver

frontend:
	cd frontend && npm run dev

dev:
	$(MAKE) -j2 backend frontend

migrate:
	cd backend && . .venv/bin/activate && python manage.py migrate

test-backend:
	cd backend && . .venv/bin/activate && python -m pytest
