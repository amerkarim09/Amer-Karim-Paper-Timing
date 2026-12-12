// Amer Karim Paper Timing - how long to give each question in an exam paper (no DOM)
(function (root) {
  'use strict';

  function whole(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function cleanMarks(marks) {
    if (!Array.isArray(marks) || marks.length === 0) throw new Error('اكتب درجات الأسئلة');
    return marks.map(function (m, i) {
      var n = Number(m);
      if (!isFinite(n) || n <= 0) throw new Error('درجة السؤال ' + (i + 1) + ' لازم تكون أكبر من صفر');
      return n;
    });
  }

  // Seconds to spend on each mark.
  function secondsPerMark(durationMinutes, marks) {
    var list = cleanMarks(marks);
    var total = list.reduce(function (a, b) { return a + b; }, 0);
    return whole(durationMinutes, 'زمن الورقة') * 60 / total;
  }

  // The plan: each question gets its share of the time, rounded to whole seconds, and the rounding is
  // shared out so the questions add up to exactly the paper's time rather than a second over or short.
  function plan(durationMinutes, marks, labels) {
    var list = cleanMarks(marks);
    var durationSeconds = Math.round(whole(durationMinutes, 'زمن الورقة') * 60);
    var totalMarks = list.reduce(function (a, b) { return a + b; }, 0);
    var exact = list.map(function (m) { return durationSeconds * m / totalMarks; });
    var floors = exact.map(function (v) { return Math.floor(v); });
    var left = durationSeconds - floors.reduce(function (a, b) { return a + b; }, 0);
    // hand the leftover seconds to the questions with the largest fractional part, biggest first
    var order = exact.map(function (v, i) { return { i: i, frac: v - Math.floor(v) }; })
      .sort(function (a, b) { return b.frac - a.frac || a.i - b.i; });
    var seconds = floors.slice();
    for (var k = 0; k < left; k++) seconds[order[k % order.length].i] += 1;

    var rows = [];
    var cursor = 0;
    for (var i = 0; i < list.length; i++) {
      rows.push({
        question: labels && labels[i] ? String(labels[i]) : String(i + 1),
        marks: list[i],
        seconds: seconds[i],
        startSeconds: cursor,
        endSeconds: cursor + seconds[i]
      });
      cursor += seconds[i];
    }
    return {
      totalMarks: totalMarks,
      durationSeconds: durationSeconds,
      secondsPerMark: durationSeconds / totalMarks,
      rows: rows,
      totalScheduled: cursor
    };
  }

  // How far ahead or behind the clock you are at a question, once you know how long it took.
  function checkPoint(plannedRow, actualSeconds) {
    var spent = Number(actualSeconds);
    if (!isFinite(spent) || spent < 0) throw new Error('الزمن اللي أخدته لازم يكون صفر أو أكثر');
    return {
      question: plannedRow.question,
      planned: plannedRow.seconds,
      actual: spent,
      difference: spent - plannedRow.seconds,
      verdict: spent > plannedRow.seconds ? 'متأخر' : (spent < plannedRow.seconds ? 'متقدم' : 'مظبوط')
    };
  }

  // Minutes and seconds written the way a clock shows them.
  function asClock(seconds) {
    var s = Math.round(Number(seconds));
    var neg = s < 0;
    s = Math.abs(s);
    var m = Math.floor(s / 60);
    var rest = s % 60;
    return (neg ? '-' : '') + m + ':' + (rest < 10 ? '0' : '') + rest;
  }

  var api = {
    secondsPerMark: secondsPerMark,
    plan: plan,
    checkPoint: checkPoint,
    asClock: asClock
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PaperTiming = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);