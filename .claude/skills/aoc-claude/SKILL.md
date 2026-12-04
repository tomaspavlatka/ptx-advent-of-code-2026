---
name: aoc-claude
description: Solve an Advent of Code 2026 day independently and write the solution to src/day{N}-claude.ts with a test, so the user can study a second approach. Use only when the user invokes /aoc-claude.
argument-hint: "[day]"
disable-model-invocation: true
---

# aoc-claude

Solve the puzzle for one day on your own and show how you approach it. The user reads the result to learn, not to get the answer. Clear, idiomatic code and a named technique are worth more than a short or clever solution.

## Rules

- Do not read `src/day{N}.ts` or `tests/day{N}.spec.ts` until your solution passes its tests (step 7).
- Never submit an answer to adventofcode.com. Never commit.
- Never print `AOC_SESSION`, and never write it to a file.
- Do not overwrite the user's files. You may overwrite only `src/day{N}-claude.ts`, `tests/day{N}-claude.spec.ts` and `resources/day{N}.claude.*`.
- No new dependencies.

## Steps

### 1. Day and session

- `N` is the argument. If there is no argument, use today's day of the month (December 2026 only). If that does not work, ask.
- Run `test -n "$AOC_SESSION"`. If the variable is empty or not set, stop and tell the user that `AOC_SESSION` is missing.

### 2. Fetch the puzzle

Fetch the page once into the scratchpad directory:

```sh
curl -sS -f -A "aoc-claude-skill" -H "Cookie: session=$AOC_SESSION" \
  -o "<scratchpad>/day{N}.html" "https://adventofcode.com/2026/day/{N}"
```

- If `curl` fails, or the page has no `<article class="day-desc">`, stop. Report the HTTP status. A 400 or a login page means the session expired. A 404 means the day is not unlocked.
- Read the text of each `<article class="day-desc">`. The first is part 1. The second, if present, is part 2. Part 2 is shown only after the user solved part 1.
- Collect each `Your puzzle answer was <code>X</code>` value. These are the real answers for the test.

### 3. Input

- If `resources/day{N}` exists and is not empty, use it.
- Otherwise fetch `https://adventofcode.com/2026/day/{N}/input` with the same `curl` flags and write it to `resources/day{N}`.

### 4. Samples

Take each sample input and its expected result from the puzzle text. Write each one to `resources/day{N}.claude.sample{P}.{K}` (`P` = part, `K` = 1, 2, …). The user's own sample files are not used, so your work stays independent of theirs.

### 5. Solve

Write `src/day{N}-claude.ts`:

- Export `part1` and `part2` with the signature from `src/templates/day.ts.tpl`: `(lines: string[]) => number`. Use `bigint` or `string` only if the puzzle needs it.
- Use the helpers in `src/shared/` where they fit. Read them before you decide.
- Strict TypeScript, 4-space indentation, as in the templates.
- If part 2 is not unlocked, `part2` returns `0`. Tell the user to run the skill again after they solve part 1.
- Start the file with a block comment. Keep it short:
  - The approach for each part, and the technique by name (BFS, interval merge, memoized DP, …) so the user can search for it.
  - The observation that makes the solution work.
  - Time and space complexity.
  - One alternative you considered, and why you rejected it.
- Other comments only where a line is hard to read (a regex, index math).

### 6. Test and verify

Write `tests/day{N}-claude.spec.ts` in the format of `src/templates/day.spec.ts.tpl`, without `.only`:

- One `it.each` row per sample file from step 4.
- One test per part against the real input, if step 2 found that part's answer. If not, leave the test out and give the computed answer in your reply.

Run both commands. Fix the code until both pass:

```sh
npx jest tests/day{N}-claude.spec.ts
npx tsc --noEmit
```

### 7. Compare

Now read `src/day{N}.ts`. In your reply, compare the two approaches in a few sentences: the data structures, the technique, the complexity, and what each one does better. Do not change the user's file. Do not write the comparison to the `.ts` file, because it gets out of date when the user changes their solution.

## Reply

- The files you wrote.
- The `src/shared/` helpers you used. If you used none, say why none fit.
- The test and type-check results, as they are.
- The comparison from step 7.
