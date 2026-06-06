.PHONY: dev docker cli clean

dev:
	@echo "Starting backend (uvicorn) and frontend (vite)..."
	. .venv/bin/activate && uvicorn backend.app.main:app --reload --port 8000 &
	cd frontend && npm run dev

docker:
	docker-compose up --build

cli:
	python -m backend.cli

clean:
	docker-compose down
	rm -rf frontend/node_modules frontend/dist
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
