/* 新题库 · 重制前端
   数据来源：window.NEW_BANK（data/newbank.js） */
(function () {
  'use strict';

  var D = window.NEW_BANK;
  var B = D.bank;
  var TYPES = ['single', 'judge', 'correction', 'design'];
  var META = {
    single:     { name: '单选题', desc: '点选项立即判定，错题顺带看解析' },
    judge:      { name: '判断题', desc: '对错二选一，专治概念边界' },
    correction: { name: '改错题', desc: '按 FOUND 标记改程序，附参考实现' },
    design:     { name: '设计题', desc: '补全函数，附测试用例与期望输出' }
  };
  var SUBJECTIVE = { correction: 1, design: 1 };

  /* ---------- 状态 ---------- */
  var KEY = 'xtiku_v2_state';
  var TKEY = 'xtiku_v2_theme';
  var S = load();

  function load() {
    var base = { bank: {}, papers: {} };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      base.bank = raw.bank || {};
      base.papers = raw.papers || {};
    } catch (e) {}
    return base;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  var theme = localStorage.getItem(TKEY) === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function findQ(type, uid) {
    var arr = B[type] || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].uid === uid) return arr[i];
    return null;
  }
  function totalOf(type) { return (B[type] || []).length; }
  function donOf(type) {
    return (B[type] || []).filter(function (q) { return S.bank[q.uid]; }).length;
  }
  function rightOf(type) {
    return (B[type] || []).filter(function (q) {
      var r = S.bank[q.uid];
      return r && r.ok;
    }).length;
  }
  function paperByNo(no) {
    for (var i = 0; i < D.sets.length; i++) if (D.sets[i].no === no) return D.sets[i];
    return null;
  }
  function paperItems(p) {
    var list = [];
    p.groups.forEach(function (g) {
      g.items.forEach(function (it) { list.push({ q: it, group: g }); });
    });
    return list;
  }
  function objectiveTotal(p) {
    var n = 0;
    p.groups.forEach(function (g) { if (!SUBJECTIVE[g.type]) n += g.items.length; });
    return n;
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || '已复制'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      ok ? done() : toast('复制失败，请手动选中');
    }
  }

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean).map(function (p) { return decodeURIComponent(p); });
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'bank' && TYPES.indexOf(parts[1]) >= 0) return { name: 'bank', type: parts[1] };
    if (parts[0] === 'papers') return { name: 'papers' };
    if (parts[0] === 'paper' && parts[1]) return { name: 'paper', no: parts[1] };
    return { name: 'home' };
  }

  /* ---------- 渲染入口 ---------- */
  var ui = { type: 'single', idx: 0, filter: 'all' };
  var view = document.getElementById('view');

  function render() {
    var r = route();
    if (r.name === 'bank') {
      if (ui.type !== r.type) { ui.type = r.type; ui.idx = 0; ui.filter = 'all'; }
      view.innerHTML = renderBank(r.type);
    } else if (r.name === 'papers') {
      view.innerHTML = renderPapers();
    } else if (r.name === 'paper') {
      var p = paperByNo(r.no);
      view.innerHTML = p ? renderPaper(p) : '<div class="empty">没有这一套。</div>';
    } else {
      view.innerHTML = renderHome();
    }
    markNav(r);
    window.scrollTo(0, 0);
  }

  function markNav(r) {
    var items = document.querySelectorAll('.nav-item');
    for (var i = 0; i < items.length; i++) {
      var href = items[i].getAttribute('href') || '';
      var hit = r.name === 'home' ? href === '#/'
        : r.name === 'bank' ? href === '#/bank/' + r.type
        : r.name === 'papers' ? href === '#/papers'
        : href === '#/papers';
      items[i].classList.toggle('active', hit);
    }
    document.getElementById('n-single').textContent = totalOf('single');
    document.getElementById('n-judge').textContent = totalOf('judge');
    document.getElementById('n-correction').textContent = totalOf('correction');
    document.getElementById('n-design').textContent = totalOf('design');
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    var cards = TYPES.map(function (t) {
      var total = totalOf(t), done = donOf(t), right = rightOf(t);
      var pct = total ? Math.round(done / total * 100) : 0;
      var tail = SUBJECTIVE[t]
        ? '已标记 ' + done + ' 题'
        : '已做 ' + done + ' 题 · 对 ' + right;
      return '<a class="type-card" href="#/bank/' + t + '">' +
        '<div class="tc-top"><span class="tc-name">' + META[t].name + '</span>' +
        '<span class="tc-count">' + done + '/' + total + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="tc-desc">' + META[t].desc + '</div>' +
        '<div class="tc-desc" style="margin-top:2px;font-family:var(--mono);font-size:11.5px">' + tail + '</div>' +
        '</a>';
    }).join('');

    var papers = D.sets.map(function (p) {
      var st = S.papers[p.no] || {};
      var items = paperItems(p);
      var ansN = items.filter(function (x) { return st.ans && st.ans[x.q.uid]; }).length;
      var codeN = items.filter(function (x) { return st.code && st.code[x.q.uid]; }).length;
      var filled = ansN + codeN;
      var tag = st.sub
        ? '<span class="tag ok">已交卷 ' + st.score + '/' + st.total + '</span>'
        : filled ? '<span class="tag warn">进行中</span>' : '';
      return '<a class="paper-card" href="#/paper/' + encodeURIComponent(p.no) + '">' +
        '<div class="pc-no">SET ' + p.no + '</div>' +
        '<div class="pc-title">' + p.title + tag + '</div>' +
        '<div class="pc-meta">' + filled + ' / ' + items.length + ' 题</div>' +
        '<div class="bar"><i style="width:' + Math.round(filled / items.length * 100) + '%"></i></div>' +
        '</a>';
    }).join('');

    return '<div class="eyebrow">C 语言 · 学校新题库</div>' +
      '<h1 class="title">先把题刷会，再去写卷子。</h1>' +
      '<p class="subtitle">题库按题型拆开，重复题只留一道；套卷保留完整 20 套，做完最后一起批改。全部进度存在本机。</p>' +
      '<div class="grid-types">' + cards + '</div>' +
      '<div class="notice"><b>说明</b><span>第 16 套单选第 4 题照片缺失，该套为 27 题；其余 19 套为 28 题。</span></div>' +
      '<div class="section-head"><h2>模拟套卷</h2><span>' + D.sets.length + ' 套 · 每套 28 题</span></div>' +
      '<div class="grid-papers">' + papers + '</div>';
  }

  /* ---------- 套卷列表 ---------- */
  function renderPapers() {
    var rows = D.sets.map(function (p) {
      var st = S.papers[p.no] || {};
      var items = paperItems(p);
      var filled = items.filter(function (x) {
        return (st.ans && st.ans[x.q.uid]) || (st.code && st.code[x.q.uid]);
      }).length;
      return '<a class="paper-card" href="#/paper/' + encodeURIComponent(p.no) + '">' +
        '<div class="pc-no">SET ' + p.no + ' · ' + items.length + ' 题</div>' +
        '<div class="pc-title">' + p.title +
        (st.sub ? '<span class="tag ok">' + st.score + '/' + st.total + '</span>' : '') + '</div>' +
        '<div class="pc-meta">已填 ' + filled + ' 题</div>' +
        '<div class="bar"><i style="width:' + Math.round(filled / items.length * 100) + '%"></i></div>' +
        '</a>';
    }).join('');
    return '<div class="page-head"><div>' +
      '<div class="eyebrow">整卷模拟</div><h1>模拟套卷</h1>' +
      '<div class="ph-sub">20 套 · 单选 10 + 判断 10 + 改错 4 + 设计 4</div></div></div>' +
      '<div class="notice"><b>说明</b><span>客观题在交卷后统一批改；改错与设计题交卷后开放参考答案与测试点。</span></div>' +
      '<div class="section-head"><h2>全部套卷</h2><span>进度自动保存</span></div>' +
      '<div class="grid-papers">' + rows + '</div>';
  }

  /* ---------- 题库练习 ---------- */
  function renderBank(type) {
    var all = B[type];
    var list = all.filter(function (q) {
      var r = S.bank[q.uid];
      if (ui.filter === 'todo') return !r;
      if (ui.filter === 'wrong') return r && r.ok === false;
      return true;
    });
    if (!list.length) {
      return head('返回总览', META[type].name, chips(type) +
        '<div class="empty">这个筛选下没有题目，换一个看看。</div>');
    }
    if (ui.idx >= list.length) ui.idx = list.length - 1;
    var q = list[ui.idx];
    if (type === 'design') return renderOJ(list, q);

    var map = list.map(function (item, i) {
      var r = S.bank[item.uid];
      var cls = 'qbtn';
      if (r) cls += r.ok === false ? ' wrong' : ' done';
      if (i === ui.idx) cls += ' now';
      return '<button class="' + cls + '" data-act="goto-q" data-idx="' + i + '">' +
        (item.no || (all.indexOf(item) + 1)) + '</button>';
    }).join('');

    return head('返回总览', META[type].name, chips(type)) +
      '<div class="practice">' +
        '<div class="qmap"><div class="qmap-head"><span>题号</span><span>' + (ui.idx + 1) + '/' + list.length + '</span></div>' +
          '<div class="qmap-grid">' + map + '</div>' +
          '<div class="qmap-legend"><span><i style="background:var(--accent)"></i>当前</span>' +
          '<span><i style="background:var(--accent-soft)"></i>已做</span>' +
          '<span><i style="background:var(--red-soft)"></i>做错</span></div>' +
        '</div>' +
        '<div>' + qCardPractice(q, type) +
          '<div class="qfoot">' +
            '<button class="btn btn-sm" data-act="prev-q"' + (ui.idx === 0 ? ' disabled' : '') + '>← 上一题</button>' +
            '<span class="idx">' + (q.no || '') + ' · ' + META[type].name + '</span>' +
            '<button class="btn btn-sm" data-act="next-q"' + (ui.idx >= list.length - 1 ? ' disabled' : '') + '>下一题 →</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 设计题：OJ 分栏作答 ---------- */
  function renderOJ(list, q) {
    var rec = S.bank[q.uid] || {};
    var map = list.map(function (item, i) {
      var r = S.bank[item.uid];
      var cls = 'qbtn';
      if (r) cls += r.ok === false ? ' wrong' : ' done';
      if (i === ui.idx) cls += ' now';
      return '<button class="' + cls + '" data-act="goto-q" data-idx="' + i + '">' + (i + 1) + '</button>';
    }).join('');

    return head('返回总览', META.design.name, chips('design')) +
      '<div class="oj">' +
        '<div class="oj-map"><div class="oj-map-in">' + map + '</div></div>' +
        '<div class="oj-body">' +
          '<section class="oj-left">' + ojStatement(q, rec) + '</section>' +
          '<section class="oj-right">' + ojWorkbench(q, rec) + '</section>' +
        '</div>' +
        '<div class="qfoot">' +
          '<button class="btn btn-sm" data-act="prev-q"' + (ui.idx === 0 ? ' disabled' : '') + '>← 上一题</button>' +
          '<span class="idx">' + esc(q.title ? q.title.replace(/（[^）]*）/g, '') : '设计题') +
            ' · ' + (ui.idx + 1) + '/' + list.length + '</span>' +
          '<button class="btn btn-sm" data-act="next-q"' + (ui.idx >= list.length - 1 ? ' disabled' : '') + '>下一题 →</button>' +
        '</div>' +
      '</div>';
  }

  function ojStatement(q, rec) {
    var sets = (q.sets || []).length
      ? '<span class="qset">出现于 ' + q.sets.slice(0, 4).join('、') +
        (q.sets.length > 4 ? ' 等 ' + q.sets.length + ' 套' : '') + '</span>' : '';
    var h = '<div class="qhead">' +
      '<span class="qno">' + esc(q.title ? q.title.replace(/（[^）]*）/g, '') : '设计题') + '</span>' +
      '<span class="qtag">设计题</span>' + sets + '</div>' +
      '<div class="stem">' + q.body + '</div>';

    h += '<div class="oj-actions">' +
      '<button class="btn btn-sm" data-act="toggle-ref" data-uid="' + q.uid + '">' +
      (rec.showRef ? '收起参考答案' : '查看参考答案') + '</button>' +
      '<button class="btn btn-sm ' + (rec.done ? 'primary' : '') + '" data-act="mark-done" data-uid="' + q.uid + '">' +
      (rec.done ? '已标记完成 ✓' : '标记完成') + '</button></div>';
    if (rec.showRef) {
      h += '<div class="explain"><span class="lb">参考答案</span>' + (q.answer || '暂无参考答案') + '</div>';
    }
    h += testsBox(q);
    return h;
  }

  function ojWorkbench(q, rec) {
    runtimeQ[q.uid] = q;
    var code = rec.code != null ? rec.code : (q.template || '');
    var lines = code.split('\n').length;
    var nums = [];
    for (var i = 1; i <= lines; i++) nums.push(i);

    return '<div class="oj-tool">' +
        '<span class="file">design.c</span>' +
        '<button class="btn btn-sm ghost" data-act="reset-code" data-scope="bank" data-uid="' + q.uid + '">恢复模板</button>' +
        '<button class="btn btn-sm ghost" data-act="copy-code" data-scope="bank" data-uid="' + q.uid + '">复制代码</button>' +
        '<span class="oj-kbd">Ctrl + Enter 运行</span>' +
      '</div>' +
      '<div class="oj-editor">' +
        '<div class="oj-gutter">' + nums.join('\n') + '</div>' +
        '<textarea class="oj-code" spellcheck="false" data-act="code" data-scope="bank" data-uid="' +
          q.uid + '" placeholder="在这里写代码…">' + esc(code) + '</textarea>' +
      '</div>' +
      judgePanel(q);
  }

  function head(backTxt, title, extra) {
    return '<div class="page-head"><div>' +
      '<a class="back" href="#/">← ' + backTxt + '</a>' +
      '<h1 style="margin-top:10px">' + title + '</h1>' +
      '<div class="ph-sub">' + totalOf(ui.type) + ' 题 · 已做 ' + donOf(ui.type) + ' 题</div>' +
      '</div><div class="ph-right">' + (extra || '') + '</div></div>';
  }

  function chips(type) {
    var all = B[type];
    var nAll = all.length;
    var nTodo = all.filter(function (q) { return !S.bank[q.uid]; }).length;
    var nWrong = all.filter(function (q) { var r = S.bank[q.uid]; return r && r.ok === false; }).length;
    var def = [['all', '全部', nAll], ['todo', '未做', nTodo], ['wrong', '做错', nWrong]];
    return '<div class="filters">' + def.map(function (d) {
      return '<button class="chip ' + (ui.filter === d[0] ? 'on' : '') + '" data-act="filter" data-f="' + d[0] + '">' +
        d[1] + ' ' + d[2] + '</button>';
    }).join('') + '</div>';
  }

  function qHead(q, type, extraRight) {
    var label;
    if (q.no) label = '第 ' + q.no + ' 题';
    else if (q.title) label = q.title.replace(/（[^）]*）/g, '');
    else label = '第 ' + (B[type].indexOf(q) + 1) + ' 题';
    var sets = (q.sets || []).length
      ? '<span class="qset">出现于 ' + q.sets.slice(0, 4).join('、') + (q.sets.length > 4 ? ' 等 ' + q.sets.length + ' 套' : '') + '</span>'
      : '';
    return '<div class="qhead">' +
      '<span class="qno">' + esc(label) + '</span>' +
      '<span class="qtag">' + META[type].name + '</span>' +
      (extraRight || '') + sets + '</div>';
  }

  /* 练习模式题目卡 */
  function qCardPractice(q, type) {
    var rec = S.bank[q.uid];
    var h = '<div class="qcard">' + qHead(q, type);

    if (type === 'single') {
      h += '<div class="stem">' + q.stem + '</div>';
      h += '<div class="opts">' + q.options.map(function (o) {
        var cls = 'opt';
        if (rec && rec.pick === o.key) cls += rec.ok ? ' right' : ' wrong';
        if (rec && !rec.ok && o.key === q.answer) cls += ' right';
        return '<button class="' + cls + '" data-act="pick" data-key="' + esc(o.key) + '">' +
          '<span class="k">' + esc(o.key) + '</span><span>' + o.text + '</span></button>';
      }).join('') + '</div>';
    } else if (type === 'judge') {
      h += '<div class="stem">' + q.stem + '</div>';
      h += '<div class="opts judge">' + ['正确', '错误'].map(function (v) {
        var cls = 'opt';
        if (rec && rec.pick === v) cls += rec.ok ? ' right' : ' wrong';
        if (rec && !rec.ok && v === q.answer) cls += ' right';
        return '<button class="' + cls + '" data-act="pick" data-key="' + v + '"><span>' + v + '</span></button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="stem">' + q.body + '</div>' + subjectArea(q, 'bank', rec);
    }

    if (rec && !SUBJECTIVE[type]) {
      h += '<div class="verdict ' + (rec.ok ? 'right' : 'wrong') + '">' +
        '<span class="mark">' + (rec.ok ? '✓' : '✕') + '</span>' +
        (rec.ok ? '回答正确' : '回答错误，正确答案：' + esc(q.answer)) + '</div>';
      h += explainBox(q);
    }
    return h + '</div>';
  }

  /* ---------- 在线评测（设计题） ---------- */
  var runtimeQ = {};
  var JUDGE = {
    endpoint: 'https://wandbox.org/api/compile.json',
    compiler: 'gcc-13.2.0-c',
    timeout: 35000
  };

  function prepareSource(code) {
    return String(code || '').replace(
      /^[ \t]*#include[ \t]*<conio\.h>[ \t]*$/gm,
      '/* conio.h 在在线评测（Linux/gcc）里不存在，已自动移除 */'
    );
  }

  /* ---- 自动把 main 里写死的实参改成从标准输入读入 ----
     printf("%f ", fun(0.3, 10))  →  先 scanf 读 _p1/_p2，再 printf("%f ", fun(_p1, _p2))
     只处理「实参全是数字字面量」的调用，标准库函数一律跳过。 */
  var AUTO = { param: localStorage.getItem('xtiku_auto_param') !== '0' };
  var STD_FUNCS = ['printf', 'scanf', 'sscanf', 'sprintf', 'puts', 'putchar', 'gets', 'fgets',
    'fopen', 'fclose', 'fprintf', 'fscanf', 'malloc', 'calloc', 'free', 'strlen', 'strcpy',
    'strcmp', 'strcat', 'system', 'pow', 'sqrt', 'fabs', 'exp', 'log', 'sin', 'cos', 'tan',
    'exit', 'return', 'if', 'while', 'for', 'switch', 'sizeof', 'atoi', 'atof', 'rand',
    'srand', 'time', 'abs', 'main'];

  function matchBrace(code, openIdx) {
    var depth = 0;
    for (var i = openIdx; i < code.length; i++) {
      var c = code[i];
      if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) return i; }
    }
    return -1;
  }

  function autoParamReplace(code) {
    var m = /(?:void|int)\s+main\s*\([^)]*\)\s*\{/.exec(code);
    if (!m) return { code: code, count: 0 };
    var open = m.index + m[0].length - 1;
    var close = matchBrace(code, open);
    if (close < 0) return { code: code, count: 0 };

    var body = code.slice(open + 1, close);
    var decls = [];
    var fmts = [];
    var refs = [];
    var n = 0;

    var newBody = body.replace(/([A-Za-z_]\w*)\s*\(([^()]*)\)/g, function (all, fn, args) {
      if (STD_FUNCS.indexOf(fn) >= 0) return all;
      var parts = args.split(',').map(function (s) { return s.trim(); });
      if (!parts.length || parts[0] === '') return all;
      var allNum = parts.every(function (p) { return /^-?\d+(\.\d+)?$/.test(p); });
      if (!allNum) return all;
      var mapped = parts.map(function (p) {
        n++;
        var isFloat = p.indexOf('.') >= 0;
        var name = '_p' + n;
        decls.push((isFloat ? 'double ' : 'int ') + name + ' = 0;');
        fmts.push(isFloat ? '%lf' : '%d');
        refs.push('&' + name);
        return name;
      });
      return fn + '(' + mapped.join(', ') + ')';
    });

    if (n) {
      var chk = 'if (scanf("' + fmts.join(' ') + '", ' + refs.join(', ') + ') != ' + fmts.length +
        ') { fprintf(stderr, "输入数据不足或格式不对：本题需要 ' + fmts.length +
        ' 个数据，请用空格分隔（例如 0.5 8）"); return; }';
      newBody = '\n    ' + decls.join(' ') + ' ' + chk + '\n' + newBody;
    }

    /* 规则 B：把「作为自定义函数实参的变量」的常量初始化也改成读入，
       例如 int a = 3; myswap2(&a, &b); 里的 a、b */
    var used = {};
    newBody.replace(/([A-Za-z_]\w*)\s*\(([^()]*)\)/g, function (all, fn, args) {
      if (STD_FUNCS.indexOf(fn) >= 0) return all;
      args.split(',').forEach(function (a) {
        var nm = a.trim().replace(/^&/, '');
        if (/^[A-Za-z_]\w*$/.test(nm)) used[nm] = true;
      });
      return all;
    });
    if (Object.keys(used).length) {
      newBody = newBody.replace(
        /\b(int|double|float|long|char)\s+([A-Za-z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)\s*;/g,
        function (all, type, name, val) {
          if (!used[name] || /^_p\d+$/.test(name)) return all;
          var isF = type === 'double' || type === 'float' || val.indexOf('.') >= 0;
          n++;
          return type + ' ' + name + ' = 0; if (scanf("' + (isF ? '%lf' : '%d') + '", &' + name +
            ') != 1) { fprintf(stderr, "输入数据不足或格式不对：请用空格分隔数据"); return; }';
        }
      );
    }

    var c3 = arrayInitReplace(newBody);
    newBody = c3.body;
    n += c3.count;

    if (!n) return { code: code, count: 0 };
    return { code: code.slice(0, open + 1) + newBody + code.slice(close), count: n };
  }

  /* 规则 C：数组初始化改成循环读入（题里常见的 int a[6][3] = {{...}} 写法） */
  function arrayInitReplace(body) {
    var count = 0;

    body = body.replace(
      /\b(int|double|float|char)\s+(\w+)\s*\[\s*(\d+)\s*\]\s*\[\s*(\d+)\s*\]\s*=\s*\{[\s\S]*?\}\s*;/g,
      function (all, type, name, r, c) {
        count++;
        var fmt = (type === 'double' || type === 'float') ? '%lf' : '%d';
        return type + ' ' + name + '[' + r + '][' + c + '];\n    { int _ai, _aj;' +
          ' for(_ai=0;_ai<' + r + ';_ai++) for(_aj=0;_aj<' + c + ';_aj++)' +
          ' if(scanf("' + fmt + '", &' + name + '[_ai][_aj]) != 1)' +
          ' { fprintf(stderr, "输入数据不足：需要 ' + (r * c) + ' 个数"); return; } }';
      });

    body = body.replace(
      /\b(int|double|float|char)\s+(\w+)\s*\[\s*(\d+)\s*\]\s*=\s*\{[^{}]*\}\s*;/g,
      function (all, type, name, n2) {
        count++;
        var fmt = (type === 'double' || type === 'float') ? '%lf' : '%d';
        return type + ' ' + name + '[' + n2 + '];\n    { int _ai;' +
          ' for(_ai=0;_ai<' + n2 + ';_ai++)' +
          ' if(scanf("' + fmt + '", &' + name + '[_ai]) != 1)' +
          ' { fprintf(stderr, "输入数据不足：需要 ' + n2 + ' 个数"); return; } }';
      });

    return { body: body, count: count };
  }

  function prepCode(code) {
    var c = prepareSource(code);
    if (!AUTO.param) return { code: c, count: 0 };
    var r = autoParamReplace(c);
    /* 注入的读入检查用到 fprintf(stderr)，模板若没带 stdio.h 就自动补上 */
    if (r.count && !/#include\s*<stdio\.h>/.test(r.code)) r.code = '#include <stdio.h>\n' + r.code;
    return { code: r.code, count: r.count };
  }

  /* 把中文逗号、顿号、全角数字等常见手误转成半角，避免 scanf 读不到 */
  function normStdin(s) {
    return String(s || '')
      .replace(/[，、；;]/g, ' ')
      .replace(/[．。]/g, '.')
      .replace(/[０-９]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 65248); });
  }

  function normOut(s) {
    return String(s == null ? '' : s)
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map(function (l) { return l.replace(/[ \t]+$/, ''); })
      .join('\n')
      .replace(/^\n+/, '')
      .replace(/\n+$/, '');
  }

  function judgePanel(q) {
    if (q.type !== 'design') return '';
    var hasTests = !!(q.tests && q.tests.length);
    var first = hasTests ? (q.tests[0].input || '') : '';
    return '<div class="judge" data-judge="' + q.uid + '">' +
      '<div class="judge-bar">' +
        '<button class="btn btn-sm primary" data-act="judge-run" data-uid="' + q.uid + '">▶ 运行</button>' +
        '<button class="btn btn-sm" data-act="judge-all" data-uid="' + q.uid + '"' +
          (hasTests ? '' : ' disabled') + '>提交评测</button>' +
        '<span class="judge-hint">在线 gcc 13 · 需联网</span>' +
      '</div>' +
      '<div class="judge-in"><label>标准输入</label>' +
        '<textarea data-act="judge-input" data-uid="' + q.uid + '" rows="2" spellcheck="false"' +
        ' placeholder="多个数据用空格分隔，例如 0.5 8">' + esc(first) + '</textarea>' +
      '</div>' +
      '<label class="judge-auto"><input type="checkbox" data-act="judge-auto"' +
        (AUTO.param ? ' checked' : '') + '><span>自动替换程序里写死的参数（改成从上面的输入读入）</span></label>' +
      '<div class="judge-out" data-out="' + q.uid + '"></div>' +
      '</div>';
  }

  function currentCode(uid) {
    var ta = document.querySelector('textarea[data-act="code"][data-uid="' + uid + '"]');
    return ta ? ta.value : '';
  }
  function judgeInputValue(uid) {
    var ta = document.querySelector('textarea[data-act="judge-input"][data-uid="' + uid + '"]');
    return ta ? ta.value : '';
  }
  function setJudgeOut(uid, html) {
    var box = document.querySelector('.judge-out[data-out="' + uid + '"]');
    if (box) box.innerHTML = html;
  }
  function setJudgeBusy(uid, busy) {
    var panel = document.querySelector('.judge[data-judge="' + uid + '"]');
    if (!panel) return;
    var btns = panel.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (busy) { btns[i].dataset.wasOff = btns[i].disabled ? '1' : ''; btns[i].disabled = true; }
      else { btns[i].disabled = btns[i].dataset.wasOff === '1'; }
    }
    panel.classList.toggle('busy', busy);
  }

  function callWandbox(code, stdin) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, JUDGE.timeout);
    return fetch(JUDGE.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: code,
        stdin: stdin || '',
        compiler: JUDGE.compiler,
        options: 'warning',
        save: false
      }),
      signal: ctrl.signal
    }).then(function (res) {
      if (!res.ok) throw new Error('评测服务返回 ' + res.status);
      return res.json();
    }).finally(function () { clearTimeout(timer); });
  }

  function judgeState(r) {
    /* wandbox 会把 warning 也放进 compiler_error，只有真 error 才算编译失败 */
    var err = String(r.compiler_error || '');
    if (/Resource temporarily unavailable|OCI runtime error/i.test(err)) return { k: 'svc', t: '评测服务繁忙' };
    if (/error:/i.test(err) || /undefined reference to/i.test(err)) return { k: 'ce', t: '编译错误' };
    if (r.program_error) return { k: 're', t: '运行错误' };
    if (String(r.status) !== '0') return { k: 're', t: '运行错误' };
    return { k: 'ok', t: '运行完成' };
  }

  /* 模板 main 常常把参数写死（教材样张写法），此时喂标准输入没有意义 */
  function readsStdin(code) {
    var i = String(code || '').lastIndexOf('main');
    var seg = i >= 0 ? String(code).slice(i) : String(code || '');
    return /scanf\s*\(|gets\s*\(|fgets\s*\(|getchar\s*\(/.test(seg);
  }

  function judgeFail(e) {
    var msg = e && e.name === 'AbortError' ? '请求超时，稍后再试' : '无法连接评测服务（' + (e && e.message ? e.message : '网络错误') + '）';
    return '<div class="jr wa"><div class="jr-head">评测未完成</div><p>' + esc(msg) +
      '</p><p class="muted">可复制代码到本地编译器运行，或对照下方测试点手动检查。</p></div>';
  }

  function judgeRun(uid) {
    var prep = prepCode(currentCode(uid));
    var stdin = normStdin(judgeInputValue(uid));
    var noRead = !readsStdin(prep.code) && normOut(stdin).length > 0;
    setJudgeBusy(uid, true);
    setJudgeOut(uid, '<div class="jr loading">编译运行中…</div>');
    callWandbox(prep.code, stdin).then(function (r) {
      var st = judgeState(r);
      if (st.k === 'svc') {
        setJudgeOut(uid, '<div class="jr wa"><div class="jr-head">评测服务繁忙</div>' +
          '<p>wandbox 此刻排队满了，等十几秒再点一次即可，代码本身没问题。</p></div>');
        return;
      }
      if (st.k === 'ce') {
        setJudgeOut(uid, '<div class="jr ce"><div class="jr-head">编译未通过</div><pre>' +
          esc(r.compiler_error) + '</pre></div>');
        return;
      }
      setJudgeOut(uid, '<div class="jr">' +
        '<div class="jr-head">' + st.t +
        (prep.count ? ' · 已自动把 ' + prep.count + ' 处写死参数改成读入' : '') +
        (r.program_error ? ' · stderr：' + esc(String(r.program_error).slice(0, 300)) : '') + '</div>' +
        (noRead ? '<div class="jr-tip">没有检测到可以替换的写死参数，标准输入不会生效。可勾选上方选项，或自己把 main 改成用 scanf 读入。</div>' : '') +
        '<div class="jr-grid"><div><span>输出</span><pre>' +
        esc(r.program_output ? r.program_output : '（无输出）') + '</pre></div></div>' +
        '</div>');
    }).catch(function (e) {
      setJudgeOut(uid, judgeFail(e));
    }).finally(function () {
      setJudgeBusy(uid, false);
    });
  }

  function judgeAll(uid) {
    var q = runtimeQ[uid];
    if (!q || !q.tests || !q.tests.length) return;
    var prep = prepCode(currentCode(uid));
    var useInput = readsStdin(prep.code);
    var list = useInput ? q.tests : q.tests.slice(0, 1);
    var tip = prep.count
      ? '<div class="jr-tip">已自动把 ' + prep.count + ' 处写死参数改成从输入读入，按测试点逐个评测。</div>'
      : (useInput ? '' :
        '<div class="jr-tip">没能自动替换写死的参数，只评测测试点 1。可勾选「自动替换写死的参数」，或自己把 main 改成用 scanf 读取数据。</div>');
    var rows = [];
    var pass = 0;
    var total = list.length;
    setJudgeBusy(uid, true);

    var chain = Promise.resolve();
    list.forEach(function (t, i) {
      chain = chain.then(function () {
        setJudgeOut(uid, '<div class="jr loading">正在评测测试点 ' + (i + 1) + ' / ' + total + ' …</div>');
        return callWandbox(prep.code, normStdin(t.input || '')).then(function (r) {
          var st = judgeState(r);
          var ok = st.k === 'ok' && normOut(r.program_output) === normOut(t.output);
          if (ok) pass++;
          rows.push('<div class="jr ' + (ok ? 'ok' : (st.k === 'ce' ? 'ce' : 'wa')) + '">' +
            '<div class="jr-head">测试点 ' + (i + 1) + ' · ' + (ok ? '通过' : st.t) + '</div>' +
            (r.program_error ? '<div class="jr-tip">' + esc(String(r.program_error).slice(0, 300)) + '</div>' : '') +
            (st.k === 'ce'
              ? '<pre>' + esc(r.compiler_error) + '</pre>'
              : '<div class="jr-grid">' +
                '<div><span>输入</span><pre>' + esc(t.input ? t.input : '（无）') + '</pre></div>' +
                '<div><span>期望</span><pre>' + esc(t.output || '') + '</pre></div>' +
                '<div><span>实际</span><pre>' + esc(r.program_output ? r.program_output : '（无输出）') + '</pre></div>' +
                '</div>') +
            '</div>');
          if (st.k === 'ce') throw new Error('__CE__');
        });
      });
    });

    chain.then(function () {
      setJudgeOut(uid, tip + '<div class="jr-sum">通过 <b>' + pass + '</b> / ' + total + '</div>' + rows.join(''));
    }).catch(function (e) {
      if (e && e.message === '__CE__') {
        setJudgeOut(uid, tip + rows.join(''));
      } else {
        setJudgeOut(uid, tip + rows.join('') + judgeFail(e));
      }
    }).finally(function () {
      setJudgeBusy(uid, false);
    });
  }

  /* 主观题区域：code 编辑器 + 参考答案 + 测试点 */
  var editorOpen = {};
  function subjectArea(q, mode, rec) {
    runtimeQ[q.uid] = q;
    var defaultCode = q.template || '';
    var code = rec && rec.code != null ? rec.code : defaultCode;
    var scope = mode === 'bank' ? 'bank' : 'paper';
    var answered = rec && rec.done;
    var open = !!editorOpen[q.uid];
    var h = '<div class="code-wrap' + (open ? '' : ' collapsed') + '">' +
      '<div class="code-bar"><span class="file">' + (q.type === 'design' ? 'design.c' : 'fix.c') + '</span>' +
        '<button class="btn btn-sm ghost" data-act="toggle-editor" data-uid="' + q.uid + '">' +
          (open ? '收起代码编辑' : '展开代码编辑') + '</button>' +
        '<button class="btn btn-sm ghost" data-act="reset-code" data-scope="' + scope + '" data-uid="' + q.uid + '">恢复模板</button>' +
        '<button class="btn btn-sm ghost" data-act="copy-code" data-scope="' + scope + '" data-uid="' + q.uid + '">复制代码</button>' +
      '</div>' +
      '<textarea class="code" spellcheck="false" data-act="code" data-scope="' + scope + '" data-uid="' + q.uid + '"' +
        ' placeholder="在这里写你的代码（草稿只存在本机）">' + esc(code) + '</textarea>' +
      '</div>';

    if (mode === 'bank') {
      h += '<div class="code-bar" style="margin-top:10px">' +
        '<button class="btn btn-sm" data-act="toggle-ref" data-uid="' + q.uid + '">' +
        (rec && rec.showRef ? '收起答案' : '查看参考答案') + '</button>' +
        '<button class="btn btn-sm ' + (answered ? 'primary' : '') + '" data-act="mark-done" data-uid="' + q.uid + '">' +
        (answered ? '已标记完成 ✓' : '标记完成') + '</button></div>';
      if (rec && rec.showRef) {
        h += '<div class="explain"><span class="lb">参考答案</span>' + (q.answer || '暂无参考答案') + '</div>';
      }
    }
    h += judgePanel(q);
    h += testsBox(q);
    return h;
  }

  function testsBox(q) {
    if (!q.tests || !q.tests.length) return '<div class="tests"><h4>测试点</h4><div class="empty" style="padding:12px 0">这道题暂无测试点。</div></div>';
    var rows = q.tests.map(function (t, i) {
      return '<tr><td>' + (i + 1) + '</td>' +
        '<td>' + esc(t.input || '') + '</td>' +
        '<td>' + esc(t.output || '') + '</td>' +
        '<td class="note">' + esc(t.note || '') + '</td>' +
        '<td><button class="btn btn-sm ghost" data-act="copy-input" data-text="' + esc(t.input || '') + '">复制输入</button></td></tr>';
    }).join('');
    return '<div class="tests"><h4>测试点</h4><table class="ttable">' +
      '<thead><tr><th>#</th><th>输入</th><th>期望输出</th><th>说明</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  function explainBox(q) {
    return '<div class="explain"><span class="lb">解析</span>' + (q.explanation || '暂无解析') + '</div>';
  }

  /* ---------- 套卷 ---------- */
  function renderPaper(p) {
    var st = S.papers[p.no] || { ans: {}, code: {}, sub: false, score: 0, total: objectiveTotal(p) };
    var items = paperItems(p);
    var answeredN = items.filter(function (x) {
      return (st.ans && st.ans[x.q.uid]) || (st.code && st.code[x.q.uid]);
    }).length;

    var bar = '<div class="paperbar">' +
      '<a class="back" href="#/papers">← 返回套卷</a>' +
      '<span class="pb-title">' + p.title + '</span>' +
      '<span class="pb-prog">已填 <b>' + answeredN + '</b> / ' + items.length + '</span>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-sm danger" data-act="redo-paper" data-no="' + esc(p.no) + '">重做</button>' +
      '<button class="btn btn-sm primary" data-act="submit-paper" data-no="' + esc(p.no) + '"' +
        (st.sub ? ' disabled' : '') + '>' + (st.sub ? '已交卷' : '交卷批改') + '</button>' +
      '</div>';

    var head2 = '';
    if (st.sub) {
      var pct = st.total ? Math.round(st.score / st.total * 100) : 0;
      head2 = '<div class="score-wrap"><div class="ring" style="--p:' + pct + '"><i>' + pct + '%</i></div>' +
        '<div class="score-txt"><b>客观题 ' + st.score + ' / ' + st.total + '</b>' +
        '<p>主观题请对照参考答案自查；改动答案会保留批改结果，重做可清零。</p></div></div>';
    }

    var secs = p.groups.map(function (g) {
      var body = g.items.map(function (q) {
        return paperCard(q, g.type, p, st);
      }).join('');
      return '<div class="paper-sec"><h3>' + g.label + '</h3>' + body + '</div>';
    }).join('');

    return bar + head2 +
      '<div class="page-head" style="margin-top:16px"><div>' +
        '<div class="ph-sub">SET ' + p.no + ' · ' + items.length + ' 题 · 客观题 ' + objectiveTotal(p) + ' 题</div>' +
      '</div></div>' + secs;
  }

  function paperCard(q, type, p, st) {
    var ans = (st.ans || {})[q.uid];
    var rec = (st.code || {})[q.uid];
    var submitted = !!st.sub;
    var ok = null;
    if (submitted && !SUBJECTIVE[type]) ok = ans === q.answer;

    var h = '<div class="qcard' + (ans || rec ? ' answered' : '') + '">' + qHead(q, type,
      submitted && !SUBJECTIVE[type]
        ? '<span class="tag ' + (ok ? 'ok' : 'warn') + '">' + (ok ? '正确' : '错误') + '</span>' : '');

    if (type === 'single') {
      h += '<div class="stem">' + q.stem + '</div><div class="opts">' + q.options.map(function (o) {
        var cls = 'opt';
        if (!submitted && ans === o.key) cls += ' pick';
        if (submitted) {
          if (o.key === q.answer) cls += ' right';
          else if (ans === o.key) cls += ' wrong';
        }
        return '<button class="' + cls + '" data-act="paper-pick" data-no="' + esc(p.no) + '" data-uid="' + q.uid +
          '" data-key="' + esc(o.key) + '"' + (submitted ? ' disabled' : '') + '>' +
          '<span class="k">' + esc(o.key) + '</span><span>' + o.text + '</span></button>';
      }).join('') + '</div>';
    } else if (type === 'judge') {
      h += '<div class="stem">' + q.stem + '</div><div class="opts judge">' + ['正确', '错误'].map(function (v) {
        var cls = 'opt';
        if (!submitted && ans === v) cls += ' pick';
        if (submitted) {
          if (v === q.answer) cls += ' right';
          else if (ans === v) cls += ' wrong';
        }
        return '<button class="' + cls + '" data-act="paper-pick" data-no="' + esc(p.no) + '" data-uid="' + q.uid +
          '" data-key="' + v + '"' + (submitted ? ' disabled' : '') + '><span>' + v + '</span></button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="stem">' + q.body + '</div>';
      h += subjectArea(q, 'paper', { code: rec, ok: false });
      if (submitted) {
        h += '<div class="code-bar" style="margin-top:10px">' +
          '<button class="btn btn-sm" data-act="toggle-ref" data-uid="' + q.uid + '" data-paper="' + esc(p.no) + '">' +
          (shownRef(q.uid) ? '收起答案' : '查看参考答案') + '</button></div>';
        if (shownRef(q.uid)) {
          h += '<div class="explain"><span class="lb">参考答案</span>' + (q.answer || '暂无参考答案') + '</div>';
        }
      }
    }

    if (submitted && !SUBJECTIVE[type]) {
      h += '<div class="verdict ' + (ok ? 'right' : 'wrong') + '">' +
        '<span class="mark">' + (ok ? '✓' : '✕') + '</span>' +
        (ok ? '回答正确' : '回答错误，正确答案：' + esc(q.answer)) + '</div>' + explainBox(q);
    }
    return h + '</div>';
  }

  /* 套卷里参考答案的展开状态（临时，不落盘） */
  var refOpen = {};
  function shownRef(uid) { return !!refOpen[uid]; }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act;

    if (act === 'filter') {
      ui.filter = el.dataset.f;
      ui.idx = 0;
      view.innerHTML = renderBank(ui.type);
      return;
    }
    if (act === 'goto-q') {
      ui.idx = +el.dataset.idx;
      view.innerHTML = renderBank(ui.type);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (act === 'prev-q' || act === 'next-q') {
      ui.idx += act === 'next-q' ? 1 : -1;
      if (ui.idx < 0) ui.idx = 0;
      view.innerHTML = renderBank(ui.type);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    /* 练习模式：作答 */
    if (act === 'pick') {
      var r = route();
      var list = currentList();
      var q = list[ui.idx];
      if (!q) return;
      var pick = el.dataset.key;
      var ok = pick === q.answer;
      S.bank[q.uid] = { pick: pick, ok: ok };
      save();
      view.innerHTML = renderBank(r.type);
      return;
    }

    if (act === 'judge-run') { judgeRun(el.dataset.uid); return; }
    if (act === 'judge-all') { judgeAll(el.dataset.uid); return; }

    if (act === 'toggle-editor') {
      var uidE = el.dataset.uid;
      editorOpen[uidE] = !editorOpen[uidE];
      var rE = route();
      if (rE.name === 'bank') view.innerHTML = renderBank(rE.type);
      else if (rE.name === 'paper') view.innerHTML = renderPaper(paperByNo(rE.no));
      return;
    }

    if (act === 'toggle-ref') {
      var uid = el.dataset.uid;
      if (el.dataset.paper) {
        refOpen[uid] = !refOpen[uid];
        var p = paperByNo(el.dataset.paper);
        view.innerHTML = renderPaper(p);
      } else {
        var rec = S.bank[uid] || { code: null };
        rec.showRef = !rec.showRef;
        S.bank[uid] = rec;
        save();
        view.innerHTML = renderBank(ui.type);
      }
      return;
    }

    if (act === 'mark-done') {
      var u = el.dataset.uid;
      var rec2 = S.bank[u] || {};
      rec2.done = !rec2.done;
      S.bank[u] = rec2;
      save();
      view.innerHTML = renderBank(ui.type);
      return;
    }

    if (act === 'reset-code') {
      var uid2 = el.dataset.uid;
      var scope = el.dataset.scope;
      if (scope === 'bank') {
        var r3 = S.bank[uid2] || {};
        r3.code = null;
        S.bank[uid2] = r3;
      } else {
        var no = route().no;
        var pp = S.papers[no] || { ans: {}, code: {} };
        if (pp.code) delete pp.code[uid2];
        S.papers[no] = pp;
      }
      save();
      render();
      toast('已恢复模板');
      return;
    }

    if (act === 'copy-code' || act === 'copy-input') {
      var text = act === 'copy-input' ? el.dataset.text : '';
      if (act === 'copy-code') {
        var uid4 = el.dataset.uid;
        var ta = document.querySelector('textarea[data-uid="' + uid4 + '"]');
        text = ta ? ta.value : '';
      }
      copyText(text, act === 'copy-code' ? '代码已复制，粘贴到编译器' : '输入已复制');
      return;
    }

    /* 套卷：选中 */
    if (act === 'paper-pick') {
      var no2 = el.dataset.no, uid5 = el.dataset.uid, key = el.dataset.key;
      var st = S.papers[no2] || { ans: {}, code: {}, sub: false };
      st.ans = st.ans || {};
      st.ans[uid5] = key;
      S.papers[no2] = st;
      save();
      view.innerHTML = renderPaper(paperByNo(no2));
      return;
    }

    if (act === 'submit-paper') {
      var no3 = el.dataset.no;
      var pp2 = S.papers[no3] || { ans: {}, code: {} };
      var paper = paperByNo(no3);
      if (!confirm('交卷后本套会统一批改，确定交卷吗？')) return;
      var score = 0, total = 0;
      paper.groups.forEach(function (g) {
        if (SUBJECTIVE[g.type]) return;
        g.items.forEach(function (q2) {
          total++;
          if (pp2.ans && pp2.ans[q2.uid] === q2.answer) score++;
        });
      });
      pp2.sub = true;
      pp2.score = score;
      pp2.total = total;
      S.papers[no3] = pp2;
      save();
      view.innerHTML = renderPaper(paper);
      window.scrollTo(0, 0);
      toast('已交卷 · 客观题 ' + score + '/' + total);
      return;
    }

    if (act === 'redo-paper') {
      var no4 = el.dataset.no;
      if (!confirm('重做会清空本套已填答案和批改结果，确定吗？')) return;
      delete S.papers[no4];
      save();
      view.innerHTML = renderPaper(paperByNo(no4));
      window.scrollTo(0, 0);
      toast('已清空，重新开始');
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var ta = e.target.closest('textarea[data-act="code"]');
    if (!ta) return;
    var uid = ta.dataset.uid;
    var val = ta.value;
    if (ta.classList.contains('oj-code')) {
      var gut = ta.parentNode.querySelector('.oj-gutter');
      if (gut) {
        var n = val.split('\n').length;
        var arr = [];
        for (var i = 1; i <= n; i++) arr.push(i);
        gut.textContent = arr.join('\n');
      }
    }
    if (ta.dataset.scope === 'bank') {
      var rec = S.bank[uid] || {};
      rec.code = val;
      S.bank[uid] = rec;
    } else {
      var no = route().no;
      var st = S.papers[no] || { ans: {}, code: {} };
      st.code = st.code || {};
      st.code[uid] = val;
      S.papers[no] = st;
    }
    save();
  });

  /* 自动替换开关 */
  document.addEventListener('change', function (e) {
    var cb = e.target.closest ? e.target.closest('input[data-act="judge-auto"]') : null;
    if (!cb) return;
    AUTO.param = cb.checked;
    try { localStorage.setItem('xtiku_auto_param', cb.checked ? '1' : '0'); } catch (err) {}
  });

  /* 编辑器行号跟随滚动 */
  document.addEventListener('scroll', function (e) {
    var ta = e.target;
    if (ta && ta.classList && ta.classList.contains('oj-code')) {
      var gut = ta.parentNode.querySelector('.oj-gutter');
      if (gut) gut.scrollTop = ta.scrollTop;
    }
  }, true);

  /* 主题切换 */
  document.getElementById('theme-btn').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(TKEY, theme);
    this.querySelector('#theme-label').textContent = theme === 'dark' ? '切换浅色' : '切换深色';
  });

  function currentList() {
    return (B[ui.type] || []).filter(function (q) {
      var r = S.bank[q.uid];
      if (ui.filter === 'todo') return !r;
      if (ui.filter === 'wrong') return r && r.ok === false;
      return true;
    });
  }

  /* 快捷键：题库模式 A/B/C/D + 方向键 */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      var ta = e.target.closest ? e.target.closest('textarea[data-act="code"]') : null;
      if (ta) { e.preventDefault(); judgeRun(ta.dataset.uid); }
      return;
    }
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    var r = route();
    if (r.name !== 'bank') return;
    var q = currentList()[ui.idx];
    if (!q) return;
    var k = e.key.toUpperCase();
    if (q.type === 'single' && !S.bank[q.uid] && 'ABCD'.indexOf(k) >= 0) {
      var o = q.options.filter(function (x) { return x.key === k; })[0];
      if (o) { S.bank[q.uid] = { pick: k, ok: k === q.answer }; save(); view.innerHTML = renderBank(ui.type); }
    } else if (q.type === 'judge' && !S.bank[q.uid]) {
      if (k === '1' || k === 'T') { S.bank[q.uid] = { pick: '正确', ok: q.answer === '正确' }; save(); view.innerHTML = renderBank(ui.type); }
      if (k === '2' || k === 'F') { S.bank[q.uid] = { pick: '错误', ok: q.answer === '错误' }; save(); view.innerHTML = renderBank(ui.type); }
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      ui.idx += e.key === 'ArrowRight' ? 1 : -1;
      if (ui.idx < 0) ui.idx = 0;
      if (ui.idx > currentList().length - 1) ui.idx = currentList().length - 1;
      view.innerHTML = renderBank(ui.type);
    }
  });

  window.addEventListener('hashchange', render);
  document.getElementById('theme-label').textContent = theme === 'dark' ? '切换浅色' : '切换深色';
  render();
})();
