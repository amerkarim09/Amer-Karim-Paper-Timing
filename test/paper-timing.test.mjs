import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const P = require("../lib.js");

test("seconds per mark", () => {
  assert.equal(P.secondsPerMark(120, [10, 10, 10]), 240);
  assert.equal(P.secondsPerMark(60, [5, 15]), 180);
  assert.ok(Math.abs(P.secondsPerMark(90, [7, 7, 6]) - 270) < 1e-9);
});

test("the plan gives each question its share and adds up exactly", () => {
  const plan = P.plan(120, [4, 4, 8, 4]);
  assert.equal(plan.totalMarks, 20);
  assert.equal(plan.durationSeconds, 7200);
  assert.equal(plan.totalScheduled, 7200);
  assert.equal(plan.rows.length, 4);
  assert.equal(plan.rows[2].seconds, 2880);
  assert.equal(plan.rows[0].seconds, 1440);
  assert.equal(plan.rows[0].startSeconds, 0);
  assert.equal(plan.rows[1].startSeconds, 1440);
  assert.equal(plan.rows[3].endSeconds, 7200);
});

test("the leftover seconds are shared out, never lost", () => {
  const plan = P.plan(100, [1, 1, 1]);
  assert.equal(plan.totalScheduled, 6000);
  assert.deepEqual(plan.rows.map((r) => r.seconds), [2000, 2000, 2000]);
  const odd = P.plan(10, [1, 1, 1]);
  assert.equal(odd.totalScheduled, 600);
  const seconds = odd.rows.map((r) => r.seconds);
  assert.deepEqual(seconds, [200, 200, 200]);
  const uneven = P.plan(7, [3, 1, 1]);
  assert.equal(uneven.totalScheduled, 420);
  assert.ok(uneven.rows.every((r) => r.seconds > 0), "no question is given zero seconds");
});

test("the labels are carried through, and default to the question number", () => {
  const plan = P.plan(60, [5, 5], ["سؤال 1", "سؤال 2"]);
  assert.equal(plan.rows[0].question, "سؤال 1");
  const plain = P.plan(60, [5, 5]);
  assert.equal(plain.rows[1].question, "2");
});

test("checking a question against the clock", () => {
  const plan = P.plan(60, [10, 10]);
  assert.equal(plan.rows[0].seconds, 1800, "thirty minutes each for ten marks of a sixty minute paper");
  const behind = P.checkPoint(plan.rows[0], 2000);
  assert.equal(behind.difference, 200);
  assert.equal(behind.verdict, "متأخر");
  const ahead = P.checkPoint(plan.rows[0], 1600);
  assert.equal(ahead.verdict, "متقدم");
  assert.equal(P.checkPoint(plan.rows[0], 1800).verdict, "مظبوط");
});

test("a clock reading", () => {
  assert.equal(P.asClock(0), "0:00");
  assert.equal(P.asClock(90), "1:30");
  assert.equal(P.asClock(600), "10:00");
  assert.equal(P.asClock(-30), "-0:30");
});

test("what is refused", () => {
  assert.throws(() => P.plan(0, [10]), /زمن الورقة/);
  assert.throws(() => P.plan(60, []), /درجات الأسئلة/);
  assert.throws(() => P.plan(60, [10, 0]), /السؤال 2/);
  assert.throws(() => P.plan(60, "10,10"), /درجات الأسئلة/);
  assert.throws(() => P.secondsPerMark(60, [5, -1]), /السؤال 2/);
  assert.throws(() => P.checkPoint({ question: "1", seconds: 60 }, -5), /صفر أو أكثر/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.PaperTiming, "object");
  assert.equal(context.PaperTiming.plan(120, [10, 10]).totalScheduled, 7200);
});