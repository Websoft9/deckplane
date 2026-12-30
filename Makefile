SHELL := /bin/bash
.DEFAULT_GOAL := help

PNPM ?= pnpm
OPENCODE_BIN ?= opencode
CMS_SRC ?= ../www.websoft9.com/cms
NAME ?=
FORCE ?= 0
PORT ?= 3000
ifneq ($(port),)
PORT := $(port)
endif

CLOUDFLARE_ENV := set -a && . $(CURDIR)/.secrets/.env.cloudflare && set +a
CLOUDFLARE_REQUIRED := @test -f .secrets/.env.cloudflare || (echo "Missing .secrets/.env.cloudflare; run: make connector NAME=cloudflare"; exit 1)

.PHONY: help install dev storybook prepare test e2e verify build deploy serve consumer bundle \
	changeset release cms check-cms connectors connector clean clear-opencode

##@ Help
help: ## Show available commands
	@printf "\033[1mWebsoft9 Design System\033[0m · \033[36mmake\033[0m <command> [VAR=value]\n"
	@awk 'BEGIN {FS = ":.*?## "} \
		/^##@/ { printf "\n\033[1;35m▸ %s\033[0m\n", substr($$0, 5); next } \
		/^[a-zA-Z0-9_-]+:.*?## / { printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@printf "\n  Examples: \033[2mmake dev port=9003\033[0m · \033[2mmake connector NAME=cloudflare\033[0m\n"

##@ Development
install: ## Install workspace dependencies
	$(PNPM) install

dev: ## Start local documentation site (default http://localhost:3000; override with port=9003)
	PORT=$(PORT) $(PNPM) dev

storybook: ## Start Storybook component explorer (http://localhost:6006)
	$(PNPM) storybook

prepare: ## Generate tokens, package builds and registry entries
	$(PNPM) prepare:site

##@ Quality
test: ## Generate assets, type-check, validate registry and run unit tests
	$(PNPM) test

e2e: ## Run browser, accessibility and visual regression tests
	$(PNPM) e2e

verify: ## Run the same checks as the CI verify workflow
	$(PNPM) verify

##@ Build & Release
build: ## Build static documentation site and Storybook
	$(PNPM) build

deploy: ## Build and deploy static assets to Cloudflare Worker (deckplane)
	$(CLOUDFLARE_REQUIRED)
	$(PNPM) build
	$(CLOUDFLARE_ENV) && $(PNPM) run deploy

serve: ## Preview the exported documentation site (http://localhost:4173)
	$(PNPM) exec serve apps/docs/out -l 4173

consumer: ## Pack packages and verify them in an isolated consumer project
	$(PNPM) consumer

bundle: ## Package the static site and local installation kit in dist/
	$(PNPM) bundle

changeset: ## Create a changeset for public package changes
	$(PNPM) changeset

release: ## Test and publish packages through Changesets (uses .secrets/.env.npm when present)
	@set -e; \
	if [ -f .secrets/.env.npm ]; then \
		set -a; . ./.secrets/.env.npm; set +a; \
		if [ -z "$${NPM_TOKEN:-}" ]; then \
			echo "NPM_TOKEN is empty in .secrets/.env.npm; fill it before releasing."; \
			exit 1; \
		fi; \
		registry="$${NPM_REGISTRY:-https://registry.npmjs.org/}"; \
		authpath="$${registry#*://}"; \
		case "$$authpath" in */) ;; *) authpath="$$authpath/" ;; esac; \
		config="$$(mktemp)"; \
		trap 'rm -f "$$config"' EXIT; \
		printf 'registry=%s\n//%s:_authToken=%s\n' "$$registry" "$$authpath" "$$NPM_TOKEN" > "$$config"; \
		echo "Using npm connector: $$registry ($${NPM_SCOPE:-@websoft9})"; \
		NPM_CONFIG_REGISTRY="$$registry" NPM_CONFIG_USERCONFIG="$$config" $(PNPM) release; \
	else \
		echo "No .secrets/.env.npm found; using the current npm login or environment (run: make connector NAME=npm)"; \
		$(PNPM) release; \
	fi

##@ Website Integration
cms: ## Generate website integration files from the website CMS source
	$(PNPM) cms $(CMS_SRC)

check-cms: ## Check generated website TSX syntax and responsive styles
	$(PNPM) check:cms

##@ Connectors
connectors: ## List external app connectors and their local status
	@for f in config/connectors/*.env; do \
		[ -e "$$f" ] || continue; \
		name=$$(basename "$$f" .env); \
		if [ -f ".secrets/.env.$$name" ]; then state="created (.secrets/.env.$$name)"; else state="not created"; fi; \
		printf "  %-12s %s\n" "$$name" "$$state"; \
	done

connector: ## Create connector env file(s): make connector NAME=cloudflare|npm|github|all
	@set -e; \
	list_connectors() { \
		for f in config/connectors/*.env; do \
			[ -e "$$f" ] || continue; \
			basename "$$f" .env; \
		done; \
	}; \
	create_one() { \
		name="$$1"; \
		template="config/connectors/$$name.env"; \
		target=".secrets/.env.$$name"; \
		if [ ! -f "$$template" ]; then \
			echo "Unknown connector: $$name"; \
			echo "Available connectors:"; \
			list_connectors | sed 's/^/  /'; \
			exit 1; \
		fi; \
		mkdir -p .secrets; \
		if [ -f "$$target" ] && [ "$(FORCE)" != "1" ]; then \
			echo "Already exists: $$target (use FORCE=1 to overwrite)"; \
			return 0; \
		fi; \
		cp "$$template" "$$target"; \
		echo "Created $$target"; \
	}; \
	if [ -z "$(NAME)" ]; then \
		echo "Usage: make connector NAME=<connector|all>"; \
		echo "Available connectors:"; \
		list_connectors | sed 's/^/  /'; \
		exit 1; \
	fi; \
	if [ "$(NAME)" = "all" ]; then \
		for f in config/connectors/*.env; do \
			[ -e "$$f" ] || continue; \
			create_one "$$(basename "$$f" .env)"; \
		done; \
	else \
		create_one "$(NAME)"; \
	fi; \
	echo "Fill in the environment variables. These files are ignored by .gitignore; do not commit them."

##@ Cleanup
clear-opencode: ## List OpenCode sessions and delete all after confirmation
	@OPENCODE_BIN="$(OPENCODE_BIN)" node scripts/clear-opencode.mjs

clean: ## Remove local build outputs, test artifacts and generated package builds
	rm -rf apps/docs/out apps/docs/.next apps/docs/public dist test-results playwright-report \
		packages/ui/dist packages/components/dist packages/blocks/dist
