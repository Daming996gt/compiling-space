/* 马原题库 · 纯前端答题系统
 * 数据：data/bank.js（window.MARX_BANK，题干/选项/答案保持原文）
 * 存储：localStorage，键前缀 marx.v1.*
 */
(function () {
  'use strict';

  var BANK = window.MARX_BANK;
  var CH = BANK.chapters;
  var QS = BANK.questions;
  var QMAP = {};
  QS.forEach(function (q) { QMAP[q.id] = q; });

  var KEY = {
    theme: 'marx.v1.theme',
    qstats: 'marx.v1.qstats',
    wrong: 'marx.v1.wrong',
    exams: 'marx.v1.exams',
    prac: 'marx.v1.practice.session',
    exam: 'marx.v1.exam.session',
    recite: 'marx.v1.recite.session',
    mastered: 'marx.v1.recite.mastered'
  };

  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');
  var maskEl = document.getElementById('modal-mask');
  var timerId = null;
  var state = { prac: null, exam: null, recite: null };

  /* ---------------- 基础工具 ---------------- */
  function load(key, dft) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : dft;
    } catch (e) { return dft; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function del(key) { try { localStorage.removeItem(key); } catch (e) {} }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }
  function fmtTime(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1900);
  }
  function modal(title, bodyHtml, buttons) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    var foot = document.getElementById('modal-foot');
    foot.innerHTML = '';
    (buttons || []).forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'btn' + (b.primary ? ' primary' : '');
      el.textContent = b.text;
      el.addEventListener('click', function () {
        closeModal();
        if (b.onClick) b.onClick();
      });
      foot.appendChild(el);
    });
    maskEl.hidden = false;
    var first = foot.querySelector('.btn.primary') || foot.querySelector('.btn');
    if (first) first.focus();
  }
  function closeModal() { maskEl.hidden = true; }

  /* ---------------- 判分与记录 ---------------- */
  function normSel(sel) {
    return (sel || []).slice().sort().join('');
  }
  function isRight(q, sel) { return normSel(sel) === q.answer; }

  function recordResult(q, right) {
    var stats = load(KEY.qstats, {});
    var s = stats[q.id] || { a: 0, c: 0, t: 0 };
    s.a += 1;
    if (right) s.c += 1;
    s.t = Date.now();
    stats[q.id] = s;
    save(KEY.qstats, stats);

    var wrong = load(KEY.wrong, {});
    if (right) {
      if (wrong[q.id]) { delete wrong[q.id]; save(KEY.wrong, wrong); }
    } else {
      var w = wrong[q.id] || { n: 0 };
      w.n = (w.n || 0) + 1;
      w.t = Date.now();
      wrong[q.id] = w;
      save(KEY.wrong, wrong);
    }
    paintNavCounts();
  }

  function wrongCount() { return Object.keys(load(KEY.wrong, {})).length; }

  function paintNavCounts() {
    var bad = document.getElementById('n-wrong');
    if (bad) bad.textContent = wrongCount();
  }

  function chapterStats() {
    var stats = load(KEY.qstats, {});
    return CH.map(function (c) {
      var qs = QS.filter(function (q) { return q.ch === c.id; });
      var done = 0, attempts = 0, correct = 0;
      qs.forEach(function (q) {
        var s = stats[q.id];
        if (s) { done++; attempts += s.a; correct += s.c; }
      });
      return {
        id: c.id, name: c.name, single: c.single, multi: c.multi,
        total: qs.length, done: done,
        attempts: attempts, correct: correct,
        acc: attempts ? Math.round(correct / attempts * 100) : null,
        cover: qs.length ? Math.round(done / qs.length * 100) : 0
      };
    });
  }

  /* ---------------- 题卡渲染 ---------------- */
  function optClass(q, k, sel, locked) {
    if (!locked) return sel.indexOf(k) > -1 ? ' picked' : '';
    var has = sel.indexOf(k) > -1;
    var good = q.answer.indexOf(k) > -1;
    if (good) return ' right';
    if (has) return ' wrong';
    return '';
  }

  function renderQuestion(q, sel, locked, extraHead, readonly) {
    var keys = ['A', 'B', 'C', 'D'];
    var opts = keys.map(function (k) {
      return '<button type="button" class="opt' + optClass(q, k, sel, locked) + '" data-act="opt" data-k="' + k + '"' +
        (locked || readonly ? ' disabled' : '') + '>' +
        '<span class="key">' + k + '</span>' +
        '<span class="txt">' + esc(q.opts[k] || '') + '</span></button>';
    }).join('');

    return '<div class="qcard">' +
      '<div class="qhead">' +
        '<span class="pill ' + q.type + '">' + (q.type === 'single' ? '单选' : '多选') + '</span>' +
        '<span class="no">第 ' + q.no + ' 题</span>' +
        '<span>·</span><span>' + esc(chName(q.ch)) + '</span>' +
        (extraHead || '') +
      '</div>' +
      '<div class="stem">' + esc(q.stem) + '</div>' +
      '<div class="opts" data-qid="' + q.id + '">' + opts + '</div>' +
      '</div>';
  }

  function feedbackHtml(q, sel) {
    var right = isRight(q, sel);
    var mine = normSel(sel).split('').join('、');
    return '<div class="feedback ' + (right ? 'ok' : 'bad') + '">' +
      '<span>' + (right ? '✓ 回答正确' : '✕ 回答错误') + '</span>' +
      '<span>你的答案：<b>' + (mine || '未作答') + '</b>　正确答案：<b>' + q.answer.split('').join('、') + '</b></span>' +
      '</div>';
  }

  function chName(id) {
    for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i].name;
    return id;
  }
  function shortCh(id) {
    var n = chName(id);
    return n.indexOf(' ') > -1 ? n.split(' ')[0] : n;
  }

  /* 前五章汇总：导论 + 第一 ~ 第五章 */
  var SCOPE_PRE5 = ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5'];
  function inScope(chId, q) {
    if (chId === 'all') return true;
    if (chId === 'pre5') return SCOPE_PRE5.indexOf(q.ch) > -1;
    return q.ch === chId;
  }
  function scopeName(chId) {
    if (chId === 'all') return '全部章节';
    if (chId === 'pre5') return '前五章汇总';
    return chName(chId);
  }
  function scopeCount(chIds) {
    return QS.filter(function (q) { return chIds.indexOf(q.ch) > -1; }).length;
  }

  /* ---------------- 路由 ---------------- */
  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function render() {
    clearInterval(timerId);
    var h = location.hash.replace(/^#\/?/, '') || 'home';
    var parts = h.split('/');
    var route = parts[0] || 'home';
    if (route !== 'recite') state.reciteViewing = false;
    if (route !== 'practice') state.pracViewing = false;
    paintNav(route === 'exam' && parts[1] === 'wrong' ? 'wrong' : route);

    if (route === 'practice') renderPractice();
    else if (route === 'recite') renderRecite();
    else if (route === 'exam') renderExam(parts[1]);
    else if (route === 'wrong') renderWrong();
    else if (route === 'stats') renderStats();
    else renderHome();
    window.scrollTo(0, 0);
  }

  function paintNav(route) {
    Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-route') === route);
    });
    paintNavCounts();
  }

  /* ---------------- 首页 ---------------- */
  function renderHome() {
    var cs = chapterStats();
    var stats = load(KEY.qstats, {});
    var answered = Object.keys(stats).length;
    var att = 0, cor = 0;
    Object.keys(stats).forEach(function (k) { att += stats[k].a; cor += stats[k].c; });
    var acc = att ? Math.round(cor / att * 100) : 0;
    var exams = load(KEY.exams, []);
    var avg = exams.length ? Math.round(exams.reduce(function (s, e) { return s + e.score; }, 0) / exams.length) : null;

    var mst = masteredMap();
    var rows = cs.map(function (c, i) {
      var mdone = QS.filter(function (q) { return q.ch === c.id && mst[q.id]; }).length;
      var sub = '单选 ' + c.single + ' · 多选 ' + c.multi + '　已练 ' + c.done + '/' + c.total + '　已背 ' + mdone;
      return '<div class="chap-row" data-act="chap" data-id="' + c.id + '" tabindex="0" role="button">' +
        '<div class="idx">' + (i === 0 ? '导' : i) + '</div>' +
        '<div><div class="nm">' + esc(c.name) + '</div><div class="sub">' + sub + '</div></div>' +
        '<div class="go"><div class="bar"><i style="width:' + c.cover + '%"></i></div>' +
        '<div class="sub" style="text-align:right">' + (c.acc === null ? '未练习' : '正确率 ' + c.acc + '%') + '</div></div>' +
        '</div>';
    }).join('');

    view.innerHTML =
      '<section class="hero-card">' +
        '<div class="eyebrow"><span class="dot"></span>选择题题库 · 共 ' + BANK.meta.total + ' 题 · 单选 ' + BANK.meta.single + ' · 多选 ' + BANK.meta.multi + '</div>' +
        '<h1 class="hero-title">马克思主义基本原理<br><span>试题训练</span></h1>' +
        '<p class="hero-sub">章节练习、背题模式、模拟考试与错题闭环，全部数据保存在本机浏览器。</p>' +
        '<div class="hero-actions">' +
          '<button class="btn primary" data-act="goto-exam">开始模拟考试</button>' +
          '<button class="btn" data-act="goto-practice">章节练习</button>' +
          '<button class="btn" data-act="goto-recite">背题模式</button>' +
        '</div>' +
      '</section>' +
      '<div class="grid c4" style="margin-top:16px">' +
        '<div class="stat"><div class="k">已练题目</div><div class="v">' + answered + '<small>/ ' + QS.length + '</small></div></div>' +
        '<div class="stat"><div class="k">累计正确率</div><div class="v">' + (att ? acc + '<small>%</small>' : '—') + '</div></div>' +
        '<div class="stat"><div class="k">错题本</div><div class="v">' + wrongCount() + '<small>题</small></div></div>' +
        '<div class="stat"><div class="k">模考平均分</div><div class="v">' + (avg === null ? '—' : avg) + '</div></div>' +
      '</div>' +
      '<div class="page-head" style="margin:26px 0 12px"><div><h1 style="font-size:17px">按章节练习</h1>' +
      '<p>点击章节进入单/多选练习，作答后立即判分。</p></div></div>' +
      '<div class="chap-list">' + rows + '</div>';
  }

  /* ---------------- 章节练习 ---------------- */
  function startPractice(chId, type) {
    var pool = QS.filter(function (q) {
      return inScope(chId, q) && (type === 'all' || q.type === type);
    });
    if (!pool.length) { toast('该范围没有题目'); return; }
    state.prac = {
      ch: chId, type: type, qids: pool.map(function (q) { return q.id; }),
      ans: {}, idx: 0, done: false, startedAt: Date.now()
    };
    save(KEY.prac, state.prac);
    state.pracViewing = true;
    go('#/practice');
  }

  function renderPractice() {
    if (!state.prac) state.prac = load(KEY.prac, null);
    if (state.prac && !QMAP[state.prac.qids[0]]) { del(KEY.prac); state.prac = null; }
    if (state.prac && state.pracViewing) renderPracticeQuiz();
    else renderPracticeConfig();
  }

  function renderPracticeConfig() {
    var chOpts = CH.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '（' + (c.single + c.multi) + '）</option>';
    }).join('');
    var last = state.prac;
    view.innerHTML =
      '<div class="page-head"><div><h1>章节练习</h1><p>选择范围与题型，逐题作答、即时判分；正确即从错题本移除。</p></div></div>' +
      (last && !last.done
        ? '<div class="card" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
          '<div><div class="nm" style="font-weight:600">上次练到第 ' + (last.idx + 1) + ' / ' + last.qids.length + ' 题</div>' +
          '<div class="hint">' + esc(scopeName(last.ch)) + ' · ' +
          (last.type === 'all' ? '单选+多选' : last.type === 'single' ? '单选' : '多选') + '</div></div>' +
          '<span class="spacer" style="flex:1"></span>' +
          '<button class="btn primary" data-act="resume-practice">继续练习</button></div>' : '') +
      '<div class="card" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
        '<div><div class="nm" style="font-weight:600">前五章汇总练习</div>' +
        '<div class="hint">导论 + 第一 ~ 第五章 · ' + scopeCount(SCOPE_PRE5) + ' 题 · 按题号顺序，适合考前集中过一遍</div></div>' +
        '<span class="spacer" style="flex:1"></span>' +
        '<button class="btn primary" data-act="start-pre5">开始前五章练习</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="grid c3">' +
          '<div class="field"><label>章节范围</label><select id="p-ch"><option value="all">全部章节（' + BANK.meta.total + '）</option>' +
            '<option value="pre5">前五章汇总（' + scopeCount(SCOPE_PRE5) + '）</option>' + chOpts + '</select></div>' +
          '<div class="field"><label>题型</label><select id="p-type"><option value="all">单选 + 多选</option><option value="single">仅单选</option><option value="multi">仅多选</option></select></div>' +
          '<div class="field"><label>出题顺序</label><select id="p-order"><option value="seq">按题号顺序</option><option value="rand">随机打乱</option></select></div>' +
        '</div>' +
        '<div class="qfoot"><span class="hint">提示：多选题需全部选对才判正确。</span><span class="spacer"></span>' +
        '<button class="btn primary" data-act="start-practice">开始练习</button></div>' +
      '</div>' +
      '<div class="card"><div class="hint">各章节掌握度</div>' +
        '<div class="chart" style="margin-top:14px">' + chapterChartRows() + '</div></div>';
  }

  function chapterChartRows() {
    return chapterStats().map(function (c) {
      var pct = c.acc === null ? 0 : c.acc;
      return '<div class="chart-row"><div class="lb">' + esc(c.name) + '</div>' +
        '<div class="tr"><i style="width:' + pct + '%"></i></div>' +
        '<div class="vl">' + (c.acc === null ? '未练' : c.acc + '%') + '</div></div>';
    }).join('');
  }

  function renderPracticeQuiz() {
    var p = state.prac;
    if (p.done) { renderPracticeDone(); return; }
    var q = QMAP[p.qids[p.idx]];
    var sel = p.ans[q.id] || [];
    var locked = !!p.locked && p.locked[q.id];
    var rightN = 0, ansN = 0;
    Object.keys(p.ans).forEach(function (k) {
      ansN++;
      if (QMAP[k] && isRight(QMAP[k], p.ans[k]) && p.locked && p.locked[k]) rightN++;
    });
    var pct = Math.round((p.idx + 1) / p.qids.length * 100);

    view.innerHTML =
      '<div class="quiz-bar">' +
        '<button class="btn sm ghost" data-act="exit-practice">← 退出</button>' +
        '<span class="mono">' + esc(scopeName(p.ch)) +
        ' · ' + (p.type === 'all' ? '单选+多选' : p.type === 'single' ? '单选' : '多选') + '</span>' +
        '<span class="spacer"></span>' +
        '<span class="mono">第 ' + (p.idx + 1) + ' / ' + p.qids.length + ' 题</span>' +
        '<span class="mono">已答 ' + ansN + ' · 正确 ' + rightN + '</span>' +
      '</div>' +
      '<div class="progress-line"><i style="width:' + pct + '%"></i></div>' +
      renderQuestion(q, sel, locked) +
      (locked ? feedbackHtml(q, sel) : '') +
      '<div class="qfoot">' +
        '<button class="btn" data-act="prev"' + (p.idx === 0 ? ' disabled' : '') + '>上一题</button>' +
        '<span class="spacer"></span>' +
        (q.type === 'multi' && !locked ? '<button class="btn primary" data-act="submit-multi">提交本题</button>' : '') +
        '<button class="btn' + (locked ? ' primary' : '') + '" data-act="next">' +
          (p.idx === p.qids.length - 1 ? '完成练习' : '下一题') + '</button>' +
      '</div>';
  }

  function renderPracticeDone() {
    var p = state.prac;
    var n = 0, right = 0;
    p.qids.forEach(function (id) {
      if (p.ans[id]) {
        n++;
        if (isRight(QMAP[id], p.ans[id])) right++;
      }
    });
    var acc = n ? Math.round(right / n * 100) : 0;
    var used = Math.round((Date.now() - p.startedAt) / 1000);
    view.innerHTML =
      '<div class="page-head"><div><h1>练习完成</h1><p>' +
      esc(scopeName(p.ch)) + ' · ' + p.qids.length + ' 题</p></div></div>' +
      '<div class="card"><div class="score-big"><b>' + acc + '<span style="font-size:20px">%</span></b>' +
        '<span>正确率　答对 ' + right + ' / 已答 ' + n + '　用时 ' + Math.floor(used / 60) + ' 分 ' + (used % 60) + ' 秒</span></div>' +
        '<div class="qfoot"><span class="spacer"></span>' +
        '<button class="btn" data-act="practice-again">再练一次</button>' +
        '<button class="btn primary" data-act="goto-wrong">查看错题本</button></div></div>' +
      '<div class="card"><div class="hint">本次未答对的题目</div>' +
        (function () {
          var bad = p.qids.filter(function (id) { return p.ans[id] && !isRight(QMAP[id], p.ans[id]); });
          if (!bad.length) return '<div class="empty" style="padding:26px">本次没有错题。</div>';
          return '<div class="list" style="margin-top:12px">' + bad.map(function (id) {
            var q = QMAP[id];
            return '<div class="card" style="background:var(--card-2)">' +
              '<div class="qhead"><span class="pill ' + q.type + '">' + (q.type === 'single' ? '单选' : '多选') + '</span>' +
              '<span class="no">' + esc(shortCh(q.ch)) + ' 第 ' + q.no + ' 题</span></div>' +
              '<div class="stem" style="font-size:15px">' + esc(q.stem) + '</div>' +
              '<div class="hint">你的答案：' + normSel(p.ans[id]).split('').join('、') + '　正确答案：' + q.answer.split('').join('、') + '</div>' +
              '</div>';
          }).join('') + '</div>';
        })() + '</div>';
  }

  /* ---------------- 背题模式 ---------------- */
  function masteredMap() { return load(KEY.mastered, {}); }
  function masteredCount() { return Object.keys(masteredMap()).length; }

  /* 背题：按所选章节顺序推进 */
  function startRecite(chs, type, order) {
    var ids = [];
    CH.forEach(function (c) {
      if (chs.indexOf(c.id) === -1) return;
      var seq = QS.filter(function (q) {
        return q.ch === c.id && (type === 'all' || q.type === type);
      }).map(function (q) { return q.id; });
      if (order === 'rand') seq = shuffle(seq);
      ids = ids.concat(seq);
    });
    if (!ids.length) { toast('所选章节没有可背的题目'); return; }
    state.recite = {
      ch: 'auto', chs: chs, type: type, order: order, qids: ids, idx: 0,
      revealed: true, done: false, startedAt: Date.now()
    };
    save(KEY.recite, state.recite);
    state.reciteViewing = true;
    go('#/recite');
  }

  function reciteScopeText(r) {
    if (r.chs && r.chs.length === 1) return shortCh(r.chs[0]);
    if (r.chs && r.chs.length && r.chs.length < CH.length) return '自选 ' + r.chs.length + ' 章';
    return '自动章节';
  }

  function renderRecite() {
    if (!state.recite) state.recite = load(KEY.recite, null);
    if (state.recite && (!state.recite.qids || !QMAP[state.recite.qids[0]])) {
      del(KEY.recite); state.recite = null;
    }
    if (!state.recite || !state.reciteViewing) { renderReciteConfig(); return; }
    if (state.recite.done) { renderReciteDone(); return; }
    renderReciteCard();
  }

  function renderReciteConfig() {
    var last = load(KEY.recite, null);
    var mst = masteredMap();
    var doneAll = QS.filter(function (q) { return mst[q.id]; }).length;
    var rows = CH.map(function (c, i) {
      var qs = QS.filter(function (q) { return q.ch === c.id; });
      var done = qs.filter(function (q) { return mst[q.id]; }).length;
      var pct = Math.round(done / qs.length * 100);
      return '<button type="button" class="chap-row" data-act="start-chapter" data-id="' + c.id + '">' +
        '<div class="idx">' + (i === 0 ? '导' : i) + '</div>' +
        '<div><div class="nm">' + esc(c.name) + '</div>' +
        '<div class="sub">单选 ' + c.single + ' · 多选 ' + c.multi + '　已背 ' + done + '/' + qs.length + '</div></div>' +
        '<div class="go"><div class="bar"><i style="width:' + pct + '%"></i></div><span>' + (done ? '继续 →' : '开始 →') + '</span></div>' +
        '</button>';
    }).join('');

    view.innerHTML =
      '<div class="page-head"><div><h1>背题模式</h1>' +
      '<p>点下面的章节直接开背；已标记已背 ' + doneAll + ' / ' + QS.length + ' 题。</p></div></div>' +
      (last && last.qids && QMAP[last.qids[0]]
        ? '<div class="card" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
          '<div><div class="nm" style="font-weight:600">' + (last.done ? '上一轮已背完' : '上次背到第 ' + (last.idx + 1) + ' / ' + last.qids.length + ' 题') + '</div>' +
          '<div class="hint">' + esc(reciteScopeText(last)) + ' · 当前 ' + esc(shortCh(QMAP[last.qids[last.idx]].ch)) + ' · ' +
          (last.type === 'all' ? '单选+多选' : last.type === 'single' ? '单选' : '多选') + '</div></div>' +
          '<span class="spacer" style="flex:1"></span>' +
          '<button class="btn primary" data-act="resume-recite">继续背题</button></div>' : '') +
      '<div class="card" style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end">' +
        '<div class="field"><label>题型</label><select id="r-type"><option value="all">单选 + 多选</option><option value="single">仅单选</option><option value="multi">仅多选</option></select></div>' +
        '<div class="field"><label>章内顺序</label><select id="r-order"><option value="seq">按题号顺序</option><option value="rand">章内随机</option></select></div>' +
        '<span class="spacer" style="flex:1"></span>' +
        '<button class="btn" data-act="start-all-chapters">全部章节顺序背（' + QS.length + '）</button>' +
      '</div>' +
      '<div class="chap-list">' + rows + '</div>' +
      '<div class="hint" style="margin-top:14px">快捷键：← → 翻题 · 空格 显示/隐藏答案 · M 标记已背</div>';
  }

  function renderReciteCard() {
    var r = state.recite;
    var q = QMAP[r.qids[r.idx]];
    var mastered = !!masteredMap()[q.id];
    var pct = Math.round((r.idx + 1) / r.qids.length * 100);
    var badge = mastered ? '<span class="pill tag-mastered">已背</span>' : '';
    var chPool = QS.filter(function (x) {
      return x.ch === q.ch && (r.type === 'all' || x.type === r.type);
    });
    var chIdx = 1;
    for (var i = 0; i < chPool.length; i++) {
      if (chPool[i].id === q.id) { chIdx = i + 1; break; }
    }
    var isLast = r.idx === r.qids.length - 1;
    var isChLast = chIdx === chPool.length;
    var nextLabel = isLast ? '完成背题'
      : (isChLast ? '下一章 · ' + shortCh(QMAP[r.qids[r.idx + 1]].ch) : '下一题');
    var answerHtml = r.revealed
      ? '<div class="recite-answer"><span>正确答案：<b>' + q.answer.split('').join('、') + '</b>' +
        (q.type === 'multi' ? '（多选题，须全选正确项）' : '') + '</span>' +
        '<button class="btn sm ghost" data-act="recite-toggle">隐藏答案</button></div>'
      : '<div class="recite-answer hidden"><span>答案已隐藏，先自己想一想</span>' +
        '<button class="btn sm" data-act="recite-toggle">显示答案（空格）</button></div>';

    view.innerHTML =
      '<div class="quiz-bar">' +
        '<button class="btn sm ghost" data-act="exit-recite">← 退出</button>' +
        '<span class="mono">' + esc(reciteScopeText(r)) + ' · ' + (r.type === 'all' ? '单选+多选' : r.type === 'single' ? '单选' : '多选') + '</span>' +
        '<span class="spacer"></span>' +
        '<span class="mono">' + esc(shortCh(q.ch)) + ' · 章内 ' + chIdx + '/' + chPool.length + '</span>' +
        '<span class="mono">第 ' + (r.idx + 1) + ' / ' + r.qids.length + ' 题</span>' +
      '</div>' +
      '<div class="progress-line"><i style="width:' + pct + '%"></i></div>' +
      renderQuestion(q, [], r.revealed, badge, !r.revealed) +
      answerHtml +
      '<div class="qfoot">' +
        '<button class="btn" data-act="prev"' + (r.idx === 0 ? ' disabled' : '') + '>上一题</button>' +
        '<span class="spacer"></span>' +
        '<button class="btn' + (mastered ? ' primary' : '') + '" data-act="recite-master">' +
          (mastered ? '✓ 已标记已背' : '标记已背（M）') + '</button>' +
        '<button class="btn" data-act="next">' + nextLabel + '</button>' +
      '</div>' +
      '<div class="hint" style="margin-top:14px;text-align:center">已标记已背 ' + masteredCount() + ' / ' + QS.length + ' 题</div>';
  }

  function renderReciteDone() {
    var r = state.recite;
    var mc = r.qids.filter(function (id) { return masteredMap()[id]; }).length;
    view.innerHTML =
      '<div class="page-head"><div><h1>背题完成</h1><p>' +
      esc(reciteScopeText(r)) + ' · 共 ' + r.qids.length + ' 题</p></div></div>' +
      '<div class="card"><div class="score-big"><b>' + mc + '<small style="font-size:16px"></small></b>' +
        '<span>题已标记已背 / 本轮 ' + r.qids.length + ' 题</span></div>' +
        '<div class="qfoot"><span class="spacer"></span>' +
        '<button class="btn" data-act="recite-restart">再背一遍</button>' +
        '<button class="btn primary" data-act="goto-practice">去做题检验</button></div></div>';
  }

  function toggleMastered() {
    var r = state.recite;
    if (!r) return;
    var q = QMAP[r.qids[r.idx]];
    var m = masteredMap();
    if (m[q.id]) { delete m[q.id]; toast('已取消标记'); }
    else { m[q.id] = Date.now(); toast('已标记为已背'); }
    save(KEY.mastered, m);
    renderReciteCard();
  }

  /* ---------------- 模拟考试 ---------------- */
  function renderExam(sub) {
    if (!state.exam) state.exam = load(KEY.exam, null);
    var redoRoute = sub === 'wrong';
    var s = state.exam;
    /* 错题组卷会话：只在 #/exam/wrong 路由下继续作答 */
    if (s && s.mode === 'wrong') {
      if (redoRoute) { renderExamQuiz(); return; }
      renderExamConfig();
      return;
    }
    if (s) {
      if (s.endsAt > Date.now()) { renderExamQuiz(); return; }
      if (!s.submitted) { submitExam(true); return; }
      state.exam = null; del(KEY.exam);
    }
    if (redoRoute) { go('#/wrong'); return; }
    renderExamConfig();
  }

  function renderExamConfig() {
    var chOpts = CH.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '（' + (c.single + c.multi) + '）</option>';
    }).join('');
    view.innerHTML =
      '<div class="page-head"><div><h1>模拟考试</h1>' +
      '<p>按题库比例随机抽题，倒计时结束自动交卷；每题等分，60 分及格。</p></div></div>' +
      '<div class="card">' +
        '<div class="grid c2">' +
          '<div class="field"><label>考试范围</label><select id="e-ch"><option value="all">全部章节</option>' + chOpts + '</select></div>' +
          '<div class="field"><label>题量</label><select id="e-count">' +
            '<option value="20">20 题</option><option value="30" selected>30 题</option>' +
            '<option value="50">50 题</option><option value="all">全部题目</option></select></div>' +
          '<div class="field"><label>考试时长</label><select id="e-time">' +
            '<option value="20">20 分钟</option><option value="45" selected>45 分钟</option>' +
            '<option value="60">60 分钟</option><option value="90">90 分钟</option></select></div>' +
          '<div class="field"><label>作答反馈</label><select id="e-live">' +
            '<option value="0" selected>交卷后统一判分</option>' +
            '<option value="1">每题作答后立即显示答案</option></select></div>' +
        '</div>' +
        '<div class="qfoot"><span class="hint">单选与多选按题库现有比例（' + BANK.meta.single + ' : ' + BANK.meta.multi + '）分配题量。</span>' +
        '<span class="spacer"></span><button class="btn primary" data-act="start-exam">开始考试</button></div>' +
      '</div>' +
      '<div class="card"><div class="hint">最近模考</div>' + examHistoryRows(3) + '</div>';
  }

  function startExam(chId, count, minutes, live) {
    var pool = QS.filter(function (q) { return chId === 'all' || q.ch === chId; });
    var singles = pool.filter(function (q) { return q.type === 'single'; });
    var multis = pool.filter(function (q) { return q.type === 'multi'; });
    var n = count === 'all' ? pool.length : Math.min(count, pool.length);
    var ratio = BANK.meta.single / (BANK.meta.single + BANK.meta.multi);
    var ns = Math.min(singles.length, Math.round(n * ratio));
    var nm = Math.min(multis.length, n - ns);
    while (ns + nm < n && (ns < singles.length || nm < multis.length)) {
      if (ns < singles.length) ns++; else nm++;
    }
    var picked = shuffle(shuffle(singles).slice(0, ns).concat(shuffle(multis).slice(0, nm)));
    state.exam = {
      ch: chId, qids: picked.map(function (q) { return q.id; }),
      ans: {}, locked: {}, idx: 0, startedAt: Date.now(),
      live: !!live, limitMs: minutes * 60000, endsAt: Date.now() + minutes * 60000, submitted: false
    };
    save(KEY.exam, state.exam);
    go('#/exam');
  }

  /* 错题组卷：把错题本里的题编成一份新卷 */
  function startWrongPaper(scope) {
    var w = load(KEY.wrong, {});
    var ids = Object.keys(w).filter(function (id) {
      return QMAP[id] && (scope === 'all' || QMAP[id].type === scope);
    });
    if (!ids.length) { toast('该范围没有可重做的错题'); return; }
    state.exam = {
      mode: 'wrong', scope: scope, ch: 'all',
      qids: shuffle(ids), ans: {}, locked: {}, idx: 0, startedAt: Date.now(),
      limitMs: 0, endsAt: 0, submitted: false
    };
    save(KEY.exam, state.exam);
    go('#/exam/wrong');
  }

  function renderExamQuiz() {
    clearInterval(timerId);
    var e = state.exam;
    if (!QMAP[e.qids[0]] || !e.qids.length) { state.exam = null; del(KEY.exam); renderExamConfig(); return; }
    var q = QMAP[e.qids[e.idx]];
    var isWrongPaper = e.mode === 'wrong';
    var instant = isWrongPaper || !!e.live;
    var locked = !!(instant && e.locked && e.locked[q.id]);
    var sel = e.ans[q.id] || [];

    var sheet = e.qids.map(function (id, i) {
      var answered = e.ans[id] && e.ans[id].length;
      var lk = instant && e.locked && e.locked[id];
      var cls = answered ? 'done' : '';
      if (lk) cls = isRight(QMAP[id], e.ans[id]) ? 'ok' : 'bad';
      return '<button type="button" class="' + cls + (i === e.idx ? ' cur' : '') +
        '" data-act="jump" data-i="' + i + '" aria-label="第' + (i + 1) + '题">' + (i + 1) + '</button>';
    }).join('');

    var answeredN = Object.keys(e.ans).filter(function (k) { return e.ans[k].length; }).length;
    var judgedN = instant ? Object.keys(e.locked || {}).length : 0;
    var scopeLabel = e.scope === 'single' ? '仅单选' : e.scope === 'multi' ? '仅多选' : '全部错题';

    view.innerHTML =
      '<div class="quiz-bar">' +
        (isWrongPaper
          ? '<button class="btn sm ghost" data-act="exit-wrong-paper">← 退出</button>' +
            '<span class="mono">错题重做 · ' + scopeLabel + '</span>'
          : '<span class="mono timer" id="exam-timer">--:--</span>') +
        '<span class="mono">' + (instant ? '已判 ' + judgedN : '已答 ' + answeredN) + ' / ' + e.qids.length + '</span>' +
        '<span class="spacer"></span>' +
        '<button class="btn sm" data-act="sheet">答题卡</button>' +
        '<button class="btn sm primary" data-act="submit-exam">交卷</button>' +
      '</div>' +
      renderQuestion(q, sel, locked) +
      (locked ? feedbackHtml(q, sel) : '') +
      '<div class="qfoot">' +
        '<button class="btn" data-act="prev"' + (e.idx === 0 ? ' disabled' : '') + '>上一题</button>' +
        '<span class="spacer"></span>' +
        (q.type === 'multi' && !locked
          ? (instant
            ? '<span class="hint">多选题：选全后点「提交本题」立即判分</span>' +
              '<button class="btn primary" data-act="submit-instant">提交本题</button>'
            : '<span class="hint">多选题：可多选，请全部选全</span>')
          : '') +
        '<button class="btn' + (instant ? '' : ' primary') + '" data-act="next">' + (e.idx === e.qids.length - 1 ? '最后一题' : '下一题') + '</button>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><div class="hint" style="margin-bottom:10px">答题卡' +
      (instant ? '（<span style="color:var(--ok)">绿</span> 已判对　<span style="color:var(--bad)">红</span> 已判错）' : '') + '</div>' +
      '<div class="sheet" id="exam-sheet">' + sheet + '</div></div>';

    if (isWrongPaper) return;
    tickTimer();
    timerId = setInterval(tickTimer, 500);
  }

  function tickTimer() {
    var e = state.exam;
    if (!e) return;
    var el = document.getElementById('exam-timer');
    var left = e.endsAt - Date.now();
    if (el) el.textContent = fmtClock(left) + ' 剩余';
    if (left <= 0) {
      clearInterval(timerId);
      submitExam(true);
    }
  }

  function submitExam(auto) {
    var e = state.exam;
    if (!e) return;
    clearInterval(timerId);
    var qids = e.qids;
    var right = 0, wrong = 0, blank = 0;
    var perCh = {};
    qids.forEach(function (id) {
      var q = QMAP[id];
      var sel = e.ans[id] || [];
      var pc = perCh[q.ch] || (perCh[q.ch] = { right: 0, total: 0 });
      pc.total++;
      if (!sel.length) { blank++; return; }
      var ok = isRight(q, sel);
      if (ok) { right++; pc.right++; } else { wrong++; }
      /* 已逐题判过的，交卷时不再重复计入统计 */
      var judged = e.locked && e.locked[q.id];
      if (!judged) recordResult(q, ok);
    });
    var n = qids.length;
    var score = n ? Math.round(right / n * 100) : 0;
    var usedMs = Date.now() - e.startedAt;
    if (e.limitMs) usedMs = Math.min(usedMs, e.limitMs);
    var rec = {
      at: Date.now(), score: score, total: n, right: right, wrong: wrong, blank: blank,
      ch: e.ch, usedMs: usedMs, auto: !!auto, mode: e.mode || 'exam', scope: e.scope || 'all',
      perCh: Object.keys(perCh).map(function (k) { return { ch: k, right: perCh[k].right, total: perCh[k].total }; })
    };
    if (rec.mode !== 'wrong') {
      var list = load(KEY.exams, []);
      list.unshift(rec);
      save(KEY.exams, list.slice(0, 20));
    } else {
      rec.left = wrongCount();
    }

    state.exam = null;
    del(KEY.exam);
    renderExamResult(rec);
  }

  function renderExamResult(rec) {
    var isWrongPaper = rec.mode === 'wrong';
    var pass = rec.score >= 60;
    var chRows = rec.perCh.filter(function (x) { return x.total > 0; }).map(function (x) {
      var pct = Math.round(x.right / x.total * 100);
      return '<div class="chart-row"><div class="lb">' + esc(chName(x.ch)) + '</div>' +
        '<div class="tr"><i style="width:' + pct + '%"></i></div>' +
        '<div class="vl">' + x.right + '/' + x.total + '</div></div>';
    }).join('');
    var used = Math.round(rec.usedMs / 1000);
    var head = isWrongPaper
      ? '<h1>错题重做结果</h1><p>已交卷　' + fmtTime(rec.at) + '</p>'
      : '<h1>考试结果</h1><p>' + (rec.auto ? '时间到，已自动交卷' : '已交卷') + '　' + fmtTime(rec.at) + '</p>';
    var verdict = isWrongPaper
      ? '<span class="verdict ' + (pass ? 'pass' : 'fail') + '">' + (rec.left === 0 ? '错题已清空' : '剩余错题 ' + rec.left + ' 题') + '</span>'
      : '<span class="verdict ' + (pass ? 'pass' : 'fail') + '">' + (pass ? '及格' : '未及格') + '</span>';

    view.innerHTML =
      '<div class="page-head"><div>' + head + '</div></div>' +
      '<div class="card"><div class="score-big"><b>' + rec.score + '</b><span>分</span>' + verdict + '</div>' +
        '<div class="grid c4" style="margin-top:18px">' +
          '<div class="stat"><div class="k">答对</div><div class="v">' + rec.right + '</div></div>' +
          '<div class="stat"><div class="k">答错</div><div class="v">' + rec.wrong + '</div></div>' +
          '<div class="stat"><div class="k">未作答</div><div class="v">' + rec.blank + '</div></div>' +
          '<div class="stat"><div class="k">用时</div><div class="v">' + Math.floor(used / 60) + '<small>分' + (used % 60) + '秒</small></div></div>' +
        '</div>' +
        (isWrongPaper
          ? '<div class="hint" style="margin-top:14px">本轮答对的 ' + rec.right + ' 题已移出错题本，答错或未答的仍保留，可继续组卷重做。</div>'
          : '') +
        '<div class="qfoot"><span class="spacer"></span>' +
        '<button class="btn" data-act="goto-wrong">查看错题本</button>' +
        (isWrongPaper && rec.left > 0
          ? '<button class="btn primary" data-act="wrong-redo-again">再组一套</button>'
          : '<button class="btn primary" data-act="exam-again">' + (isWrongPaper ? '返回考试' : '再来一套') + '</button>') +
        '</div></div>' +
      '<div class="card"><div class="hint" style="margin-bottom:14px">各章节作答情况</div>' +
        '<div class="chart">' + chRows + '</div></div>';
  }

  function examHistoryRows(limit) {
    var list = load(KEY.exams, []);
    if (!list.length) return '<div class="empty" style="padding:24px">还没有模考记录。</div>';
    return '<div class="list" style="margin-top:12px">' + list.slice(0, limit || 20).map(function (r) {
      return '<div class="chap-row" style="cursor:default">' +
        '<div class="idx" style="background:' + (r.score >= 60 ? 'var(--ok-soft)' : 'var(--bad-soft)') + ';color:' + (r.score >= 60 ? 'var(--ok)' : 'var(--bad)') + '">' + r.score + '</div>' +
        '<div><div class="nm">' + fmtTime(r.at) + '</div>' +
        '<div class="sub">' + (r.ch === 'all' ? '全部章节' : esc(shortCh(r.ch))) + ' · ' + r.total + ' 题 · 对 ' + r.right + ' 错 ' + r.wrong + ' 空 ' + r.blank + '</div></div>' +
        '<div class="go">' + (r.auto ? '自动交卷' : '手动交卷') + '</div></div>';
    }).join('') + '</div>';
  }

  /* ---------------- 错题本 ---------------- */
  function renderWrong() {
    var wrong = load(KEY.wrong, {});
    var ids = Object.keys(wrong);
    if (!ids.length) {
      view.innerHTML = '<div class="page-head"><div><h1>错题本</h1><p>答错的题会自动收录，重做答对后自动移除。</p></div></div>' +
        '<div class="card"><div class="empty"><b>错题本是空的</b>去<a href="#/practice" style="color:var(--acc)">章节练习</a>或<a href="#/exam" style="color:var(--acc)">模拟考试</a>开始答题吧。</div></div>';
      return;
    }
    var list = ids.map(function (id) { return QMAP[id]; }).filter(Boolean);
    var rows = list.map(function (q) {
      return '<div class="card" style="background:var(--card-2)">' +
        '<div class="qhead"><span class="pill ' + q.type + '">' + (q.type === 'single' ? '单选' : '多选') + '</span>' +
        '<span class="no">' + esc(shortCh(q.ch)) + ' 第 ' + q.no + ' 题</span>' +
        '<span class="spacer" style="flex:1"></span>' +
        '<span>误答 ' + (wrong[q.id].n || 1) + ' 次</span></div>' +
        '<div class="stem" style="font-size:15.5px">' + esc(q.stem) + '</div>' +
        '<div class="hint" style="margin-bottom:12px">正确答案：<b style="color:var(--ok)">' + q.answer.split('').join('、') + '</b></div>' +
        '<div class="grid c2">' + Object.keys(q.opts).map(function (k) {
          var good = q.answer.indexOf(k) > -1;
          return '<div class="hint" style="' + (good ? 'color:var(--ok)' : '') + '">' + k + '．' + esc(q.opts[k]) + '</div>';
        }).join('') + '</div>' +
        '<div class="qfoot"><span class="spacer"></span>' +
        '<button class="btn sm" data-act="wrong-remove" data-id="' + q.id + '">已掌握，移除</button>' +
        '<button class="btn sm primary" data-act="wrong-redo" data-id="' + q.id + '">重做本题</button></div>' +
        '</div>';
    }).join('');
    var rp = load(KEY.exam, null);
    var canResume = rp && rp.mode === 'wrong' && rp.qids && rp.qids.length && !rp.submitted;
    view.innerHTML = '<div class="page-head"><div><h1>错题本</h1><p>共 ' + list.length + ' 题 · 可整卷重做，答对自动移出</p></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      (canResume ? '<button class="btn" data-act="resume-wrong-paper">继续重做（第 ' + (rp.idx + 1) + '/' + rp.qids.length + ' 题）</button>' : '') +
      '<button class="btn" data-act="wrong-clear">清空错题本</button>' +
      '<button class="btn primary" data-act="wrong-redo-all">错题组卷重做</button></div></div>' +
      '<div class="list">' + rows + '</div>';
  }

  /* ---------------- 成绩统计 ---------------- */
  function renderStats() {
    var stats = load(KEY.qstats, {});
    var exams = load(KEY.exams, []);
    var qids = Object.keys(stats);
    var att = 0, cor = 0;
    qids.forEach(function (k) { att += stats[k].a; cor += stats[k].c; });
    var acc = att ? Math.round(cor / att * 100) : 0;
    var avg = exams.length ? Math.round(exams.reduce(function (s, e) { return s + e.score; }, 0) / exams.length) : null;
    var best = exams.length ? Math.max.apply(null, exams.map(function (e) { return e.score; })) : null;
    var passN = exams.filter(function (e) { return e.score >= 60; }).length;

    view.innerHTML =
      '<div class="page-head"><div><h1>成绩统计</h1><p>数据保存在本机浏览器，关闭页面不会丢失。</p></div>' +
      '<button class="btn" data-act="reset-all">清空所有记录</button></div>' +
      '<div class="grid c4">' +
        '<div class="stat"><div class="k">已练题目</div><div class="v">' + qids.length + '<small>/ ' + QS.length + '</small></div></div>' +
        '<div class="stat"><div class="k">累计正确率</div><div class="v">' + (att ? acc + '<small>%</small>' : '—') + '</div></div>' +
        '<div class="stat"><div class="k">模考平均分</div><div class="v">' + (avg === null ? '—' : avg) + '</div></div>' +
        '<div class="stat"><div class="k">及格次数</div><div class="v">' + passN + '<small>/ ' + exams.length + '</small></div></div>' +
      '</div>' +
      '<div class="card"><div class="hint" style="margin-bottom:14px">按章节正确率（基于每次作答累计）　已背 <b style="color:var(--ok)">' + masteredCount() + '</b>/' + QS.length + '</div>' +
        '<div class="chart">' + chapterChartRows() + '</div></div>' +
      '<div class="card"><div class="hint" style="margin-bottom:6px">模考记录' + (best === null ? '' : '（最高 ' + best + ' 分）') + '</div>' +
        examHistoryRows(20) + '</div>';
  }

  /* ---------------- 事件 ---------------- */
  view.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');

    if (act === 'goto-practice') { go('#/practice'); return; }
    if (act === 'goto-recite') { go('#/recite'); return; }
    if (act === 'goto-exam') { go('#/exam'); return; }
    if (act === 'goto-wrong') { go('#/wrong'); return; }
    if (act === 'chap') { state.prac = null; del(KEY.prac); startPractice(t.getAttribute('data-id'), 'all'); return; }

    /* --- 背题 --- */
    if (act === 'start-chapter') {
      startRecite([t.getAttribute('data-id')],
        document.getElementById('r-type').value,
        document.getElementById('r-order').value);
      return;
    }
    if (act === 'start-all-chapters') {
      startRecite(CH.map(function (c) { return c.id; }),
        document.getElementById('r-type').value,
        document.getElementById('r-order').value);
      return;
    }
    if (act === 'resume-recite') {
      state.recite = load(KEY.recite, null);
      state.reciteViewing = true;
      renderRecite();
      return;
    }
    if (act === 'exit-recite') { state.reciteViewing = false; go('#/recite'); return; }
    if (act === 'recite-toggle') {
      state.recite.revealed = !state.recite.revealed;
      save(KEY.recite, state.recite);
      renderReciteCard();
      return;
    }
    if (act === 'recite-master') { toggleMastered(); return; }
    if (act === 'recite-restart') {
      var r = state.recite;
      var allCh = CH.map(function (c) { return c.id; });
      startRecite(r.chs && r.chs.length ? r.chs : allCh, r.type, r.order);
      return;
    }

    /* --- 练习 --- */
    if (act === 'start-pre5') {
      state.prac = null; del(KEY.prac);
      startPractice('pre5', 'all');
      return;
    }
    if (act === 'start-practice') {
      var ch = document.getElementById('p-ch').value;
      var type = document.getElementById('p-type').value;
      var order = document.getElementById('p-order').value;
      startPractice(ch, type);
      if (order === 'rand' && state.prac) {
        state.prac.qids = shuffle(state.prac.qids);
        save(KEY.prac, state.prac);
        render();
      }
      return;
    }
    if (act === 'resume-practice') {
      state.pracViewing = true;
      renderPractice();
      return;
    }
    if (act === 'exit-practice') {
      state.pracViewing = false;
      go('#/practice');
      return;
    }
    if (act === 'practice-again') {
      var c = state.prac.ch, tp = state.prac.type;
      state.prac = null; del(KEY.prac);
      startPractice(c, tp);
      return;
    }
    if (act === 'opt') { answerOption(t.getAttribute('data-k')); return; }
    if (act === 'submit-multi') { lockPracticeCurrent(); return; }
    if (act === 'prev') { step(-1); return; }
    if (act === 'next') { step(1); return; }

    /* --- 考试 --- */
    if (act === 'start-exam') {
      var ech = document.getElementById('e-ch').value;
      var ec = document.getElementById('e-count').value;
      var et = document.getElementById('e-time').value;
      var elv = document.getElementById('e-live').value === '1';
      startExam(ech, ec === 'all' ? 'all' : parseInt(ec, 10), parseInt(et, 10), elv);
      return;
    }
    if (act === 'sheet') {
      var s = document.getElementById('exam-sheet');
      s.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (act === 'submit-exam') {
      var e = state.exam;
      var blank = e.qids.filter(function (id) { return !(e.ans[id] && e.ans[id].length); }).length;
      var tail = e.mode === 'wrong'
        ? '交卷后答对的题将移出错题本，答错或未答的继续保留。'
        : '交卷后不可修改。';
      modal('确认交卷', '共 ' + e.qids.length + ' 题，未作答 <b>' + blank + '</b> 题。' + tail, [
        { text: '继续答题' },
        { text: '确认交卷', primary: true, onClick: function () { submitExam(false); } }
      ]);
      return;
    }
    if (act === 'jump') {
      var i = parseInt(t.getAttribute('data-i'), 10);
      if (!isNaN(i)) { state.exam.idx = i; save(KEY.exam, state.exam); renderExamQuiz(); window.scrollTo(0, 0); }
      return;
    }
    if (act === 'exam-again') {
      modal('再来一套', '将清空当前结果并重新抽题组卷。', [
        { text: '取消' },
        { text: '开始新考试', primary: true, onClick: function () { go('#/exam'); renderExamConfig(); } }
      ]);
      return;
    }

    /* --- 错题本 --- */
    if (act === 'wrong-redo-all') {
      var mw = load(KEY.wrong, {});
      var wids = Object.keys(mw).filter(function (id) { return QMAP[id]; });
      if (!wids.length) { toast('错题本里没有可重做的题'); return; }
      var ns = wids.filter(function (id) { return QMAP[id].type === 'single'; }).length;
      var nm = wids.length - ns;
      var btns = [{ text: '取消' }];
      if (ns) btns.push({ text: '仅单选（' + ns + '）', onClick: function () { startWrongPaper('single'); } });
      if (nm) btns.push({ text: '仅多选（' + nm + '）', onClick: function () { startWrongPaper('multi'); } });
      btns.push({ text: '全部 ' + wids.length + ' 题', primary: true, onClick: function () { startWrongPaper('all'); } });
      modal('错题组卷重做',
        '将把错题本中的 <b>' + wids.length + '</b> 题编成一份新卷（单选 ' + ns + ' · 多选 ' + nm + '），不限时；交卷后答对的题自动移出错题本。',
        btns);
      return;
    }
    if (act === 'submit-instant') { judgeInstant(); return; }
    if (act === 'wrong-redo-again') { startWrongPaper('all'); return; }
    if (act === 'resume-wrong-paper') { go('#/exam/wrong'); return; }
    if (act === 'exit-wrong-paper') {
      modal('退出错题重做', '当前作答进度会保留，可稍后从错题本继续。', [
        { text: '继续作答' },
        { text: '退出', primary: true, onClick: function () { go('#/wrong'); } }
      ]);
      return;
    }
    if (act === 'wrong-remove') {
      var w = load(KEY.wrong, {});
      delete w[t.getAttribute('data-id')];
      save(KEY.wrong, w);
      render();
      toast('已移出错题本');
      return;
    }
    if (act === 'wrong-redo') {
      var id = t.getAttribute('data-id');
      state.prac = { ch: QMAP[id].ch, type: QMAP[id].type, qids: [id], ans: {}, idx: 0, done: false, startedAt: Date.now() };
      save(KEY.prac, state.prac);
      go('#/practice');
      return;
    }
    if (act === 'wrong-clear') {
      modal('清空错题本', '将移除全部错题记录，此操作不可撤销。', [
        { text: '取消' },
        { text: '确认清空', primary: true, onClick: function () { save(KEY.wrong, {}); paintNavCounts(); render(); toast('错题本已清空'); } }
      ]);
      return;
    }

    /* --- 统计 --- */
    if (act === 'reset-all') {
      modal('清空所有记录', '将删除练习进度、错题本与模考历史，此操作不可撤销。', [
        { text: '取消' },
        { text: '确认清空', primary: true, onClick: function () {
          del(KEY.qstats); del(KEY.wrong); del(KEY.exams); del(KEY.prac); del(KEY.exam);
          del(KEY.recite); del(KEY.mastered);
          state.prac = state.exam = state.recite = null;
          paintNavCounts(); render(); toast('记录已清空');
        } }
      ]);
      return;
    }
  });

  function currentRoute() {
    return (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
  }

  function answerOption(k) {
    var rt = currentRoute();
    /* 练习模式答题 */
    if (rt === 'practice' && state.prac && !state.prac.done) {
      var p = state.prac;
      var q = QMAP[p.qids[p.idx]];
      if (p.locked && p.locked[q.id]) return;
      var sel = (p.ans[q.id] || []).slice();
      if (q.type === 'single') {
        sel = [k];
      } else {
        var at = sel.indexOf(k);
        if (at > -1) sel.splice(at, 1); else sel.push(k);
      }
      p.ans[q.id] = sel;
      save(KEY.prac, p);
      if (q.type === 'single') { lockPracticeCurrent(); }
      else { renderPracticeQuiz(); }
      return;
    }
    /* 考试模式答题 */
    if (rt === 'exam' && state.exam) {
      var e = state.exam;
      var qq = QMAP[e.qids[e.idx]];
      /* 错题卷 / 即时反馈模考：答完当题立即判分 */
      if (e.mode === 'wrong' || e.live) {
        if (e.locked && e.locked[qq.id]) return;
        var wsel = (e.ans[qq.id] || []).slice();
        if (qq.type === 'single') {
          wsel = [k];
        } else {
          var at3 = wsel.indexOf(k);
          if (at3 > -1) wsel.splice(at3, 1); else wsel.push(k);
        }
        e.ans[qq.id] = wsel;
        save(KEY.exam, e);
        if (qq.type === 'single') { judgeInstant(); return; }
        renderExamQuiz();
        return;
      }
      var s = (e.ans[qq.id] || []).slice();
      if (qq.type === 'single') {
        s = (s[0] === k && s.length === 1) ? [] : [k];
      } else {
        var at2 = s.indexOf(k);
        if (at2 > -1) s.splice(at2, 1); else s.push(k);
      }
      e.ans[qq.id] = s;
      save(KEY.exam, e);
      renderExamQuiz();
    }
  }

  function lockPracticeCurrent() {
    var p = state.prac;
    var q = QMAP[p.qids[p.idx]];
    var sel = p.ans[q.id] || [];
    if (!sel.length) { toast('请先选择答案'); return; }
    if (q.type === 'multi' && sel.length < 2) {
      modal('确认提交', '多选题通常有两个及以上正确项，当前只选了 1 项。', [
        { text: '继续选择' },
        { text: '仍然提交', primary: true, onClick: function () { doLock(); } }
      ]);
      return;
    }
    doLock();

    function doLock() {
      p.locked = p.locked || {};
      if (p.locked[q.id]) return;
      p.locked[q.id] = true;
      save(KEY.prac, p);
      recordResult(q, isRight(q, sel));
      renderPracticeQuiz();
    }
  }

  /* 即时判分：错题卷与开启「立即显示答案」的模考共用 */
  function judgeInstant() {
    var e = state.exam;
    if (!e) return;
    var q = QMAP[e.qids[e.idx]];
    var sel = e.ans[q.id] || [];
    if (!sel.length) { toast('请先选择答案'); return; }
    e.locked = e.locked || {};
    if (e.locked[q.id]) return;
    e.locked[q.id] = true;
    save(KEY.exam, e);
    recordResult(q, isRight(q, sel));
    renderExamQuiz();
  }

  function step(d) {
    var rt = currentRoute();
    if (rt === 'recite' && state.recite) {
      var r = state.recite;
      if (r.done) return;
      if (d > 0 && r.idx === r.qids.length - 1) {
        r.done = true; save(KEY.recite, r); renderReciteDone(); return;
      }
      r.idx = Math.max(0, Math.min(r.qids.length - 1, r.idx + d));
      save(KEY.recite, r); renderReciteCard(); return;
    }
    if (rt === 'practice' && state.prac && !state.prac.done) {
      var p = state.prac;
      if (d > 0 && p.idx === p.qids.length - 1) {
        p.done = true; save(KEY.prac, p); renderPracticeQuiz(); return;
      }
      p.idx = Math.max(0, Math.min(p.qids.length - 1, p.idx + d));
      save(KEY.prac, p); renderPracticeQuiz(); return;
    }
    if (rt === 'exam' && state.exam) {
      var e = state.exam;
      e.idx = Math.max(0, Math.min(e.qids.length - 1, e.idx + d));
      save(KEY.exam, e); renderExamQuiz();
    }
  }

  /* ---------------- 主题 ---------------- */
  function initTheme() {
    var t = load(KEY.theme, 'dark');
    document.documentElement.setAttribute('data-theme', t);
    document.getElementById('theme-label').textContent = t === 'dark' ? '切换浅色' : '切换深色';
  }
  document.getElementById('theme-btn').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', cur);
    save(KEY.theme, cur);
    document.getElementById('theme-label').textContent = cur === 'dark' ? '切换浅色' : '切换深色';
  });

  maskEl.addEventListener('click', function (ev) { if (ev.target === maskEl) closeModal(); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closeModal(); return; }
    if (!maskEl.hidden) return;
    if (currentRoute() !== 'recite' || !state.recite || state.recite.done) return;
    var tag = (ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); step(-1); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); step(1); }
    else if (ev.key === ' ') {
      ev.preventDefault();
      state.recite.revealed = !state.recite.revealed;
      save(KEY.recite, state.recite);
      renderReciteCard();
    } else if (ev.key === 'm' || ev.key === 'M') { toggleMastered(); }
  });

  window.addEventListener('hashchange', render);

  /* 卡片跟随指针的柔光（仅精确指针设备） */
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('.card, .stat, .chap-row, .interest-card') : null;
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  initTheme();
  paintNavCounts();
  render();
})();
