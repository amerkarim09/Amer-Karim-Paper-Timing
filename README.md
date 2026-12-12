# Amer Karim - Paper Timing

How to spend an exam paper's minutes as a working page: give it the paper's length and the marks of each
question and it gives every question its share of the time, a clock for when to start and finish it, and a
check of where you stand when you have just finished one.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **The plan**: seconds per mark, then each question's own time, proportional to its marks. The rounding is
  shared out with the largest remainder, so the questions add up to exactly the paper's length, never a
  second over and never a second short.
- **A clock per question**: when to start it and when to move on, written as `m:ss`.
- **The check**: enter what a question actually took and it says how far ahead or behind you are and by how
  much, rather than leaving you to subtract in your head.
- **Labels**: write the question names in front of the marks (`سؤال 3, 8`) and they carry through to the
  plan; leave them out and the questions are numbered.
- Refusals: a paper with no time, no marks, a zero or negative mark, marks that are not a list, and a check
  against a question that is not in the plan all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the plan, the check and the clock, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/paper-timing.test.mjs` - the suite.

## License

MIT, Amer Karim.