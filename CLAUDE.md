# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**AI Coding Assistant** is a workspace for learning and practicing AI-assisted coding workflows, part of the HireSkillDev Masterclasses. See [ReadMe.md](ReadMe.md) for the overview.

## Current state

- The project is at an early stage. Apart from `ReadMe.md` and this file, it has no source code, dependencies, build system or tests yet.
- `.github/modernize/.runtime/agent-hooks/` holds tooling runtime files. Don't edit them by hand.
- The folder is not a git repository yet.

## Working conventions

- When you add a language, framework or tool, update both this file and `ReadMe.md` with the setup steps and the commands to build, run, test and lint.
- Keep examples small, readable and well commented. This is a teaching workspace, so clarity matters more than cleverness.
- Prefer simple, standard tooling over custom scripts.
- Don't commit secrets. Put configuration in `.env` files and keep them out of version control.

## Commands

None yet. Add them here once the project has code, for example:

```
# install:  <command>
# run:      <command>
# test:     <command>
# lint:     <command>
```

## Notes

- The project folder name ends with a trailing space (`AI Coding Assistant `), so always quote paths in shell commands.
