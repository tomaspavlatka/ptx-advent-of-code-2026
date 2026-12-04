# Advent of Code, 2026

Solutions for [advent of code 2026](https://adventofcode.com/2026), using TypeScript.

## Setup

Requires Node.js 26 (see `.nvmrc`).

```sh
nvm use
npm install
```

## Layout

- `src/dayN.ts`: solution for day N. Exports `part1(sample)` and `part2(sample)`.
- `tests/dayN.spec.ts`: tests for day N, for the sample and the real input.
- `resources/dayN`: puzzle input.
- `resources/dayN.sampleP`: sample input for part P.
- `src/shared/`: helpers (input reader, grid, maze, queue, set, combinations).
- `src/templates/`: templates for a new day.
- `src/dayN-claude.ts`, `tests/dayN-claude.spec.ts`: Claude's solution for day N, written after mine to compare approaches and learn from them, not to solve the puzzle for me. Created with the `/aoc-claude N` skill (`.claude/skills/aoc-claude/`). Its samples are in `resources/dayN.claude.*`.

## Commands

```sh
npm run generate -- --day=2       # create src, test and resource files for day 2
npm test                          # run all tests
npm run test:watch                # run tests on each save
npx jest tests/day1.spec.ts       # run one day
npx jest -t "part 2"              # run tests whose name matches
npx tsc --noEmit                  # type-check
```

Tests run through `@swc/jest`, which does not type-check. Run `npx tsc --noEmit` for type errors.

## Claude Code skills

Both skills are in `.claude/skills/`. They fetch the puzzle with the `AOC_SESSION` environment variable (the `session` cookie from adventofcode.com). Without a day number, they use today.

```sh
/aoc-hints 5      # interviewer mode: minimal hints for day 5, only when I ask
/aoc-claude 5     # Claude solves day 5 in src/day5-claude.ts, then compares it with my solution
```
