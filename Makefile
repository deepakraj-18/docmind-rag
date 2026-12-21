.PHONY: install dev-backend dev-frontend test build docker

install:
	cd backend && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements-dev.txt
	cd frontend && npm install

dev-backend:
	cd backend && . .venv/bin/activate && uvicorn app.main:app --reload --port 8000

dev-frontend:
	cd frontend && npm run dev

test:
	cd backend && . .venv/bin/activate && python -m pytest tests/ -q

build:
	cd frontend && npm run build

docker:
	docker compose up --build
