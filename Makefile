.PHONY: install clean validate pre-commit build test lint typecheck

install:
	pnpm install

clean:
	rm -rf node_modules dist

build:
	pnpm build

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

validate: lint typecheck test

pre-commit: validate
