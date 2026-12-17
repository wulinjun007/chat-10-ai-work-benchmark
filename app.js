(function () {
  var B = window.BenchCore, $ = function (s) { return document.querySelector(s); };
  var KEY = "chat10-runs", KEYT = "chat10-tasks";
  var runs = load(KEY, null) || window.RUNS.slice();
  var tasks = window.TASKS.concat(load(KEYT, []));
  var cond = Object.assign({}, window.COND);
  var w = Object.assign({}, B.DEFAULT_W);
  var view = { cat: "", set: "" };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(runs)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function fmt(x, d) { return isFinite(x) ? B.round(x, d == null ? 1 : d) : "—"; }
  // 标签页
  document.querySelectorAll("[role=tab]").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll("[role=tab]").forEach(function (x) { x.setAttribute("aria-selected", x === t); });
      document.querySelectorAll("[role=tabpanel]").forEach(function (p) { p.hidden = p.id !== t.getAttribute("aria-controls"); });
      if (t.id === "tb-board") board();
    });
  });
  // ① 任务卡
  function cards() {
    var L = tasks.filter(function (t) { return (!view.cat || t.cat === view.cat) && (!view.set || t.set === view.set); });
    var rot = B.rotation(tasks, new Date().toISOString().slice(0, 10));
    $("#taskCount").textContent = L.length + " 张 · 公开 " + tasks.filter(function (t) { return t.set === "公开"; }).length + " · 私有 " + tasks.filter(function (t) { return t.set === "私有"; }).length;
    $("#cards").innerHTML = L.map(function (t) {
      var priv = t.set === "私有";
      return '<article class="card' + (priv ? " priv" : "") + '"><header><span class="id">' + esc(t.id) + '</span><span class="cat">' + esc(t.cat) + '</span><span class="set">' + esc(t.set) + '</span></header>' +
        '<h4>' + esc(t.goal) + '</h4>' +
        (priv ? '<p class="mask">输入、标准答案和隐藏缺陷只存在本机，这里不显示。下方指纹改动任何一字都会变，可用来证明题目没被改过。' + (rot.indexOf(t.id) >= 0 ? '<b class="warn">已超过 180 天，建议轮换</b>' : "") + '</p>'
              : '<dl><dt>输入</dt><dd>' + esc(t.input) + '</dd><dt>评价规则</dt><dd>' + esc(t.rule) + '</dd><dt>隐藏缺陷</dt><dd>' + esc(t.defect) + '</dd><dt>典型失败</dt><dd>' + esc(t.failure) + '</dd></dl>') +
        '<footer>指纹 ' + B.taskPrint(t) + ' · 创建 ' + esc(t.created) + '</footer></article>';
    }).join("") || '<p class="empty">没有符合条件的任务卡。</p>';
    $("#runTask").innerHTML = tasks.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.id + " " + t.cat) + "</option>"; }).join("");
  }
  $("#fCat").addEventListener("change", function (e) { view.cat = e.target.value; cards(); });
  $("#fSet").addEventListener("change", function (e) { view.set = e.target.value; cards(); });
  // ② 记录运行
  function condRead() { ["prompt", "temp", "steps", "budget"].forEach(function (k) { cond[k] = $("#c_" + k).value.trim(); }); $("#condKey").textContent = B.condKey(cond); }
  ["prompt", "temp", "steps", "budget"].forEach(function (k) { $("#c_" + k).value = cond[k]; $("#c_" + k).addEventListener("input", function () { condRead(); table(); }); });
  $("#runForm").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target.elements, msg = [];
    var r = { model: f.model.value.trim(), task: f.task.value, score: +f.score.value, minutes: +f.minutes.value, cost: +f.cost.value, rework: +f.rework.value, review: +f.review.value, prompt: cond.prompt, temp: cond.temp, steps: cond.steps, budget: cond.budget, date: new Date().toISOString().slice(0, 10) };
    if (!r.model) msg.push("模型名");
    ["minutes", "cost", "rework", "review"].forEach(function (k) { if (f[k].value === "" || !(r[k] >= 0)) msg.push({ minutes: "完成时间", cost: "费用", rework: "返工次数", review: "人工审核时间" }[k]); });
    if (msg.length) { $("#runMsg").textContent = "请填写有效的：" + msg.join("、"); return; }
    runs.push(r); save(); $("#runMsg").textContent = "已记录：" + r.model + " × " + r.task + "（得分 " + r.score + "）"; f.minutes.value = f.cost.value = f.review.value = ""; f.rework.value = "0"; table();
  });
  function table() {
    var s = B.split(runs, cond);
    $("#runCount").textContent = "共 " + runs.length + " 条，条件一致 " + s.ok.length + " 条，条件不一致 " + s.off.length + " 条（不计分）";
    $("#runs tbody").innerHTML = runs.slice().reverse().slice(0, 60).map(function (r) {
      var off = B.condKey(r) !== B.condKey(cond);
      return "<tr" + (off ? ' class="off" title="测试条件与当前锁定条件不同，不计入计分板"' : "") + "><td>" + esc(r.model) + (r.demo ? ' <small>示例</small>' : "") + "</td><td>" + esc(r.task) + "</td><td>" + r.score + "</td><td>" + r.minutes + "</td><td>" + r.cost + "</td><td>" + r.rework + "</td><td>" + r.review + "</td><td>" + esc(B.condKey(r)) + "</td></tr>";
    }).join("");
  }
  // ③ 计分板
  ["acc", "time", "cost", "rework", "review"].forEach(function (k) {
    var el = $("#w_" + k); el.value = w[k]; $("#wv_" + k).textContent = w[k];
    el.addEventListener("input", function () { w[k] = +el.value; $("#wv_" + k).textContent = el.value; board(); });
  });
  function board() {
    var s = B.split(runs, cond), rows = B.summarize(s.ok, { w: w, minN: 5 });
    if (!rows.length) { $("#rank").innerHTML = '<p class="empty">当前锁定条件下还没有运行记录。</p>'; $("#cmpOut").innerHTML = ""; return; }
    var top = rows[0].score || 1;
    $("#rank").innerHTML = '<div class="tw"><table><thead><tr><th>名次</th><th>模型</th><th>综合分</th><th>正确率</th><th>平均用时 分</th><th>每答对 1 题费用 元</th><th>平均返工</th><th>平均审核 分</th><th>题数</th></tr></thead><tbody>' +
      rows.map(function (r, i) { return "<tr" + (r.low ? ' class="low"' : "") + "><td class=\"big\">" + (r.low ? "—" : i + 1) + "</td><td>" + esc(r.model) + (r.low ? " <small>题数不足 5，不排名</small>" : "") + '</td><td><span class="bar" style="width:' + Math.max(4, 100 * r.score / top) + '%"></span>' + r.score + "</td><td>" + fmt(r.acc * 100, 0) + "%</td><td>" + fmt(r.avgMin) + "</td><td>" + fmt(r.costPerCorrect, 2) + "</td><td>" + fmt(r.rework, 2) + "</td><td>" + fmt(r.review) + "</td><td>" + r.n + "</td></tr>"; }).join("") + "</tbody></table></div>";
    var ms = rows.map(function (r) { return r.model; });
    ["cmpA", "cmpB"].forEach(function (id, j) { var el = $("#" + id), v = el.value; el.innerHTML = ms.map(function (m) { return "<option>" + esc(m) + "</option>"; }).join(""); el.value = ms.indexOf(v) >= 0 ? v : ms[Math.min(j, ms.length - 1)]; });
    cmp();
  }
  function cmp() {
    var a = $("#cmpA").value, b = $("#cmpB").value; if (!a || !b) return;
    var c = B.compare(B.split(runs, cond).ok, a, b);
    $("#cmpOut").innerHTML = "<p><b>" + esc(b) + "</b> 对比 <b>" + esc(a) + "</b>：变好 " + c.better.length + " 题，变差 " + c.worse.length + " 题，持平 " + c.same.length + " 题" + (c.onlyA.length + c.onlyB.length ? "，另有 " + (c.onlyA.length + c.onlyB.length) + " 题只有一方跑过" : "") + "。</p>" +
      (c.worse.length ? '<p class="warn">退步的题：' + c.worse.map(function (x) { return x.task + "（" + x.from + "→" + x.to + "）"; }).join("、") + "。新版本上线前先看这些题。</p>" : '<p>没有退步的题。</p>');
  }
  $("#cmpA").addEventListener("change", cmp); $("#cmpB").addEventListener("change", cmp);
  // ④ 导入导出
  function dl(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  $("#expCsv").addEventListener("click", function () { dl("benchmark-runs.csv", B.toCSV(runs), "text/csv"); });
  $("#expJson").addEventListener("click", function () { dl("benchmark.json", JSON.stringify({ cond: cond, weights: w, tasks: tasks.filter(function (t) { return t.set === "公开"; }), privatePrints: tasks.filter(function (t) { return t.set === "私有"; }).map(function (t) { return { id: t.id, cat: t.cat, print: B.taskPrint(t) }; }), runs: runs }, null, 1), "application/json"); });
  $("#impBtn").addEventListener("click", function () {
    var p = B.parseCSV($("#impText").value);
    if (p.errors.length && !p.runs.length) { $("#impMsg").textContent = p.errors.join("；"); return; }
    runs = runs.concat(p.runs); save(); table();
    $("#impMsg").textContent = "导入 " + p.runs.length + " 条" + (p.errors.length ? "，跳过 " + p.errors.length + " 行：" + p.errors.slice(0, 3).join("；") : "") + "。";
  });
  $("#clearDemo").addEventListener("click", function () { runs = runs.filter(function (r) { return !r.demo; }); save(); table(); board(); $("#impMsg").textContent = "已清除示例数据，剩 " + runs.length + " 条你的记录。"; });
  $("#resetAll").addEventListener("click", function () { if (!confirm("恢复成示例数据？你记录的运行会被清掉。")) return; runs = window.RUNS.slice(); save(); table(); board(); });
  condRead(); cards(); table(); board();
})();
