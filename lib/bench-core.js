// 计分核心：无依赖，浏览器与 Node 通用
(function (root) {
  var CATS = ["信息检索", "数据清洗", "设计审查", "文档生成", "网页制作", "事实核验", "异常处理"];
  var DEFAULT_W = { acc: 50, time: 15, cost: 15, rework: 10, review: 10 }; // 建议值
  function fnv1a(s) { var h = 0x811c9dc5; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ("0000000" + h.toString(16)).slice(-8); }
  function taskPrint(t) { return fnv1a([t.id, t.input, t.goal, t.rule, t.defect].join("|")); }
  function condKey(r) { return [r.prompt, r.temp, r.steps, r.budget].join("/"); }
  function split(runs, cond) {
    var k = condKey(cond), ok = [], off = [];
    runs.forEach(function (r) { (condKey(r) === k ? ok : off).push(r); });
    return { ok: ok, off: off };
  }
  function round(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; }
  function summarize(runs, opts) {
    opts = opts || {}; var w = opts.w || DEFAULT_W, minN = opts.minN || 5;
    var by = {};
    runs.forEach(function (r) { (by[r.model] = by[r.model] || []).push(r); });
    var rows = Object.keys(by).map(function (m) {
      var L = by[m], n = L.length, s = 0, min = 0, cost = 0, rw = 0, rv = 0;
      L.forEach(function (r) { s += +r.score; min += +r.minutes; cost += +r.cost; rw += +r.rework; rv += +r.review; });
      return { model: m, n: n, acc: s / n, avgMin: min / n, cost: cost, costPerCorrect: s > 0 ? cost / s : Infinity, rework: rw / n, review: rv / n, total: min + rv, low: n < minN };
    });
    function norm(key) {
      var v = rows.map(function (r) { return r[key]; }).filter(isFinite), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
      rows.forEach(function (r) { r["n_" + key] = !isFinite(r[key]) ? 0 : hi === lo ? 1 : (hi - r[key]) / (hi - lo); });
    }
    norm("avgMin"); norm("costPerCorrect"); norm("review");
    var sw = w.acc + w.time + w.cost + w.rework + w.review || 1;
    rows.forEach(function (r) {
      r.score = round(100 * (w.acc * r.acc + w.time * r.n_avgMin + w.cost * r.n_costPerCorrect + w.rework * (1 / (1 + r.rework)) + w.review * r.n_review) / sw, 1);
    });
    rows.sort(function (a, b) { return (a.low - b.low) || (b.score - a.score); });
    return rows;
  }
  function compare(runs, a, b) {
    var A = {}, B = {}; runs.forEach(function (r) { if (r.model === a) A[r.task] = r; if (r.model === b) B[r.task] = r; });
    var out = { better: [], worse: [], same: [], onlyA: [], onlyB: [] };
    Object.keys(A).forEach(function (t) {
      if (!B[t]) { out.onlyA.push(t); return; }
      var d = B[t].score - A[t].score;
      (d > 0 ? out.better : d < 0 ? out.worse : out.same).push({ task: t, from: A[t].score, to: B[t].score, dMin: B[t].minutes - A[t].minutes, dRev: B[t].review - A[t].review });
    });
    Object.keys(B).forEach(function (t) { if (!A[t]) out.onlyB.push(t); });
    return out;
  }
  function rotation(tasks, today, days) {
    days = days || 180; var t0 = new Date(today).getTime();
    return tasks.filter(function (t) { return t.set === "私有" && (t0 - new Date(t.created).getTime()) / 864e5 > days; }).map(function (t) { return t.id; });
  }
  var HEAD = ["model", "task", "score", "minutes", "cost", "rework", "review", "prompt", "temp", "steps", "budget", "date"];
  function toCSV(runs) { return "\ufeff" + HEAD.join(",") + "\n" + runs.map(function (r) { return HEAD.map(function (k) { var v = r[k] == null ? "" : String(r[k]); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n") + "\n"; }
  function parseCSV(text) {
    text = String(text).replace(/^\ufeff/, "").trim(); if (!text) return { runs: [], errors: ["内容为空"] };
    var rows = [], cur = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true; else if (c === ",") { cur.push(f); f = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; cur.push(f); rows.push(cur); cur = []; f = ""; } else f += c;
    }
    cur.push(f); rows.push(cur);
    var h = rows.shift().map(function (x) { return x.trim(); }), errors = [], runs = [];
    var miss = ["model", "task", "score", "minutes", "cost", "rework", "review"].filter(function (k) { return h.indexOf(k) < 0; });
    if (miss.length) return { runs: [], errors: ["缺少列：" + miss.join("、")] };
    rows.forEach(function (r, idx) {
      if (r.length === 1 && r[0] === "") return;
      var o = {}; h.forEach(function (k, j) { o[k] = (r[j] || "").trim(); });
      var bad = ["score", "minutes", "cost", "rework", "review"].filter(function (k) { return o[k] === "" || isNaN(+o[k]); });
      if (+o.score < 0 || +o.score > 1) bad.push("score 应在 0–1");
      if (bad.length) errors.push("第 " + (idx + 2) + " 行：" + bad.join("、") + " 不是有效数字"); else { ["score", "minutes", "cost", "rework", "review"].forEach(function (k) { o[k] = +o[k]; }); runs.push(o); }
    });
    return { runs: runs, errors: errors };
  }
  var api = { CATS: CATS, DEFAULT_W: DEFAULT_W, fnv1a: fnv1a, taskPrint: taskPrint, condKey: condKey, split: split, summarize: summarize, compare: compare, rotation: rotation, toCSV: toCSV, parseCSV: parseCSV, round: round };
  if (typeof module !== "undefined") module.exports = api; else root.BenchCore = api;
})(this);
