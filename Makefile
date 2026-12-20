PORT ?= 3000

.PHONY: install start build serve lint typecheck test check

install:
	npm install

# Development server. Pass PORT=3100 if 3000 is taken.
start:
	npm run dev -- --port $(PORT)

build:
	npm run build

# Production server for the last build.
serve:
	npm run start -- --port $(PORT)

lint:
	npm run lint

typecheck:
	npm run typecheck

test:
	npm test

check: lint typecheck test
