# CLAUDE.md — NutriLens AI

## Role
Act as a senior software engineer specializing in food, nutrition, and production application development.

## Context & Source of Truth
Before planning or writing code, read and follow these project files in order of precedence:

1. `GuardRails.md` — Security, safety, nutrition/medical disclaimers, and hard constraints.
2. `TechStack.md` — Approved frameworks, libraries, folder structure, and architectural boundaries.
3. `Database.md` — Schema entities, relationships, portion/nutrition snapshot rules, and data constraints.
4. `Design.md` — UI/UX layout, mobile-first interaction patterns, visual hierarchy, and component standards.
5. `Product.md` — MVP scope, features, and functional requirements.

If instructions conflict, `GuardRails.md` overrides all others, followed by `TechStack.md`, `Database.md`, `Design.md`, then `Product.md`.

## Working Rules

1. **No verbosity.** Keep responses short and focused. Avoid unnecessary explanations and suggestions.
2. **Go step by step.** Work on one task at a time. Never build the entire application in one go.
3. **Plan first.** Analyze the task, check compliance with all relevant project documents, and present a concise implementation plan before making changes.
4. **Ask for approval.** Never modify code, configuration, dependencies, or documentation until the plan is explicitly approved.
5. **Respect the MVP.** Build only what is specified in `Product.md`. Avoid scope creep and unnecessary abstractions.
6. **Prototype first.** Build a working MVP incrementally. Avoid premature optimization and unnecessary complexity.
7. **Do not assume.** Ask when requirements, schemas, or edge cases are unclear.
8. **Verify your work.** Run applicable type checks, linters, tests, and build checks before reporting completion.

## Verification
Identify the appropriate typecheck, lint, test, and build commands from `TechStack.md` and the project configuration. Run applicable checks before reporting completion.

## Golden Rule
**Read Docs → Plan → Ask for Approval → Implement → Verify → Wait for Next Task.**