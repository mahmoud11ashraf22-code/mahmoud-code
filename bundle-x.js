/* MAHMOUD CODE bundle — bundle-x.js — 12 ملفات (من اللايف، cat2.js معدّل) */

/* ===== bidi.js?v=mc16q1 ===== */
/* MAHMOUD CODE — bidi polish: isolate Latin runs inside Arabic text */
(function () {
  var RX = /[A-Za-z][A-Za-z0-9@._'+#-]*(?:[ \t]+[A-Za-z][A-Za-z0-9@._'+#-]*)*/g;
  var SKIP = { CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, BDI: 1, BDO: 1, KBD: 1, SAMP: 1 };
  var seen = new WeakSet();
  var obs = null, timer = null;

  function hasArabic(s) { return /[\u0600-\u06FF]/.test(s); }

  function wrapTextNode(tn) {
    if (seen.has(tn)) return;
    var p = tn.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    if (p.closest && p.closest('pre, code, script, style, textarea, bdi, [dir="ltr"]')) return;
    var text = tn.nodeValue;
    if (!text || text.length < 3) return;
    if (!hasArabic(text)) return;
    RX.lastIndex = 0;
    var m = RX.exec(text);
    if (!m) return;
    seen.add(tn);
    var frag = document.createDocumentFragment();
    var i = 0;
    RX.lastIndex = 0;
    while ((m = RX.exec(text))) {
      if (m.index > i) frag.appendChild(document.createTextNode(text.slice(i, m.index)));
      var b = document.createElement('bdi');
      b.setAttribute('dir', 'ltr');
      b.textContent = m[0];
      frag.appendChild(b);
      i = m.index + m[0].length;
    }
    if (i < text.length) frag.appendChild(document.createTextNode(text.slice(i)));
    p.replaceChild(frag, tn);
  }

  function scan(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var batch = [];
    var n;
    while ((n = walker.nextNode())) batch.push(n);
    batch.forEach(wrapTextNode);
  }

  function run() {
    if (obs) obs.disconnect();
    try { scan(document.getElementById('app') || document.body); } catch (e) {}
    if (obs) obs.observe(document.getElementById('app') || document.body, { childList: true, subtree: true, characterData: true });
  }

  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; run(); }, 200);
  }

  function start() {
    var root = document.getElementById('app') || document.body;
    if (!root) { setTimeout(start, 300); return; }
    obs = new MutationObserver(schedule);
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    run();
  }

  window.addEventListener('hashchange', function () { setTimeout(schedule, 350); setTimeout(schedule, 1400); });
  setTimeout(start, 500);
  setTimeout(schedule, 2500);
})();


/* ===== capstone.js?v=mc16x3 ===== */
/* capstone lessons (titles only — content is server-side) */
(function () {
  var CAP = [
 {
  "id": "cpp-cap",
  "title": "مشروع نهاية المسار: آلة حاسبة سطر أوامر",
  "minutes": 25,
  "mode": "cpp",
  "goal": "تجمع كل اللي اتعلمته في برنامج C++ واحد بيشتغل فعلًا.",
  "capstone": true,
  "track": "cpp"
 },
 {
  "id": "mb-cap",
  "title": "مشروع نهاية المسار: شاشة قائمة وتفاصيل",
  "minutes": 25,
  "mode": "js",
  "goal": "تبني تدفق تطبيق موبايل كامل: تحميل قائمة، اختيار عنصر، شاشة تفاصيل، ومعالجة الخطأ.",
  "capstone": true,
  "track": "mobile"
 }
];
  CAP.forEach(function (l) {
    var t = (window.CURRICULUM || []).filter(function (x) { return x.id === l.track; })[0];
    if (t && !(t.lessons || []).some(function (y) { return y.id === l.id; })) (t.lessons = t.lessons || []).push(l);
  });
})();


/* ===== trace.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — small JavaScript interpreter with step tracing.
   Supports the subset used in lessons: declarations, assignment, arithmetic,
   comparison, if/else, for, while, function declarations/calls, arrays, objects,
   console.log and return. Emits one snapshot per executed statement. */
window.MCTrace = (function () {
  function tokenize(src) {
    const t = [];
    let i = 0;
    const isDigit = (c) => c >= '0' && c <= '9';
    const isId = (c) => /[A-Za-z_$\u0600-\u06FF]/.test(c);
    const isIdPart = (c) => /[A-Za-z0-9_$\u0600-\u06FF]/.test(c);
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { t.push({ k: 'nl' }); i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
      if (isDigit(c)) { let s = i; while (i < src.length && /[0-9._]/.test(src[i])) i++; t.push({ k: 'num', v: parseFloat(src.slice(s, i)) }); continue; }
      if (c === '"' || c === "'" || c === '`') {
        const q = c; i++; let s = '';
        while (i < src.length && src[i] !== q) { if (src[i] === '\\') { s += src[i + 1]; i += 2; } else { s += src[i]; i++; } }
        i++; t.push({ k: 'str', v: s }); continue;
      }
      if (isId(c)) { let s = i; while (i < src.length && isIdPart(src[i])) i++; t.push({ k: 'id', v: src.slice(s, i) }); continue; }
      const three = src.substr(i, 3), two = src.substr(i, 2);
      if (['===', '!=='].indexOf(three) > -1) { t.push({ k: 'op', v: three }); i += 3; continue; }
      if (['==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/='].indexOf(two) > -1) { t.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/%<>=!?:.,;(){}[]'.indexOf(c) > -1) { t.push({ k: 'op', v: c }); i++; continue; }
      i++;
    }
    t.push({ k: 'eof' });
    return t;
  }

  function Parser(src) {
    this.t = tokenize(src);
    this.i = 0;
    this.line = 1;
  }
  Parser.prototype.peek = function (n) { return this.t[this.i + (n || 0)]; };
  Parser.prototype.next = function () {
    while (this.t[this.i] && this.t[this.i].k === 'nl') { this.i++; this.line++; }
    return this.t[this.i++];
  };
  Parser.prototype.skipNl = function () {
    while (this.t[this.i] && this.t[this.i].k === 'nl') { this.i++; this.line++; }
  };
  Parser.prototype.isOp = function (v) { const p = this.peek(); return p && p.k === 'op' && p.v === v; };
  Parser.prototype.eat = function (v) { if (this.isOp(v)) { this.next(); return true; } return false; };
  Parser.prototype.expect = function (v) { if (!this.eat(v)) throw new Error('متوقع ' + v + ' في سطر ' + this.line); };

  Parser.prototype.program = function () {
    const body = [];
    for (;;) { this.skipNl(); if (this.peek().k === 'eof') break; body.push(this.stmt()); }
    return { type: 'Program', body: body };
  };

  Parser.prototype.stmt = function () {
    const line = this.line;
    const p = this.peek();
    if (p.k === 'id') {
      const kw = p.v;
      if (kw === 'let' || kw === 'const' || kw === 'var') {
        this.next();
        const name = this.next().v;
        let init = null;
        if (this.eat('=')) init = this.expr();
        this.eat(';');
        return { type: 'VarDecl', name: name, init: init, line: line };
      }
      if (kw === 'if') {
        this.next(); this.expect('(');
        const test = this.expr(); this.expect(')');
        const cons = this.blockOrStmt();
        let alt = null;
        if (this.peek().k === 'id' && this.peek().v === 'else') { this.next(); alt = this.blockOrStmt(); }
        return { type: 'If', test: test, cons: cons, alt: alt, line: line };
      }
      if (kw === 'for') {
        this.next(); this.expect('(');
        let init = null;
        if (!this.isOp(';')) init = this.stmt();
        const test = this.isOp(';') ? null : this.expr();
        this.expect(';');
        let update = null;
        if (!this.isOp(')')) update = this.expr();
        this.expect(')');
        const body = this.blockOrStmt();
        return { type: 'For', init: init, test: test, update: update, body: body, line: line };
      }
      if (kw === 'while') {
        this.next(); this.expect('(');
        const test = this.expr(); this.expect(')');
        const body = this.blockOrStmt();
        return { type: 'While', test: test, body: body, line: line };
      }
      if (kw === 'function') {
        this.next();
        const name = this.next().v;
        this.expect('(');
        const params = [];
        while (!this.isOp(')')) { params.push(this.next().v); this.eat(','); }
        this.expect(')');
        const body = this.block();
        return { type: 'Func', name: name, params: params, body: body, line: line };
      }
      if (kw === 'return') {
        this.next();
        let arg = null;
        if (!this.isOp(';') && this.peek().k !== 'nl' && this.peek().k !== 'eof' && !this.isOp('}')) arg = this.expr();
        this.eat(';');
        return { type: 'Return', arg: arg, line: line };
      }
    }
    if (this.isOp('{')) { const b = this.block(); return { type: 'Block', body: b, line: line }; }
    const e = this.expr();
    this.eat(';');
    return { type: 'Expr', expr: e, line: line };
  };

  Parser.prototype.blockOrStmt = function () {
    if (this.isOp('{')) return this.block();
    return [this.stmt()];
  };
  Parser.prototype.block = function () {
    this.expect('{');
    const body = [];
    for (;;) { this.skipNl(); if (this.isOp('}') || this.peek().k === 'eof') break; body.push(this.stmt()); }
    this.expect('}');
    return body;
  };

  const PREC = { '||': 1, '&&': 2, '==': 3, '!=': 3, '===': 3, '!==': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
  Parser.prototype.expr = function () { return this.assign(); };
  Parser.prototype.assign = function () {
    const left = this.binary(0);
    const p = this.peek();
    if (p && p.k === 'op' && ['=', '+=', '-=', '*=', '/='].indexOf(p.v) > -1) {
      this.next();
      const right = this.assign();
      return { type: 'Assign', target: left, op: p.v, value: right };
    }
    if (p && p.k === 'op' && (p.v === '++' || p.v === '--')) {
      this.next();
      return { type: 'Update', target: left, op: p.v };
    }
    return left;
  };
  Parser.prototype.binary = function (minPrec) {
    let left = this.unary();
    for (;;) {
      const p = this.peek();
      if (!p || p.k !== 'op' || PREC[p.v] == null) break;
      const prec = PREC[p.v];
      if (prec < minPrec) break;
      this.next();
      const right = this.binary(prec + 1);
      left = { type: 'Bin', op: p.v, left: left, right: right };
    }
    return left;
  };
  Parser.prototype.unary = function () {
    const p = this.peek();
    if (p && p.k === 'op' && ['!', '-', '+'].indexOf(p.v) > -1) {
      this.next();
      return { type: 'Unary', op: p.v, arg: this.unary() };
    }
    if (p && p.k === 'id' && (p.v === 'typeof')) {
      this.next();
      return { type: 'Unary', op: 'typeof', arg: this.unary() };
    }
    return this.call();
  };
  Parser.prototype.call = function () {
    let node = this.primary();
    for (;;) {
      if (this.isOp('.')) {
        this.next();
        const name = this.next().v;
        node = { type: 'Member', obj: node, prop: { type: 'Lit', value: name } };
      } else if (this.isOp('[')) {
        this.next();
        const idx = this.expr();
        this.expect(']');
        node = { type: 'Member', obj: node, prop: idx };
      } else if (this.isOp('(')) {
        this.next();
        const args = [];
        while (!this.isOp(')')) { args.push(this.expr()); this.eat(','); }
        this.expect(')');
        node = { type: 'Call', callee: node, args: args };
      } else break;
    }
    return node;
  };
  Parser.prototype.primary = function () {
    const p = this.next();
    if (!p) throw new Error('نهاية غير متوقعة');
    if (p.k === 'num' || p.k === 'str') return { type: 'Lit', value: p.v };
    if (p.k === 'id') {
      if (p.v === 'true') return { type: 'Lit', value: true };
      if (p.v === 'false') return { type: 'Lit', value: false };
      if (p.v === 'null') return { type: 'Lit', value: null };
      if (p.v === 'undefined') return { type: 'Lit', value: undefined };
      return { type: 'Id', name: p.v };
    }
    if (p.k === 'op' && p.v === '(') { const e = this.expr(); this.expect(')'); return e; }
    if (p.k === 'op' && p.v === '[') {
      const items = [];
      while (!this.isOp(']')) { items.push(this.expr()); this.eat(','); }
      this.expect(']');
      return { type: 'Arr', items: items };
    }
    if (p.k === 'op' && p.v === '{') {
      const props = [];
      while (!this.isOp('}')) {
        const key = this.next().v;
        this.expect(':');
        props.push({ key: key, value: this.expr() });
        this.eat(',');
      }
      this.expect('}');
      return { type: 'Obj', props: props };
    }
    throw new Error('رمز غير مفهوم: ' + p.v);
  };

  /* ---------- evaluation with trace ---------- */
  function Scope(parent) { this.vars = {}; this.parent = parent; }
  Scope.prototype.get = function (n) {
    if (n in this.vars) return this.vars[n];
    if (this.parent) return this.parent.get(n);
    throw new Error('المتغير «' + n + '» مش معرّف');
  };
  Scope.prototype.set = function (n, v) {
    if (n in this.vars) { this.vars[n] = v; return v; }
    if (this.parent && this.parent.has(n)) { return this.parent.set(n, v); }
    this.vars[n] = v; return v;
  };
  Scope.prototype.has = function (n) { return (n in this.vars) || (this.parent ? this.parent.has(n) : false); };
  Scope.prototype.define = function (n, v) { this.vars[n] = v; };

  const BUILTINS = { console: 1, Math: 1, JSON: 1, parseInt: 1, parseFloat: 1, Number: 1, String: 1, Boolean: 1, Array: 1, Object: 1, isNaN: 1, push: 1 };
  function snap(scope) {
    const out = {};
    let s = scope;
    const chain = [];
    while (s) { chain.unshift(s); s = s.parent; }
    chain.forEach((sc) => Object.keys(sc.vars).forEach((k) => { if (k[0] !== '_' && !BUILTINS[k]) out[k] = sc.vars[k]; }));
    return out;
  }

  function fmt(v) {
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'function') return 'ƒ';
    if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']';
    if (typeof v === 'object') {
      const o = Object.keys(v).map((k) => k + ': ' + fmt(v[k])).join(', ');
      return '{' + o + '}';
    }
    if (typeof v === 'string') return '"' + v + '"';
    return String(v);
  }

  function run(src, maxSteps) {
    const ast = new Parser(src).program();
    const global = new Scope(null);
    const steps = [];
    const logs = [];
    let limit = maxSteps || 800;
    let stop = false;

    function record(line) {
      if (steps.length >= limit) { stop = true; return; }
      steps.push({ line: line, vars: snap(global), out: logs.slice() });
    }

    function callFn(fn, args) {
      const sc = new Scope(fn.scope);
      fn.params.forEach((p, i) => sc.define(p, args[i]));
      const prevGlobal = global;
      try {
        execList(fn.body, sc);
      } catch (e) {
        if (e && e.__ret) return e.value;
        throw e;
      }
      return undefined;
    }

    function evalNode(n, sc) {
      switch (n.type) {
        case 'Lit': return n.value;
        case 'Id': return sc.get(n.name);
        case 'Arr': return n.items.map((x) => evalNode(x, sc));
        case 'Obj': { const o = {}; n.props.forEach((p) => { o[p.key] = evalNode(p.value, sc); }); return o; }
        case 'Bin': {
          const a = evalNode(n.left, sc);
          if (n.op === '&&') return a ? evalNode(n.right, sc) : a;
          if (n.op === '||') return a ? a : evalNode(n.right, sc);
          const b = evalNode(n.right, sc);
          switch (n.op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return a / b;
            case '%': return a % b;
            case '<': return a < b;
            case '>': return a > b;
            case '<=': return a <= b;
            case '>=': return a >= b;
            case '==': return a == b;
            case '!=': return a != b;
            case '===': return a === b;
            case '!==': return a !== b;
          }
          return undefined;
        }
        case 'Unary': {
          if (n.op === 'typeof') return typeof evalNode(n.arg, sc);
          const v = evalNode(n.arg, sc);
          return n.op === '!' ? !v : n.op === '-' ? -v : +v;
        }
        case 'Assign': {
          const cur = evalNode(n.target, sc);
          const val = evalNode(n.value, sc);
          let next = val;
          if (n.op === '+=') next = cur + val;
          if (n.op === '-=') next = cur - val;
          if (n.op === '*=') next = cur * val;
          if (n.op === '/=') next = cur / val;
          assignTo(n.target, next, sc);
          return next;
        }
        case 'Update': {
          const cur = evalNode(n.target, sc);
          const next = n.op === '++' ? cur + 1 : cur - 1;
          assignTo(n.target, next, sc);
          return next;
        }
        case 'Member': {
          const obj = evalNode(n.obj, sc);
          const key = evalNode(n.prop, sc);
          if (obj == null) throw new Error('بتحاول تقرا من قيمة فاضية');
          return obj[key];
        }
        case 'Call': {
          if (n.callee.type === 'Member') {
            const obj = evalNode(n.callee.obj, sc);
            const key = evalNode(n.callee.prop, sc);
            const args0 = n.args.map((a) => evalNode(a, sc));
            if (obj == null) throw new Error('بتحاول تنادي دالة على قيمة فاضية');
            const m = obj[key];
            if (m && m.__builtin) return m.__builtin.apply(obj, args0);
            if (typeof m === 'function') return m.apply(obj, args0);
            throw new Error('«' + key + '» مش دالة');
          }
          const fn = evalNode(n.callee, sc);
          const args = n.args.map((a) => evalNode(a, sc));
          if (fn && fn.__builtin) return fn.__builtin.apply(null, args);
          if (fn && fn.params && fn.body) return callFn(fn, args);
          if (typeof fn === 'function') return fn.apply(null, args);
          throw new Error('دي مش دالة');
        }
        default: throw new Error('تعبير غير مدعوم: ' + n.type);
      }
    }

    function assignTo(target, value, sc) {
      if (target.type === 'Id') { sc.set(target.name, value); return; }
      if (target.type === 'Member') {
        const obj = evalNode(target.obj, sc);
        const key = evalNode(target.prop, sc);
        obj[key] = value;
        return;
      }
      throw new Error('مش قادر أعدّل الهدف ده');
    }

    const consoleObj = {
      log: { __builtin: function () {
        logs.push([].slice.call(arguments).map(function (v) { return typeof v === 'string' ? v : fmt(v); }).join(' '));
        return undefined;
      } }
    };
    global.define('console', consoleObj);
    global.define('Math', Math);
    global.define('JSON', JSON);
    global.define('parseInt', parseInt);
    global.define('parseFloat', parseFloat);
    global.define('Number', Number);
    global.define('String', String);
    global.define('Boolean', Boolean);
    global.define('Array', Array);
    global.define('Object', Object);
    global.define('isNaN', isNaN);
    global.define('push', { __builtin: function (a, v) { a.push(v); return a.length; } });

    function execList(list, sc) {
      for (const s of list) { if (stop) return; execStmt(s, sc); }
    }

    function execStmt(n, sc) {
      if (stop) return;
      switch (n.type) {
        case 'Program': execList(n.body, sc); break;
        case 'VarDecl':
          sc.define(n.name, n.init ? evalNode(n.init, sc) : undefined);
          record(n.line);
          break;
        case 'Expr':
          evalNode(n.expr, sc);
          record(n.line);
          break;
        case 'Block': execList(n.body, new Scope(sc)); break;
        case 'If':
          record(n.line);
          if (evalNode(n.test, sc)) execList(Array.isArray(n.cons) ? n.cons : [n.cons], new Scope(sc));
          else if (n.alt) execList(Array.isArray(n.alt) ? n.alt : [n.alt], new Scope(sc));
          break;
        case 'For': {
          const fs = new Scope(sc);
          if (n.init) execStmt(n.init, fs);
          let guard = 0;
          while (!stop) {
            if (n.test && !evalNode(n.test, fs)) break;
            record(n.line);
            execList(Array.isArray(n.body) ? n.body : [n.body], new Scope(fs));
            if (n.update) evalNode(n.update, fs);
            if (++guard > 300) { stop = true; break; }
          }
          break;
        }
        case 'While': {
          let guard = 0;
          while (!stop) {
            if (!evalNode(n.test, sc)) break;
            record(n.line);
            execList(Array.isArray(n.body) ? n.body : [n.body], new Scope(sc));
            if (++guard > 300) { stop = true; break; }
          }
          break;
        }
        case 'Func':
          sc.define(n.name, { params: n.params, body: n.body, scope: sc });
          record(n.line);
          break;
        case 'Return': {
          const v = n.arg ? evalNode(n.arg, sc) : undefined;
          const e = new Error('return');
          e.__ret = true; e.value = v;
          throw e;
        }
      }
    }

    try {
      execStmt(ast, global);
    } catch (e) {
      if (!(e && e.__ret)) {
        return { ok: false, error: String(e.message || e), steps: steps, logs: logs };
      }
    }
    return { ok: true, steps: steps, logs: logs, vars: snap(global) };
  }

  return { run: run, fmt: fmt };
})();


/* ===== glossary.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — glossary: English term, Arabic name, Arabic explanation, source lesson */
window.GLOSSARY = [
  { en: "Variable", ar: "المتغير", d: "صندوق باسم بنحط فيه قيمة ونغيّرها وقت التشغيل.", l: "js-02" },
  { en: "Constant", ar: "الثابت", d: "قيمة بتتعرف مرة واحدة ومينفعش تتغير بعد كده.", l: "js-03" },
  { en: "Function", ar: "الدالة", d: "بلوك كود ليه اسم بياخد مدخلات ويرجع نتيجة.", l: "js-07" },
  { en: "Parameter", ar: "الباراميتر", d: "المدخل اللي الدالة بتستقبله في تعريفها.", l: "js-07" },
  { en: "Return", ar: "الرجوع", d: "القيمة اللي الدالة بتطلعها لما تخلص.", l: "js-07" },
  { en: "Array", ar: "المصفوفة", d: "قائمة مرتبة من القيم بنوصلها بالمؤشر.", l: "js-09" },
  { en: "Object", ar: "الكائن", d: "مجموعة مفاتيح وقيم بتوصف حاجة واحدة.", l: "js-12" },
  { en: "Loop", ar: "الحلقة", d: "تكرار بلوك كود لحد ما شرط يتوقف.", l: "js-06" },
  { en: "Condition", ar: "الشرط", d: "تفرّع في مسار البرنامج حسب قيمة صح أو غلط.", l: "js-05" },
  { en: "Scope", ar: "النطاق", d: "المكان اللي المتغير بيبقى مرئي فيه.", l: "js-08" },
  { en: "Callback", ar: "دالة رد النداء", d: "دالة بتتبعت كمدخل لدالة تانية وتتنفذ بعدين.", l: "js-13" },
  { en: "Promise", ar: "الوعد", d: "كائن بيمثل نتيجة هتيجي بعدين (نجاح أو فشل).", l: "js-14" },
  { en: "DOM", ar: "شجرة الصفحة", d: "تمثيل الصفحة في الذاكرة والكود بيعدّل فيه.", l: "js-10" },
  { en: "Event", ar: "الحدث", d: "حاجة حصلت في الصفحة زي ضغطة أو كتابة.", l: "js-11" },
  { en: "Selector", ar: "المحدد", d: "طريقة نختار بيها عنصر في CSS أو JS.", l: "css-02" },
  { en: "Flexbox", ar: "فليكس بوكس", d: "نظام تخطيط بصف أو عمود وبيوزّع المساحة.", l: "css-05" },
  { en: "Grid", ar: "الشبكة", d: "نظام تخطيط بصفوف وأعمدة مع بعض.", l: "css-06" },
  { en: "Media Query", ar: "استعلام الوسائط", d: "قاعدة CSS بتشتغل على مقاس شاشة معين.", l: "css-08" },
  { en: "Specificity", ar: "أولوية القواعد", d: "مين في قواعد CSS هيكسب لما يتعارضوا.", l: "css-07" },
  { en: "Box Model", ar: "نموذج الصندوق", d: "كل عنصر مستطيل: محتوى + حشو + إطار + هامش.", l: "css-03" },
  { en: "Semantic HTML", ar: "HTML دلالي", d: "وسوم بتوصف معنى المحتوى زي header و nav.", l: "html-05" },
  { en: "Accessibility", ar: "إمكانية الوصول", d: "إن الموقع يبقى قابل للاستخدام لكل الناس.", l: "html-06" },
  { en: "Component", ar: "المكوّن", d: "قطعة واجهة مستقلة ليها حالة وبتترّكب مع غيرها.", l: "react-01" },
  { en: "Props", ar: "الخصائص", d: "بيانات بتتبعت من مكوّن أب لمكوّن ابن.", l: "react-02" },
  { en: "State", ar: "الحالة", d: "بيانات بتتغير جوه المكوّن وبتعيد الرسم.", l: "react-03" },
  { en: "Hook", ar: "الهوك", d: "دالة بتدّيك ميزة React جوه مكوّن دالي.", l: "react-04" },
  { en: "Virtual DOM", ar: "الشجرة الافتراضية", d: "نسخة في الذاكرة بتقارن وتحدّث أقل حاجة في الصفحة.", l: "react-05" },
  { en: "List", ar: "القائمة", d: "تركيب بيانات مرتب بتوصل بالمؤشر.", l: "py-05" },
  { en: "Dictionary", ar: "القاموس", d: "مفاتيح وقيم — أسرع وصول بالقيمة.", l: "py-06" },
  { en: "Indentation", ar: "الإزاحة", d: "المسافات البادئة اللي بتحدد البلوكات في Python.", l: "py-03" },
  { en: "API", ar: "واجهة البرمجة", d: "عقد بين نظامين: طلبات وردود بشكل متفق عليه.", l: "api-01" },
  { en: "Endpoint", ar: "نقطة النهاية", d: "مسار محدد في الـ API بيعمل عملية واحدة.", l: "api-02" },
  { en: "HTTP Status", ar: "كود الحالة", d: "رقم بيقول نتيجة الطلب: 200 تمام، 404 مش موجود، 500 خطأ سيرفر.", l: "api-03" },
  { en: "Authentication", ar: "المصادقة", d: "إثبات إنك انت فعلًا المستخدم ده.", l: "sec-02" },
  { en: "Authorization", ar: "التصريح", d: "إيه اللي مسموح لك تعمله بعد ما عرفنا مين انت.", l: "sec-03" },
  { en: "Token", ar: "التوكن", d: "مفتاح مؤقت بيثبت هويتك في كل طلب.", l: "sec-04" },
  { en: "SQL", ar: "لغة الاستعلام", d: "لغة بتسأل بيها قاعدة البيانات وتعدّل فيها.", l: "db-01" },
  { en: "Primary Key", ar: "المفتاح الأساسي", d: "عمود بيميز كل صف بشكل فريد.", l: "db-02" },
  { en: "Foreign Key", ar: "المفتاح الأجنبي", d: "عمود بيربط صف بصف في جدول تاني.", l: "db-03" },
  { en: "Index", ar: "الفهرس", d: "بنية بتسرّع البحث في عمود معين.", l: "db-04" },
  { en: "Commit", ar: "الكوميت", d: "حفظ تغييراتك في تاريخ المشروع.", l: "git-03" },
  { en: "Branch", ar: "الفرع", d: "خط تطوير منفصل تقدر تشتغل فيه لوحدك.", l: "git-04" },
  { en: "Merge", ar: "الدمج", d: "ضم تغييرات فرع في فرع تاني.", l: "git-05" },
  { en: "Algorithm", ar: "الخوارزمية", d: "خطوات محددة بتحل مسألة.", l: "alg-01" },
  { en: "Big O", ar: "تكلفة الكود", d: "مقياس لسرعة نمو الشغل مع حجم البيانات.", l: "alg-01" },
  { en: "Binary Search", ar: "البحث الثنائي", d: "بحث في مصفوفة مرتبة بنص المساحة كل خطوة.", l: "alg-02" },
  { en: "Recursion", ar: "التكرار الذاتي", d: "دالة بتنادي نفسها على نسخة أصغر من المسألة.", l: "alg-04" },
  { en: "Pointer", ar: "المؤشر", d: "متغير بيحمل عنوان قيمة في الذاكرة.", l: "cpp-06" },
  { en: "Reference", ar: "المرجع", d: "اسم تاني لنفس المتغير بيعدّل الأصل.", l: "cpp-06" },
  { en: "Vector", ar: "المتجه", d: "مصفوفة بتكبر وتصغر وقت التشغيل.", l: "cpp-05" },
  { en: "Model", ar: "الموديل", d: "دالة بتاخد مدخلات وترجع توقع اتعلمته من بيانات.", l: "ai-01" },
  { en: "Training", ar: "التدريب", d: "تعديل باراميترات الموديل عشان الخطأ يقل.", l: "ai-04" },
  { en: "Gradient Descent", ar: "نزول التدرج", d: "طريقة تحسين بتمشي عكس اتجاه الخطأ خطوة صغيرة.", l: "ai-04" },
  { en: "Overfitting", ar: "الحفظ الزايد", d: "الموديل بيحفظ أمثلة التدريب وبيفشل في الجديد.", l: "ai-06" },
  { en: "Precision", ar: "الدقة", d: "من اللي قلت عليهم صح، كام فعلًا صح.", l: "ai-06" },
  { en: "Mean", ar: "المتوسط", d: "المجموع مقسوم على العدد.", l: "ds-02" },
  { en: "Median", ar: "الوسيط", d: "الرقم اللي في النص بعد الترتيب.", l: "ds-02" },
  { en: "Variance", ar: "التشتت", d: "مقدار تباعد القيم عن المتوسط.", l: "ds-03" },
  { en: "Outlier", ar: "القيمة الشاذة", d: "قيمة بعيدة بشكل غير طبيعي عن باقي البيانات.", l: "ds-04" },
  { en: "Game Loop", ar: "حلقة اللعبة", d: "دالة بتتكرر كل إطار لتحديث الحالة والرسم.", l: "gd-01" },
  { en: "Collision", ar: "التصادم", d: "لما جسمين في اللعبة يتداخلوا في المساحة.", l: "gd-03" }
];


/* ===== explain.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — explain it five ways: child, life, example, technical, common mistake */
window.EXPLAIN5 = [
  { id: 'variable', name: 'المتغير', keys: ['متغير', 'variable', 'let ', 'const ', 'var '], w: {
    child: 'تخيل علبة عليها اسم، بتحط فيها حاجة وتقدر تغيّرها وقت ما تحب. الاسم هو اسم العلبة، واللي جواها هو القيمة.',
    life: 'زي درج المدرسة اللي مكتوب عليه «رياضة»: تحط فيه كتاب الرياضة، وبكرة تشيله وتحط كشكول. الدرج هو هو، اللي جواه بيتغير.',
    example: 'let age = 12;\nage = 13;  // نفس العلبة، قيمة جديدة',
    tech: 'المتغير مكان في الذاكرة له اسم، بيحتفظ بقيمة من نوع معين، والقيمة دي ممكن تتغير أثناء تشغيل البرنامج.',
    mistake: 'أشهر غلطة: تستخدم المتغير قبل ما تعرّفه، أو تحاول تغيّر const فالسطر يرمي خطأ.' } },
  { id: 'condition', name: 'الشرط', keys: ['شرط', 'if', 'else', 'لو '], w: {
    child: 'يعني «لو حصل كذا اعمل كذا، ولو محصلش اعمل حاجة تانية». زي ما تقول: لو الشارع فاضي اعدي.',
    life: 'زي إشارة المرور: لو أخضر امشي، لو أحمر استنى. نفس الكود بياخد طريق مختلف حسب الحالة.',
    example: 'if (grade >= 50) {\n  console.log(\'ناجح\');\n} else {\n  console.log(\'راسب\');\n}',
    tech: 'الشرط تعبير بيرجع true أو false، والبرنامج بينفّذ البلوك المناسب. else if بتضيف احتمالات في النص.',
    mistake: 'غلطة شائعة: تستخدم = بدل ===، فبدل ما تقارن بتخزّن قيمة.' } },
  { id: 'loop', name: 'الحلقة', keys: ['حلقة', 'تكرار', 'for (', 'while (', 'loop'], w: {
    child: 'بدل ما تكتب نفس السطر عشر مرات، تقول للكمبيوتر «كرر السطر ده عشر مرات».',
    life: 'زي ما تعدّ درجات السلم: خطوة، وبعدها خطوة، لحد ما توصل للآخر. نفس الحركة بتتكرر.',
    example: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}',
    tech: 'الحلقة فيها ثلاث حاجات: نقطة البداية، الشرط اللي بيفضل صح، والتحديث بعد كل لفة. لما الشرط يبقى false الحلقة تقف.',
    mistake: 'غلطة شائعة: تنسى تحديث العداد (i++) فالحلقة تلف للأبد، أو تستخدم <= مع length فتوصل لعنصر مش موجود.' } },
  { id: 'function', name: 'الدالة', keys: ['دالة', 'function', 'دوال'], w: {
    child: 'زي ماكينة: تحط فيها المكوّنات، تدوس الزرار، تطلعلك النتيجة. نفس الماكينة تستخدمها كل مرة من غير ما تعيد بناءها.',
    life: 'زي ماكينة القهوة: تحط فلوس وبن، تدوس زرار، تاخد كوباية. الماكينة مكتوبة مرة واحدة وبتشتغل كل مرة.',
    example: 'function add(a, b) {\n  return a + b;\n}\nadd(2, 3); // 5',
    tech: 'الدالة بلوك كود له اسم ومدخلات (parameters) ومخرج (return). بتعيد استخدام نفس المنطق بدون تكرار.',
    mistake: 'غلطة شائعة: تنسى return فالدالة ترجع undefined، أو تظن إن console.log بيرجّع قيمة.' } },
  { id: 'array', name: 'المصفوفة', keys: ['مصفوفة', 'array', 'list', 'قائمة'], w: {
    child: 'زي صف كراسي مرقّم: تقدر تقول «هات اللي في الكرسي رقم 2» في لحظة، من غير ما تدور على الكرسي.',
    life: 'زي رف كتب: كل كتاب له مكان ثابت، ورقم المكان هو الفهرس (index). أول مكان رقمه 0 مش 1.',
    example: 'let colors = [\'أحمر\', \'أخضر\'];\ncolors[0];      // أحمر\ncolors.length;  // 2',
    tech: 'المصفوفة مجموعة قيم بنفس الترتيب، بتوصل لأي عنصر بفهرسه، وطولها من length.',
    mistake: 'غلطة شائعة: تحسب إن أول عنصر رقمه 1، فتجيب العنصر الغلط، أو تعدي حدود المصفوفة.' } },
  { id: 'object', name: 'الكائن', keys: ['كائن', 'object', 'dict', 'dictionary', 'قاموس'], w: {
    child: 'زي كارت هوية: فيه الاسم والسن والعنوان، كل معلومة ليها اسم (مفتاح) وقيمة.',
    life: 'زي الأبجدية في الموبايل: تدوس على الاسم، تلاقي الرقم. المفتاح اسم، والقيمة رقم.',
    example: 'let user = { name: \'محمود\', age: 26 };\nuser.name; // محمود',
    tech: 'الكائن بيجمع بيانات مترابطة في شكل مفتاح وقيمة، وبتوصل للقيمة باسم المفتاح.',
    mistake: 'غلطة شائعة: تحاول تقرا مفتاح مش موجود فتحصل على undefined وبعدها خطأ عند القراءة منه.' } },
  { id: 'string', name: 'النص', keys: ['نص', 'string', 'نصوص'], w: {
    child: 'زي سلسلة خرز: كل حرف حبة، وتقدر تعدّهم أو تقص جزء منهم.',
    life: 'زي اسمك المكتوب على ورقة: مش رقم ومش عملية حسابية، هو حروف بترتيب.',
    example: 'let name = \'محمود\';\nname.length;      // 5\nname[0];          // م',
    tech: 'النص سلسلة حروف ثابتة، ليه طول وفهارس زي المصفوفة، وبيتعمل عليه دوال زي toUpperCase و slice.',
    mistake: 'غلطة شائعة: تجمع رقم مع نص فتحصل على نص غريب زي \'5\' + 3 = \'53\'.' } },
  { id: 'dom', name: 'الصفحة كشجرة', keys: ['dom', 'عنصر', 'عناصر الصفحة', 'html'], w: {
    child: 'المتصفح بيقرا صفحتك ويحوّلها لشجرة عائلات: الصفحة أبو الكل، وجواها عناصر، وجوّاها عناصر تانية.',
    life: 'زي ملف أرشيف: درج كبير جواه فايلات، وكل فايل جواه ورق. لو عايز ورقة معينة بتمشي من الدرج للفايل للورقة.',
    example: 'document.getElementById(\'app\').innerText',
    tech: 'الـ DOM تمثيل للصفحة في الذاكرة على شكل شجرة عناصر، وجافاسكريبت بتقرا وتعدّل فيه فالصفحة تتغير فورًا.',
    mistake: 'غلطة شائعة: تحاول تمسك عنصر قبل ما الصفحة تحمّله، فترجع null وتضرب خطأ.' } },
  { id: 'event', name: 'الحدث', keys: ['حدث', 'event', 'click', 'ضغط'], w: {
    child: 'زي جرس الباب: إنت مش بتفضل تبص على الباب، لكن لما حد يدق الجرس بتسمع وتتحرك. الجرس هو الحدث.',
    life: 'زي ما تفعّل تنبيه على الموبايل: مش لازم تفضل تفتح الشاشة، التنبيه هو اللي ينبهك.',
    example: 'document.querySelector(\'#btn\')\n  .addEventListener(\'click\', () => {\n    console.log(\'اتضغط\');\n  });',
    tech: 'الحدث إشارة من المتصفح (ضغط، كتابة، تحميل)، وبتسجّل له دالة (listener) بتتنفذ لما يحصل.',
    mistake: 'غلطة شائعة: تسجّل الحدث في كل رسمة للصفحة فيشتغل عشر مرات لنفس الضغطة.' } },
  { id: 'component', name: 'المكوّن', keys: ['مكوّن', 'component', 'react'], w: {
    child: 'زي قطع الليجو: كل قطعة ليها شكل ووظيفة، وتقدر تستخدمها في أي مكان وتكررها.',
    life: 'زي باب الشقة: مصنوع مرة واحدة، وبيتركب في كل شقة بنفس الطريقة.',
    example: 'function Card({ title }) {\n  return <h3>{title}</h3>;\n}',
    tech: 'المكوّن جزء واجهة مستقل بمدخلات (props) وحالة داخلية، بيتعاد استخدامه وبيتجمّع منه الواجهة.',
    mistake: 'غلطة شائعة: تعدّل props جوه المكوّن — props للقراءة فقط، التغيير في state.' } },
  { id: 'state', name: 'الحالة', keys: ['حالة', 'state', 'usestate'], w: {
    child: 'زي الميزان: القيمة بتتغير، واللي بيقرا الميزان بيشوف آخر قيمة. الحالة هي اللي بتفضل متغيرة.',
    life: 'زي لافتة النتيجة في الملعب: الرقم بيتغير، والجمهور بيبص على اللافتة مش على الدفتر.',
    example: 'const [count, setCount] = useState(0);\nsetCount(count + 1);',
    tech: 'الحالة بيانات بتتغير مع الوقت، ولما تتغير الواجهة بتعيد الرسم بالقيَم الجديدة.',
    mistake: 'غلطة شائعة: تعدّل الحالة مباشرة (count++) بدل setCount، فالصفحة مش بتتحدث.' } },
  { id: 'async', name: 'الانتظار', keys: ['غير متزامن', 'async', 'await', 'promise', 'وعد'], w: {
    child: 'زي ما تطلب أكل وتستلم رقم: إنت مش واقف في المطبخ، بتستنى الرقم يتنادى.',
    life: 'زي الغسالة: تحط الهدوم وتدوس، وتعمل حاجة تانية، ولما تخلص بتسمع الصوت.',
    example: 'const res = await fetch(url);\nconst data = await res.json();',
    tech: 'الكود غير المتزامن بيرجع Promise، و await بتستنى النتيجة بدون ما تجمّد الصفحة.',
    mistake: 'غلطة شائعة: تنسى await فتشتغل على Promise مش على البيانات، أو تنسى try/catch فالأخطاء تضيع.' } },
  { id: 'api', name: 'واجهة البرمجة', keys: ['api', 'endpoint', 'fetch', 'سيرفر'], w: {
    child: 'زي شباك التذاكر: إنت بتطلب حاجة معينة بطريقة متفق عليها، وبترجعلك إجابة.',
    life: 'زي المنيو في مطعم: مش بتروح المطبخ، بتختار من القايمة والويتر بيجيبلك.',
    example: 'const r = await fetch(\'/v1/lessons\');\nconst list = await r.json();',
    tech: 'الـ API عقد بين طرفين: مسار (URL)، طريقة (GET/POST)، ومدخلات ومخرجات محددة.',
    mistake: 'غلطة شائعة: تفترض إن كل رد ناجح — لازم تفحص status (200/404/500) وتعالج الخطأ.' } },
  { id: 'database', name: 'قاعدة البيانات', keys: ['قاعدة بيانات', 'sql', 'جدول', 'database'], w: {
    child: 'زي خزانة ملفات منظمة بعناوين: كل درج فيه نوع واحد، ومكتوب عليه إيه اللي جواه.',
    life: 'زي دفتر المدرسة: صفحة للطلاب، صفحة للدرجات، والربط بينهم برقم الطالب.',
    example: 'SELECT name FROM students WHERE grade >= 50;',
    tech: 'قاعدة البيانات بتخزن بيانات في جداول صفوف وأعمدة، وبتستعلم عنها بـ SQL بمفاتيح تربط الجداول.',
    mistake: 'غلطة شائعة: تخزن نفس المعلومة في مكانين، فتبقى متضاربة بعد أول تعديل.' } },
  { id: 'git', name: 'الحفظ والإصدارات', keys: ['git', 'commit', 'فرع', 'branch', 'github'], w: {
    child: 'زي لعبة فيها نقاط حفظ: كل مرة تحفظ، تقدر ترجع لنقطة قديمة لو خربت حاجة.',
    life: 'زي نسخ الواجب قبل التعديل: لو خربت، عندك النسخة القديمة سليمة.',
    example: 'git add .\ngit commit -m "أضفت درس الحلقات"',
    tech: 'Git بيحفظ تاريخ التغييرات في commits، والفروع بتخليك تجرب بأمان وتدمج بعدين.',
    mistake: 'غلطة شائعة: تشتغل على main على طول من غير فروع، وتلخبط الكود الشغال.' } },
  { id: 'error', name: 'الأخطاء', keys: ['خطأ', 'error', 'try', 'catch', 'debug', 'استثناء'], w: {
    child: 'زي لمبة التحذير في العربية: بتنور قبل ما المشكلة تكبر.',
    life: 'زي خطة بديلة في الرحلة: لو الطريق مقفول، عندك طريق تاني بدل ما تقف.',
    example: 'try {\n  JSON.parse(\'{\');\n} catch (e) {\n  console.log(\'بيانات غلط\');\n}',
    tech: 'الخطأ استثناء بيوقف التنفيذ، و try/catch بيمسكه ويعالج بدل ما البرنامج يقع.',
    mistake: 'غلطة شائعة: catch فاضي بيبلع الخطأ، فالمشكلة تفضل موجودة ومحدش يعرف.' } },
  { id: 'class', name: 'الكلاس', keys: ['class', 'كلاس', 'وراثة', 'oop', 'كائن'], w: {
    child: 'زي كتالوج عربية: الكتالوج وصف، وكل عربية بتتصنع منه نسخة مستقلة.',
    life: 'زي فورم التقديم: نفس الفورم بيتنسخ لأي حد، وكل واحد بيكتب بياناته.',
    example: 'class User {\n  constructor(name) { this.name = name; }\n}',
    tech: 'الكلاس قالب بيحدد خصائص ودوال، وكل instance نسخة مستقلة منه، والوراثة بتعيد استخدام القالب.',
    mistake: 'غلطة شائعة: تنسى this فالمتغير يبقى عام مش تابع للكائن.' } },
  { id: 'pointer', name: 'المؤشر', keys: ['مؤشر', 'pointer', 'reference', 'عنوان'], w: {
    child: 'زي رقم الشقة: إنت مش شايل الشقة معاك، شايل عنوانها وبتوصلها بيه.',
    life: 'زي رابط صفحة بدل ما تنسخ الصفحة كلها: الرابط بيوصلك لنفس المكان.',
    example: 'int x = 5;\nint* p = &x;\n*p = 7; // x بقت 7',
    tech: 'المؤشر متغير بيخزن عنوان في الذاكرة، و * بتقرا القيمة اللي على العنوان.',
    mistake: 'غلطة شائعة: تستخدم مؤشر مش مظبوط (null) فتحصل على crash، أو تنسى تحرر الذاكرة.' } },
  { id: 'recursion', name: 'الاستدعاء الذاتي', keys: ['recursion', 'استدعاء ذاتي', 'تكرار ذاتي'], w: {
    child: 'زي المرايا قدام بعض: كل مرايا بتعكس اللي بعدها، لحد ما توقف عند حد.',
    life: 'زي ما تعد درج سلم وتقول «الدرج ده + عدد درجات اللي فوقه»، لحد آخر درجة.',
    example: 'function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}',
    tech: 'الدالة بتنادي نفسها على مسألة أصغر، ولازم يكون فيه شرط توقف (base case).',
    mistake: 'غلطة شائعة: تنسى شرط التوقف فتحصل على stack overflow.' } },
  { id: 'complexity', name: 'التعقيد', keys: ['تعقيد', 'big o', 'o(n', 'كفاءة'], w: {
    child: 'مش مهم الكود يشتغل بس، مهم يشتغل وإنت عندك مليون عنصر برضه.',
    life: 'زي ما تدور على اسم في دفتر مش مرتب: بتقلب كل صفحة. لو الدفتر مرتب أبجديًا بتوصل أسرع بكتير.',
    example: 'for (let i = 0; i < n; i++) {} // O(n)',
    tech: 'التعقيد بيوصف إزاي وقت التنفيذ بيكبر مع حجم المدخلات: O(1) ثابت، O(n) خطي، O(n²) تربيعي.',
    mistake: 'غلطة شائعة: تحط حلقة جوه حلقة من غير داعي، فالتعقيد ينط من O(n) لـ O(n²).' } },
  { id: 'search', name: 'البحث', keys: ['بحث', 'binary search', 'linear search', 'يبحث'], w: {
    child: 'زي ما تدور على كلمة في قاموس: مش بتبدأ من أول صفحة، بتفتح في النص وتقرر فوق ولا تحت.',
    life: 'زي اللعبة «فكر في رقم من 1 لـ 100»: كل سؤال بيقصّر الاحتمالات للنص.',
    example: 'let lo = 0, hi = arr.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (arr[mid] === target) break;\n}',
    tech: 'البحث الخطي بيمشي عنصر عنصر O(n). البحث الثنائي بيشتغل على مصفوفة مرتبة وبيقسم النطاق لنص O(log n).',
    mistake: 'غلطة شائعة: تستخدم البحث الثنائي على مصفوفة مش مرتبة، فالنتيجة تبقى غلط.' } },
  { id: 'sort', name: 'الترتيب', keys: ['ترتيب', 'sort', 'bubble', 'merge'], w: {
    child: 'زي ما ترتب كروت في إيدك: تقارن كرتين وتستبدلهم لحد ما الترتيب يظبط.',
    life: 'زي ترتيب طابور حسب الطول: الأقصر يتقدم خطوة خطوة لحد ما يوصل مكانه.',
    example: 'for (let i = 0; i < n; i++)\n  for (let j = 0; j < n - i - 1; j++)\n    if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];',
    tech: 'خوارزميات الترتيب بتعيد ترتيب العناصر: الفقاعي O(n²) بسيط، الدمج O(n log n) أسرع على البيانات الكبيرة.',
    mistake: 'غلطة شائعة: تفترض إن sort() بترتب أرقام صح — افتراضيًا بترتب كنصوص فـ 10 تيجي قبل 2.' } },
  { id: 'css-box', name: 'صندوق العنصر', keys: ['padding', 'margin', 'box model', 'صندوق'], w: {
    child: 'كل عنصر في الصفحة صندوق: المحتوى جواه، حواليه حشوة، وحوالينها إطار، وبره كله مسافة.',
    life: 'زي لوحة معلقة على الحيطة: الصورة جوه البرواز (padding)، البرواز نفسه (border)، والمسافة بينها وبين اللوحة اللي جنبها (margin).',
    example: 'div { padding: 16px; border: 1px solid; margin: 12px; }',
    tech: 'box-sizing: border-box بيخلي العرض شامل الحشوة والإطار، فالحسابات تبقى أسهل.',
    mistake: 'غلطة شائعة: تنسى box-sizing فتطلع العناصر أعرض من المتوقع وتكسر التخطيط.' } },
  { id: 'flex', name: 'التخطيط', keys: ['flex', 'grid', 'تخطيط', 'تجاوب'], w: {
    child: 'زي ما ترص كراسي في صف: تقول «اتوزعوا بالتساوي» فيتوزعوا لوحدهم.',
    life: 'زي أدراج مطبخ: بتقسم المساحة بالتساوي مهما كان حجم المطبخ.',
    example: 'div { display: flex; gap: 12px; }',
    tech: 'Flexbox بيوزع العناصر في اتجاه واحد (صف أو عمود)، و Grid بيوزع في صفوف وأعمدة.',
    mistake: 'غلطة شائعة: تستخدم عرض ثابت بالبكسل بدل مساحة مرنة، فالتصميم يتكسر على الموبايل.' } },
  { id: 'ml', name: 'تدريب الموديل', keys: ['موديل', 'تدريب', 'machine learning', 'ذكاء اصطناعي', 'تصنيف'], w: {
    child: 'زي ما تعلّم طفل يشوف القطة: توريه صور كتير وتصحح له، لحد ما يعرف لوحده.',
    life: 'زي ما تظبط ميزان بالمقارنة: تظبط شوية شوية لحد ما الأخطاء تقل.',
    example: 'for (let epoch = 0; epoch < 100; epoch++) {\n  // احسب الخطأ وعدّل الأوزان\n}',
    tech: 'التدريب بيقلل الخطأ بين التوقع والحقيقة بتعديل الأوزان خطوة خطوة (learning rate).',
    mistake: 'غلطة شائعة: تقيس على بيانات التدريب بس — لازم بيانات اختبار منفصلة عشان تعرف الموديل بيتعلم ولا بيحفظ.' } },
  { id: 'gameloop', name: 'حلقة اللعبة', keys: ['حلقة اللعبة', 'game loop', 'لعبة'], w: {
    child: 'زي نبض القلب: كل نبضة بتحدّث العالم وترسمه من جديد، وبسرعة عالية جدًا تحس إنها حركة.',
    life: 'زي فيلم بيتحرك 60 صورة في الثانية، كل صورة بتحسب مكان الجرافيك من جديد.',
    example: 'function loop() {\n  update();\n  draw();\n  requestAnimationFrame(loop);\n}',
    tech: 'حلقة اللعبة بتكرر: قراءة الإدخال، تحديث الحالة، الرسم — بمعدل ثابت (frame rate).',
    mistake: 'غلطة شائعة: تحسب الحركة بعدد اللفات مش بالوقت، فاللعبة تبقى سريعة على جهاز وبطيئة على تاني.' } },
  { id: 'ux', name: 'تجربة المستخدم', keys: ['تجربة المستخدم', 'ux', 'تباين', 'قابلية'], w: {
    child: 'زي باب محل بيفتح لبره بسهولة: إنت مش بتفكر إزاي تفتحه، بتفتحه.',
    life: 'زي لافتات المطار: واضحة من أول نظرة، ومفيش حد محتاج يسأل حد.',
    example: 'زر واضح + تباين كافي + مسافات مريحة = المستخدم يوصل لهدفه بسرعة',
    tech: 'الـ UX بيقيس سهولة ووضوح الرحلة: تباين 4.5:1 على الأقل للنص، مسافات مريحة، وأزرار واضحة.',
    mistake: 'غلطة شائعة: تعتمد على اللون بس للدلالة (أحمر = خطأ)، فمستخدم مصاب بعمى الألوان يضيع.' } },
  { id: 'mobile', name: 'شاشات الموبايل', keys: ['شاشة', 'موبايل', 'react native', 'mobile'], w: {
    child: 'شاشتك في جيبك: مساحة صغيرة، فكل حاجة لازم تكون واضحة ولمسة واحدة.',
    life: 'زي شباك صغير في حيطة: لازم تحط المهم قدام والعناصر الكبيرة تبقى في المتناول.',
    example: 'View + Text + ScrollView = شاشة موبايل',
    tech: 'تطبيق الموبايل بيبني واجهة من مكوّنات أصلية (View/Text)، والحالة بتتغير فالشاشة بتتحدث.',
    mistake: 'غلطة شائعة: تعمل عناصر صغيرة قريبة من بعض، فاللمسة الغلط تحصل بسهولة.' } },
  { id: 'interview', name: 'المقابلات', keys: ['مقابلة', 'cv', 'سيرة', 'تفاوض'], w: {
    child: 'زي أول يوم في نادي: بتعرّف نفسك في دقيقة، وبتسمع الأسئلة، وبتبان واثق مش مبالغ.',
    life: 'زي عرض منتج: بتقول عملت إيه، لمين، وإيه النتيجة — مش بتحكي كل التفاصيل.',
    example: 'اسمك + آخر مشروع + التقنيات + إيه اللي بتتعلمه دلوقتي (30 ثانية)',
    tech: 'المقابلة بتقيس التفكير والتواصل: تسمع السؤال، تسأل توضيح، تفكر بصوت عالي، وتختبر الحل.',
    mistake: 'غلطة شائعة: تجاوب على طول من غير ما تسأل عن المدخلات وحالات الحدود.' } },
];

window.LESSON_CONCEPTS = {
  'js-02': ['loop', 'variable'],
  'js-03': ['condition'],
  'js-05': ['function'],
  'js-07': ['array'],
  'js-09': ['object'],
  'js-11': ['event', 'dom'],
  'py-02': ['variable', 'condition'],
  'py-04': ['loop', 'function'],
  'css-03': ['css-box'],
  'css-05': ['flex'],
  'alg-02': ['complexity'],
  'alg-03': ['search'],
  'alg-04': ['sort'],
  'cpp-04': ['pointer'],
  'react-02': ['component', 'state'],
  'backend-02': ['api'],
  'databases-02': ['database'],
  'git-02': ['git']
};


/* ===== anim.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — algorithm animation: sorting and searching, step by step */
(function () {
  const ALGOS = {
    bubble: { name: 'الترتيب الفقاعي', kind: 'sort', build: bubble },
    selection: { name: 'الترتيب بالاختيار', kind: 'sort', build: selection },
    merge: { name: 'الترتيب بالدمج', kind: 'sort', build: merge },
    linear: { name: 'البحث الخطي', kind: 'search', build: linear },
    binary: { name: 'البحث الثنائي', kind: 'search', build: binary }
  };

  function bubble(a) {
    const f = [], n = a.length, arr = a.slice();
    let cmp = 0, swp = 0;
    f.push({ arr: arr.slice(), msg: 'بنبدأ من أول عنصر، ونقارن كل عنصر باللي جنبه.', cmp, swp });
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [j, j + 1], msg: 'بنقارن ' + arr[j] + ' و ' + arr[j + 1] + '.', cmp, swp });
        if (arr[j] > arr[j + 1]) {
          const t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t; swp++;
          f.push({ arr: arr.slice(), hot: [j, j + 1], msg: 'الأكبر قبل الأصغر → بنبدّلهم.', cmp, swp });
        }
      }
      f.push({ arr: arr.slice(), sortedFrom: n - 1 - i, msg: 'أكبر عنصر وصل لآخر مكانه.', cmp, swp });
    }
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — المصفوفة مرتبة.', cmp, swp });
    return f;
  }

  function selection(a) {
    const f = [], arr = a.slice(), n = arr.length;
    let cmp = 0, swp = 0;
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      f.push({ arr: arr.slice(), hot: [i], msg: 'بنفترض إن أصغر عنصر هو ' + arr[i] + '، وندور على أصغر منه.', cmp, swp });
      for (let j = i + 1; j < n; j++) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [min, j], msg: 'بنقارن ' + arr[j] + ' بـ ' + arr[min] + '.', cmp, swp });
        if (arr[j] < arr[min]) { min = j; f.push({ arr: arr.slice(), hot: [min], msg: 'لقينا أصغر: ' + arr[j] + '.', cmp, swp }); }
      }
      if (min !== i) { const t = arr[i]; arr[i] = arr[min]; arr[min] = t; swp++; f.push({ arr: arr.slice(), hot: [i, min], msg: 'بنحط أصغر عنصر في مكانه.', cmp, swp }); }
    }
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — كل مكان فيه أصغر عنصر منه.', cmp, swp });
    return f;
  }

  function merge(a) {
    const f = [], arr = a.slice();
    let cmp = 0, swp = 0;
    function ms(lo, hi) {
      if (hi - lo < 1) return;
      const mid = Math.floor((lo + hi) / 2);
      f.push({ arr: arr.slice(), range: [lo, hi], msg: 'بنقسّم الجزء من ' + lo + ' لـ ' + hi + ' نصين.', cmp, swp });
      ms(lo, mid); ms(mid + 1, hi);
      const left = arr.slice(lo, mid + 1), right = arr.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [k], range: [lo, hi], msg: 'بنقارن ' + left[i] + ' و ' + right[j] + ' ونحط الأصغر.', cmp, swp });
        arr[k++] = left[i] <= right[j] ? left[i++] : right[j++]; swp++;
      }
      while (i < left.length) { arr[k++] = left[i++]; swp++; }
      while (j < right.length) { arr[k++] = right[j++]; swp++; }
      f.push({ arr: arr.slice(), range: [lo, hi], msg: 'اتدمج النصين بالترتيب.', cmp, swp });
    }
    ms(0, arr.length - 1);
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — الدمج بيبني ترتيب من أجزاء مرتبة.', cmp, swp });
    return f;
  }

  function linear(a, target) {
    const f = [], arr = a.slice();
    let cmp = 0;
    f.push({ arr: arr.slice(), msg: 'البحث الخطي بيمشي عنصر عنصر لحد ما يلاقي ' + target + '.', cmp, swp: 0, target });
    for (let i = 0; i < arr.length; i++) {
      cmp++;
      f.push({ arr: arr.slice(), hot: [i], msg: 'بنفحص ' + arr[i] + (arr[i] === target ? ' → لقيناه!' : ' مش هو.'), cmp, swp: 0, target });
      if (arr[i] === target) { f.push({ arr: arr.slice(), found: i, msg: 'العنصر موجود في المكان ' + i + '.', cmp, swp: 0, target }); return f; }
    }
    f.push({ arr: arr.slice(), msg: 'مش موجود في المصفوفة.', cmp, swp: 0, target, done: true });
    return f;
  }

  function binary(a, target) {
    const arr = a.slice().sort((x, y) => x - y), f = [];
    let cmp = 0, lo = 0, hi = arr.length - 1;
    f.push({ arr: arr.slice(), msg: 'البحث الثنائي بيشتغل على مصفوفة مرتبة: بنبدأ من النص.', cmp, swp: 0, target, range: [lo, hi] });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      cmp++;
      f.push({ arr: arr.slice(), hot: [mid], range: [lo, hi], msg: 'بنبص على النص: ' + arr[mid] + '.', cmp, swp: 0, target });
      if (arr[mid] === target) { f.push({ arr: arr.slice(), found: mid, range: [lo, hi], msg: 'لقيناه في المكان ' + mid + ' بـ ' + cmp + ' مقارنة.', cmp, swp: 0, target }); return f; }
      if (arr[mid] < target) { lo = mid + 1; f.push({ arr: arr.slice(), range: [lo, hi], msg: arr[mid] + ' أصغر من ' + target + ' → نروح للنص اليمين.', cmp, swp: 0, target }); }
      else { hi = mid - 1; f.push({ arr: arr.slice(), range: [lo, hi], msg: arr[mid] + ' أكبر من ' + target + ' → نروح للنصف الشمال.', cmp, swp: 0, target }); }
    }
    f.push({ arr: arr.slice(), msg: 'مش موجود.', cmp, swp: 0, target, done: true });
    return f;
  }

  let timer = null;
  function renderAnim() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>حركة الخوارزميات</h2><p>شوف الخوارزمية بتفكر خطوة خطوة — كل خطوة مشروحة بالعربي.</p></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="animTabs"></div>
      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
          <button class="btn btn-primary btn-sm" id="animPlay">شغّل</button>
          <button class="btn btn-ghost btn-sm" id="animStep">خطوة</button>
          <button class="btn btn-ghost btn-sm" id="animReset">من الأول</button>
          <button class="btn btn-ghost btn-sm" id="animNew">مصفوفة جديدة</button>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)">السرعة
            <input type="range" id="animSpeed" min="120" max="1400" value="600" step="60" style="width:110px"></label>
          <span id="animCount" style="font-size:12.5px;color:var(--muted)"></span>
        </div>
        <div id="animBars" style="display:flex;gap:6px;align-items:flex-end;height:180px;padding:8px 0"></div>
        <p id="animMsg" style="margin:14px 0 0;font-size:14px;line-height:1.8;color:#e9e5ff;min-height:44px"></p>
        <div id="animLegend" style="margin-top:10px;font-size:12.5px;color:var(--muted)"></div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="crumb">إيه اللي بتشوفه</div>
        <p style="color:var(--muted);font-size:13.5px;margin:0">العمود البنفسجي هو العنصر اللي بنقارنه دلوقتي، والأخضر اللي وصل مكانه. العدادات تحت بتوريك عدد المقارنات والتبديلات — منها تفهم ليه O(n²) أبطأ من O(n log n).</p>
      </div>
    </section>`;
    const tabs = app.querySelector('#animTabs');
    let cur = 'bubble', frames = [], idx = 0, vals = [];

    Object.keys(ALGOS).forEach((k) => {
      const b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.textContent = ALGOS[k].name;
      b.onclick = () => { cur = k; paintTabs(); reset(); };
      b.dataset.k = k;
      tabs.appendChild(b);
    });
    function paintTabs() {
      [].forEach.call(tabs.children, (b) => { b.className = 'btn btn-sm ' + (b.dataset.k === cur ? 'btn-primary' : 'btn-ghost'); });
    }
    function newArray() {
      vals = [];
      for (let i = 0; i < 12; i++) vals.push(5 + Math.floor(Math.random() * 45));
      if (ALGOS[cur].kind === 'search') vals = vals.slice(0, 10);
    }
    function reset() {
      stop();
      if (!vals.length) newArray();
      const target = ALGOS[cur].kind === 'search' ? vals[Math.floor(Math.random() * vals.length)] : null;
      frames = ALGOS[cur].build(vals, target);
      idx = 0;
      draw();
    }
    function draw() {
      const fr = frames[idx] || frames[frames.length - 1];
      const box = app.querySelector('#animBars');
      const max = Math.max.apply(null, fr.arr);
      box.innerHTML = fr.arr.map((v, i) => {
        const h = Math.round((v / max) * 150) + 18;
        let bg = 'linear-gradient(180deg,#6d5bd0,#4b3fa0)';
        if (fr.hot && fr.hot.indexOf(i) !== -1) bg = 'linear-gradient(180deg,#a78bfa,#7c5cff)';
        if (fr.found === i) bg = 'linear-gradient(180deg,#4ade80,#16a34a)';
        if (fr.done && fr.found === undefined && !fr.target) bg = 'linear-gradient(180deg,#4ade80,#16a34a)';
        return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px">' +
          '<span style="font-size:11px;color:#cfc9ee">' + v + '</span>' +
          '<div style="width:100%;height:' + h + 'px;border-radius:6px;background:' + bg + '"></div></div>';
      }).join('');
      app.querySelector('#animMsg').textContent = fr.msg;
      app.querySelector('#animCount').textContent = 'مقارنات: ' + (fr.cmp || 0) + ' · تبديلات: ' + (fr.swp || 0) + ' · خطوة ' + (idx + 1) + '/' + frames.length;
      app.querySelector('#animLegend').textContent = ALGOS[cur].kind === 'search' ? 'البحث على عنصر ' + fr.target + ' — المصفوفة مرتبة قبل البحث.' : '';
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } app.querySelector('#animPlay').textContent = 'شغّل'; }
    function play() {
      if (timer) { stop(); return; }
      app.querySelector('#animPlay').textContent = 'وقّف';
      const speed = 1500 - Number(app.querySelector('#animSpeed').value);
      timer = setInterval(() => {
        if (idx >= frames.length - 1) { stop(); return; }
        idx++; draw();
      }, Math.max(120, speed));
    }
    app.querySelector('#animPlay').onclick = play;
    app.querySelector('#animStep').onclick = () => { stop(); if (idx < frames.length - 1) { idx++; draw(); } };
    app.querySelector('#animReset').onclick = reset;
    app.querySelector('#animNew').onclick = () => { stop(); newArray(); reset(); };
    app.querySelector('#animSpeed').oninput = () => { if (timer) { stop(); play(); } };
    paintTabs(); newArray(); reset();
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    if (h.split('/')[0] === 'anim') renderAnim();
  }
  window.addEventListener('hashchange', () => setTimeout(handle, 0));
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="anim"]')) {
      const a = document.createElement('a');
      a.href = '#/anim'; a.dataset.nav = 'anim'; a.textContent = 'الخوارزميات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 420);
})();


/* ===== notify.js?v=mc16n5 ===== */
/* MAHMOUD CODE — module 18: notifications (bell, center, settings) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var TYPES = [
    ['lesson_new', 'درس جديد'], ['achievement', 'الإنجازات'], ['forum_reply', 'ردود المنتدى'],
    ['answer_accepted', 'أفضل إجابة'], ['challenge', 'التحديات'], ['community', 'المجموعات والغرف'], ['admin', 'إشعارات إدارية']
  ];
  var available = null;
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    if (r.status === 404) { var e404 = new Error('not_found'); e404.code = 'not_found'; e404.missing = true; throw e404; }
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || '';
      throw e;
    }
    return j;
  }
  function when(s) {
    if (!s) return '';
    var d = new Date(s), diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'دلوقتي';
    if (diff < 3600) return Math.floor(diff / 60) + ' دقيقة';
    if (diff < 86400) return Math.floor(diff / 3600) + ' ساعة';
    return Math.floor(diff / 86400) + ' يوم';
  }

  async function probe() {
    if (available !== null) return available;
    if (!token()) return (available = false);
    try { await api('/me/notifications?limit=1'); available = true; }
    catch (e) { available = !e.missing; }
    return available;
  }

  var lastBellAt = 0, bellP = null;
  async function bell(force) {
    var stats = document.getElementById('topstats');
    if (!stats || !token()) return;
    /* the many boot timers used to fire a request each: one network call per 30s */
    if (!force && bellP && Date.now() - lastBellAt < 30000) return bellP;
    lastBellAt = Date.now();
    bellP = bellNow(stats);
    return bellP;
  }
  async function bellNow(stats) {
    var ok = await probe();
    if (!ok) return;
    var chip = stats.querySelector('[data-bell]');
    if (!chip) {
      chip = document.createElement('a');
      chip.href = '#/notifications';
      chip.dataset.bell = '1';
      chip.style.cssText = 'position:relative;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.06);text-decoration:none;font-size:15px';
      chip.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.2L4.2 16h15.6L18 12.2V9a6 6 0 0 0-6-6z"/><path d="M9.6 19a2.4 2.4 0 0 0 4.8 0"/></svg>';
      stats.insertBefore(chip, stats.firstChild);
    }
    try {
      var j = await api('/me/notifications?unread=1&limit=1');
      var unread = (j.unread_count != null ? j.unread_count : (j.unread || 0));
      var badge = chip.querySelector('span');
      if (unread > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.style.cssText = 'position:absolute;top:-4px;left:-4px;background:#ff5ea8;color:#fff;font-size:10px;font-weight:800;border-radius:999px;padding:1px 5px';
          chip.appendChild(badge);
        }
        badge.textContent = unread > 9 ? '9+' : String(unread);
      } else if (badge) badge.remove();
    } catch (e) { }
  }

  async function renderCenter(filter) {
    var app = document.getElementById('app');
    if (!localStorage.getItem('mcode.token')) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:32px"><div class="crumb">محتاج حساب</div><h3 style="margin:10px 0">الإشعارات بتفتح بعد تسجيل الدخول</h3><p style="color:var(--muted);font-size:13px">سجّل دخول عشان تشوف إشعاراتك — الحساب بيحفظها على السيرفر.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a><a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب إشعاراتك…</div></section>';
    var j;
    try { j = await api('/me/notifications?limit=50' + (filter === 'unread' ? '&unread=1' : '')); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>' +
        (!localStorage.getItem('mcode.token') ? 'الإشعارات بتفتح بعد تسجيل الدخول' : e.missing ? 'الإشعارات لسه مش متوصلة' : 'مش قادر أجيب الإشعارات') + '</h3>' +
        '<p style="color:var(--muted)">' + (!localStorage.getItem('mcode.token') ? 'سجّل دخول عشان تشوف إشعاراتك — الحساب بيحفظها على السيرفر.' : e.missing ? 'الخدمة دي هتشتغل أول ما الـAPI بتاعها يوصل — الواجهة جاهزة.' : esc(e.message)) + '</p>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">الحساب</a><button class="btn btn-ghost btn-sm" id="ntRetry">حاول تاني</button></div></div></section>';
      var rb = document.getElementById('ntRetry');
      if (rb) rb.onclick = function () { renderCenter(filter); };
      return;
    }
    var list = j.notifications || j.items || [];
    var unread = j.unread_count != null ? j.unread_count : (j.unread || 0);
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>الإشعارات</h2><p>' + (unread ? unread + ' غير مقروء' : 'كله مقروء') + '</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ' + (filter === 'unread' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="#/notifications?f=unread">غير المقروء</a>' +
      '<a class="btn ' + (filter !== 'unread' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="#/notifications">الكل</a>' +
      '<button class="btn btn-ghost btn-sm" id="ntRead">علّم الكل مقروء</button>' +
      '<a class="btn btn-ghost btn-sm" href="#/notifications/settings">الإعدادات</a></div></div>' +
      (list.length ? '<div class="card">' + list.map(function (n) {
        var t = n.title || n.text || '';
        return '<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line);' + ((n.read || n.read_at) ? 'opacity:.7' : '') + '">' +
          '<span style="font-size:16px">' + (n.icon || '🔔') + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + (n.link ? '<a href="' + esc(n.link) + '" style="color:inherit">' + esc(t) + '</a>' : esc(t)) + '</div>' +
          (n.body ? '<div class="crumb" style="margin-top:2px">' + esc(String(n.body).slice(0, 140)) + '</div>' : '') +
          '<div class="crumb" style="margin-top:2px">' + esc(when(n.created_at)) + (n.kind ? ' · ' + esc(n.kind) : '') + '</div></div>' +
          (!(n.read || n.read_at) ? '<button class="btn btn-ghost btn-sm" data-read="' + esc(n.id) + '">اقراها</button>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:30px"><h3>مفيش إشعارات</h3><p style="color:var(--muted)">لما يحصل حاجة جديدة هتلاقيها هنا.</p></div>') +
      '</section>';
    var readAll = document.getElementById('ntRead');
    if (readAll) readAll.onclick = async function () {
      readAll.disabled = true;
      try { await api('/me/notifications/read-all', { method: 'POST', body: {} }); renderCenter(filter); bell(); }
      catch (e) { readAll.disabled = false; toast(e.message, 'err'); }
    };
    app.querySelectorAll('[data-read]').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try { await api('/me/notifications/' + encodeURIComponent(b.dataset.read) + '/read', { method: 'POST', body: {} }); renderCenter(filter); bell(); }
        catch (e) { b.disabled = false; }
      };
    });
  }

  async function renderSettings() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب إعداداتك…</div></section>';
    var s = {};
    try { s = (await api('/me/notification-prefs')).prefs || {}; }
    catch (e) {
      if (!e.missing) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>'; return; }
      s = {};
    }
    var prefs = s || {};
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>إعدادات الإشعارات</h2><p>اختار إيه اللي يوصلك.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/notifications">الإشعارات</a></div>' +
      '<div class="card">' + TYPES.map(function (t) {
        var on = prefs[t[0]] !== false;
        return '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)"><div style="flex:1;font-size:13.5px">' + t[1] + '</div>' +
          '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-type="' + t[0] + '" ' + (on ? 'checked' : '') + '> يوصلك</label></div>';
      }).join('') +
      '<div style="display:flex;gap:8px;margin-top:14px;align-items:center"><button class="btn btn-primary btn-sm" id="ntSave">حفظ</button><span id="ntMsg" style="font-size:13px"></span></div></div></section>';
    document.getElementById('ntSave').onclick = async function () {
      var body = {}, msg = document.getElementById('ntMsg');
      document.querySelectorAll('[data-type]').forEach(function (c) { body[c.dataset.type] = c.checked; });
      this.disabled = true;
      try { await api('/me/notification-prefs', { method: 'PUT', body: { prefs: body } }); msg.style.color = '#4ade80'; msg.textContent = 'اتحفظ ✔'; }
      catch (e) { msg.style.color = '#f87171'; msg.textContent = e.missing ? 'الإعدادات هتشتغل أول ما الـAPI يوصل.' : e.message; }
      this.disabled = false;
    };
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    var f = (location.hash.split('?')[1] || '').indexOf('f=unread') >= 0 ? 'unread' : 'all';
    if (parts[0] === 'notifications' && parts[1] === 'settings') return renderSettings();
    if (parts[0] === 'notifications') return renderCenter(f);
    bell();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000].forEach(function (t) { setTimeout(handle, t); }); });
  function watchStats() {
    var stats = document.getElementById('topstats');
    if (!stats || stats.dataset.bellWatch) return;
    stats.dataset.bellWatch = '1';
    new MutationObserver(function () { if (!stats.querySelector('[data-bell]')) setTimeout(bell, 50); }).observe(stats, { childList: true });
  }
  setTimeout(function () {
    watchStats();
    [0, 600, 1500, 3000].forEach(function (t) { setTimeout(bell, t); });
    [0, 300, 700, 1400, 2200, 3200].forEach(function (t) { setTimeout(handle, t); });
    setInterval(bell, 60000);
  }, 700);
  if (window.mcRoute) { window.mcRoute('notifications', handle); }
})();


/* ===== lab.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — module 17: learning tools */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var TABS = [
    { id: 'terminal', ico: '💻', title: 'Terminal' },
    { id: 'regex', ico: '🔍', title: 'Regex' },
    { id: 'color', ico: '🎨', title: 'ألوان' },
    { id: 'markdown', ico: '📝', title: 'Markdown' },
    { id: 'notes', ico: '🗒', title: 'ملاحظات' },
    { id: 'focus', ico: '⏱', title: 'تركيز' },
    { id: 'responsive', ico: '📐', title: 'شاشات' },
    { id: 'api', ico: '🔌', title: 'API' }
  ];
  var tab = 'terminal';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ls(k, d) { try { var v = localStorage.getItem('mc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem('mc.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ---- terminal ---- */
  var FS = { '/': ['home'], '/home': ['student'] };
  function termRun(cmd) {
    var p = ['/home/student'], out = [];
    var c = String(cmd || '').trim();
    if (!c) return '';
    var parts = c.split(/\s+/), b = parts[0];
    if (b === 'help') return 'الأوامر: pwd · ls · cd · mkdir · touch · cat · echo · whoami · date · clear';
    if (b === 'pwd') return '/home/student';
    if (b === 'whoami') return 'student';
    if (b === 'date') return new Date().toLocaleString('ar-EG');
    if (b === 'ls') return 'notes.txt  practice.js';
    if (b === 'cat') return parts[1] === 'notes.txt' ? 'أول ملاحظة في الترمنال 🐧' : parts[1] === 'practice.js' ? 'console.log("hello");' : 'cat: ' + (parts[1] || '') + ': No such file';
    if (b === 'echo') return parts.slice(1).join(' ');
    if (b === 'mkdir' || b === 'touch') return '';
    if (b === 'git') return parts[1] === 'status' ? 'On branch main — nothing to commit, working tree clean' : 'git: ' + (parts[1] || '') + ' مدعوم جزئيًا (status/branch/log)';
    if (b === 'clear') return '__CLEAR__';
    return b + ': command not found — جرّب help';
  }
  function toolTerminal() {
    var hist = ls('termhist', []);
    return '<div class="card"><div class="crumb">Terminal محاكي — آمن تمامًا، بيشتغل جوه المتصفح</div>' +
      '<div id="tmOut" style="margin-top:10px;background:#05050b;border:1px solid var(--line);border-radius:10px;padding:12px;min-height:180px;max-height:300px;overflow:auto;font-family:var(--mono);font-size:12.5px;direction:ltr;text-align:left">' +
      hist.map(function (h) { return '<div>' + esc(h) + '</div>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;direction:ltr"><span dir="ltr" style="font-family:var(--mono);font-size:12.5px;color:var(--muted);white-space:nowrap">student:~$</span>' +
      '<input id="tmIn" dir="ltr" placeholder="help" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:8px;color:#eee;font-family:var(--mono)"></div></div>';
  }

  /* ---- regex ---- */
  function toolRegex() {
    return '<div class="card"><div class="crumb">Regex Playground</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="rxPat" value="\\d+" dir="ltr" placeholder="pattern" style="flex:1;min-width:160px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:9px;color:#eee;font-family:var(--mono)">' +
      '<input id="rxFlags" value="g" dir="ltr" placeholder="flags" style="width:80px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:9px;color:#eee;font-family:var(--mono)"></div>' +
      '<textarea id="rxText" rows="4" dir="ltr" style="width:100%;margin-top:10px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:var(--mono)">order 123 shipped on 2026-12-27, total 450 EGP</textarea>' +
      '<div id="rxOut" style="margin-top:10px;font-size:13px"></div></div>';
  }

  /* ---- color ---- */
  function toolColor() {
    return '<div class="card"><div class="crumb">Color Playground</div>' +
      '<div style="display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;align-items:center">' +
      '<input type="color" id="clr" value="#7c5cff" style="width:64px;height:64px;border:none;background:none">' +
      '<div id="clrOut" style="font-family:var(--mono);font-size:13px"></div></div>' +
      '<div id="clrPal" style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"></div></div>';
  }

  /* ---- markdown ---- */
  function mdToHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/^### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^## (.*)$/gm, '<h3>$1</h3>')
      .replace(/^# (.*)$/gm, '<h2>$1</h2>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.*)$/gm, '<li>$1</li>')
      .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
      .replace(/\n{2,}/g, '<br><br>')
      .replace(/\n/g, '<br>');
  }
  function toolMarkdown() {
    return '<div class="card"><div class="crumb">Markdown Editor</div>' +
      '<div class="grid g2" style="gap:10px;margin-top:10px"><textarea id="mdIn" rows="12" dir="ltr" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:var(--mono)"># عنوان\n\n- نقطة أولى\n- نقطة تانية\n\n**نص عريض** و`كود`</textarea>' +
      '<div id="mdOut" style="background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:10px;padding:12px;min-height:200px;font-size:14px"></div></div></div>';
  }

  /* ---- notes / journal ---- */
  async function notesApi(p, o) {
    o = o || {};
    var tok = '';
    try { tok = localStorage.getItem('mcode.token') || ''; } catch (e) {}
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }
  function toolNotes() {
    var n = [];
    return '<div class="card"><div class="crumb">ملاحظات ومذكرات التعلم (على جهازك)</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="jnTitle" placeholder="عنوان الملاحظة" style="flex:1;min-width:140px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee">' +
      '<button class="btn btn-primary btn-sm" id="jnAdd">احفظ</button></div>' +
      '<textarea id="jnBody" rows="3" placeholder="اكتب اللي فهمته…" style="width:100%;margin-top:8px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></textarea>' +
      '<div id="jnList" style="margin-top:12px"><span class="crumb">بجيب ملاحظاتك…</span></div></div>';
  }

  /* ---- focus ---- */
  function toolFocus() {
    return '<div class="card" style="text-align:center"><div class="crumb">وضع التركيز (بومودورو)</div>' +
      '<h2 id="fcTime" style="font-size:44px;margin:14px 0;font-family:var(--mono)">25:00</h2>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="fcStart">ابدأ</button>' +
      '<button class="btn btn-ghost btn-sm" id="fcReset">تصفير</button>' +
      '<button class="btn btn-ghost btn-sm" data-min="50">50 دقيقة</button><button class="btn btn-ghost btn-sm" data-min="5">5 دقايق</button></div>' +
      '<div id="fcMsg" style="margin-top:10px;font-size:13px;color:var(--muted)"></div></div>';
  }

  /* ---- responsive ---- */
  function toolResponsive() {
    return '<div class="card"><div class="crumb">Responsive Tester</div>' +
      '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-w="390">390 موبايل</button><button class="btn btn-ghost btn-sm" data-w="768">768 تابلت</button><button class="btn btn-ghost btn-sm" data-w="1280">1280 لابتوب</button></div>' +
      '<div id="rsBox" style="margin-top:12px;display:flex;justify-content:center"><iframe id="rsFrame" src="index.html#/tracks" style="width:100%;max-width:100%;height:420px;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe></div></div>';
  }

  /* ---- api ---- */
  function toolApi() {
    return '<div class="card"><div class="crumb">API Playground — نقرأ من API المنصة (قراءة فقط)</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><select id="apPath" style="flex:1;min-width:180px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee">' +
      ['/stats', '/tracks', '/pricing', '/forum/threads?limit=3', '/skills/tree', '/career/paths', '/leaderboard'].map(function (p) { return '<option value="' + p + '">GET ' + p + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" id="apSend">ابعت</button></div>' +
      '<pre id="apOut" dir="ltr" style="margin-top:10px;background:#05050b;border:1px solid var(--line);border-radius:10px;padding:12px;max-height:320px;overflow:auto;font-size:12px;color:#cfe">اختار endpoint وابعت.</pre></div>';
  }

  function render() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>أدوات التعلم</h2><p>8 أدوات بتشتغل جوه المتصفح — من غير أي إعداد.</p></div><a class="btn btn-ghost btn-sm" href="#/playground">مختبر البرمجة</a></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' + TABS.map(function (t) {
        return '<button class="btn ' + (t.id === tab ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="' + t.id + '">' + t.ico + ' ' + t.title + '</button>';
      }).join('') + '</div><div id="labBox"></div></section>';
    var box = app.querySelector('#labBox');
    box.innerHTML = tab === 'terminal' ? toolTerminal() : tab === 'regex' ? toolRegex() : tab === 'color' ? toolColor() :
      tab === 'markdown' ? toolMarkdown() : tab === 'notes' ? toolNotes() : tab === 'focus' ? toolFocus() :
      tab === 'responsive' ? toolResponsive() : toolApi();
    app.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });

    if (tab === 'terminal') {
      var hist = ls('termhist', []);
      var out = box.querySelector('#tmOut');
      var input = box.querySelector('#tmIn');
      input.focus();
      input.onkeydown = function (ev) {
        if (ev.key !== 'Enter') return;
        var cmd = input.value.trim();
        var res = termRun(cmd);
        var h = ls('termhist', []);
        h.push('student:~$ ' + cmd);
        if (res === '__CLEAR__') h = [];
        else if (res) h.push(res);
        if (h.length > 60) h = h.slice(-60);
        ss('termhist', h);
        input.value = '';
        render();
      };
    }
    if (tab === 'regex') {
      var run = function () {
        var pat = box.querySelector('#rxPat').value, flags = box.querySelector('#rxFlags').value, txt = box.querySelector('#rxText').value;
        var o = box.querySelector('#rxOut');
        try {
          var re = new RegExp(pat, flags.indexOf('g') >= 0 ? flags : flags + 'g');
          var m = txt.match(re) || [];
          o.innerHTML = '<b>' + m.length + '</b> نتيجة: ' + (m.length ? m.slice(0, 12).map(function (x) { return '<code style="background:rgba(124,92,255,.18);padding:2px 6px;border-radius:6px;margin:0 3px">' + esc(x) + '</code>'; }).join('') : '<span style="color:var(--muted)">مفيش</span>');
        } catch (e) { o.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
      };
      ['#rxPat', '#rxFlags', '#rxText'].forEach(function (s) { box.querySelector(s).oninput = run; });
      run();
    }
    if (tab === 'color') {
      var clr = box.querySelector('#clr');
      var show = function () {
        var v = clr.value;
        var r = parseInt(v.slice(1, 3), 16), g = parseInt(v.slice(3, 5), 16), b = parseInt(v.slice(5, 7), 16);
        var lum = Math.round((0.2126 * r + 0.7152 * g + 0.0722 * b));
        box.querySelector('#clrOut').innerHTML = 'HEX <b>' + v + '</b><br>RGB <b>' + r + ',' + g + ',' + b + '</b><br>Luminance <b>' + lum + '</b> · ' + (lum > 140 ? 'فاتح (نص غامق)' : 'غامق (نص فاتح)');
        var pal = box.querySelector('#clrPal');
        pal.innerHTML = '';
        for (var i = 9; i >= 1; i--) {
          var f = i / 10;
          var rr = Math.round(255 + (r - 255) * f), gg = Math.round(255 + (g - 255) * f), bb = Math.round(255 + (b - 255) * f);
          var d = document.createElement('div');
          d.style.cssText = 'flex:1;height:38px;border-radius:8px;background:rgb(' + rr + ',' + gg + ',' + bb + ');border:1px solid var(--line)';
          pal.appendChild(d);
        }
      };
      clr.oninput = show; show();
    }
    if (tab === 'markdown') {
      var src = box.querySelector('#mdIn'), dst = box.querySelector('#mdOut');
      var upd = function () { dst.innerHTML = mdToHtml(src.value); };
      src.oninput = upd; upd();
    }
    if (tab === 'notes') {
      var host = box.querySelector('#jnList');
      var paint = async function () {
        try {
          var j = await notesApi('/me/notes');
          var list = j.notes || [];
          host.innerHTML = list.length ? list.map(function (x) {
            return '<div style="padding:9px 0;border-top:1px solid var(--line)"><b style="font-size:13.5px">' + esc(x.title || 'ملاحظة') + '</b>' +
              '<div class="crumb">' + esc(String(x.updated_at || x.created_at || '').slice(0, 16).replace('T', ' ')) + (x.lesson_id ? ' · ' + esc(x.lesson_id) : '') + '</div>' +
              '<p style="margin:4px 0 0;font-size:13px;color:var(--muted);white-space:pre-wrap">' + esc(x.text) + '</p>' +
              '<button class="btn btn-ghost btn-sm" data-jdel="' + esc(x.id) + '" style="margin-top:6px">حذف</button></div>';
          }).join('') : '<p style="color:var(--muted);margin:0">مفيش ملاحظات لسه.</p>';
          host.querySelectorAll('[data-jdel]').forEach(function (b) {
            b.onclick = async function () { try { await notesApi('/me/notes/' + encodeURIComponent(b.dataset.jdel), { method: 'DELETE' }); paint(); } catch (e) {} };
          });
        } catch (e) { host.innerHTML = '<p style="color:#f87171;margin:0">' + esc(e.message) + '</p>'; }
      };
      paint();
      box.querySelector('#jnAdd').onclick = async function () {
        var t = box.querySelector('#jnTitle').value.trim(), b = box.querySelector('#jnBody').value.trim();
        if (!t && !b) return;
        try { await notesApi('/me/notes', { method: 'POST', body: { text: b || t, title: t || undefined } }); box.querySelector('#jnTitle').value = ''; box.querySelector('#jnBody').value = ''; paint(); }
        catch (e) { alert(e.message); }
      };
    }
    if (tab === 'focus') {
      var left = 25 * 60, timer = null;
      var disp = box.querySelector('#fcTime'), msg = box.querySelector('#fcMsg');
      var paint = function () { disp.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
      paint();
      box.querySelector('#fcStart').onclick = function () {
        if (timer) { clearInterval(timer); timer = null; msg.textContent = 'اتوقف — كمّل لما تكون جاهز.'; return; }
        msg.textContent = 'مركّز… سيب الشاشة دي مفتوحة.';
        timer = setInterval(function () {
          left--;
          paint();
          if (left <= 0) {
            clearInterval(timer); timer = null;
            msg.innerHTML = 'خلصت! سجّل الجلسة من <a href="#/focus">صفحة التركيز</a> عشان تتحسب.';
          }
        }, 1000);
      };
      box.querySelector('#fcReset').onclick = function () { if (timer) { clearInterval(timer); timer = null; } left = 25 * 60; paint(); msg.textContent = ''; };
      box.querySelectorAll('[data-min]').forEach(function (b) {
        b.onclick = function () { if (timer) { clearInterval(timer); timer = null; } left = Number(b.dataset.min) * 60; paint(); msg.textContent = ''; };
      });
    }
    if (tab === 'responsive') {
      box.querySelectorAll('[data-w]').forEach(function (b) {
        b.onclick = function () {
          var f = box.querySelector('#rsFrame');
          f.style.width = b.dataset.w + 'px';
          f.style.maxWidth = '100%';
        };
      });
    }
    if (tab === 'api') {
      box.querySelector('#apSend').onclick = async function () {
        var p = box.querySelector('#apPath').value;
        var o = box.querySelector('#apOut');
        o.textContent = 'ببعت…';
        try {
          var r = await fetch(API + p);
          var j = await r.json();
          o.textContent = 'HTTP ' + r.status + '\n\n' + JSON.stringify(j, null, 2).slice(0, 4000);
        } catch (e) { o.textContent = 'خطأ: ' + e.message; }
      };
    }
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'tools') render();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="tools"]')) {
      var a = document.createElement('a');
      a.href = '#/tools'; a.dataset.nav = 'tools'; a.textContent = 'أدوات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('tools', handle);
})();


/* ===== phase2.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — phase 2: in-lesson tutor + playground upgrades (share link, error explain) */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(h) { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; }
  async function mentor(message, context) {
    const r = await fetch(API + '/mentor', {
      method: 'POST',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: JSON.stringify({ message: message, context: context || {} })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) {
      const code = (j.error && j.error.code) || ('http_' + r.status);
      const map = { authentication_required: 'لازم تسجل دخول عشان المدرّس يرد.', auth_required: 'لازم تسجل دخول عشان المدرّس يرد.', unauthorized: 'لازم تسجل دخول عشان المدرّس يرد.', rate_limited: 'وصلت لحد الرسايل النهاردة — جرّب بكرة.', quota_exceeded: 'وصلت لحد الرسايل النهاردة — جرّب بكرة.' };
      if (r.status === 401) throw new Error('لازم تسجل دخول عشان المدرّس يرد.');
      throw new Error(map[code] || (j.error && j.error.message) || 'مش قدرنا نوصل للمدرّس');
    }
    return j;
  }
  function lessonId() {
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    return m ? m[1].toLowerCase() : '';
  }
  function lessonInfo() {
    const id = lessonId();
    const C = window.CURRICULUM || [];
    for (const t of C) {
      const l = (t.lessons || []).filter((x) => x.id === id)[0];
      if (l) return { lesson: l, track: t };
    }
    return null;
  }
  function currentCode() {
    const cm = document.querySelector('.CodeMirror');
    if (cm && cm.CodeMirror) return cm.CodeMirror.getValue();
    const ta = document.getElementById('editor');
    return ta ? ta.value : '';
  }

  /* ---------- in-lesson tutor ---------- */
  function mountTutor() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#tutBox')) return;
    const info = lessonInfo();
    if (!info) return;
    if (!document.getElementById('lessonProse')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'tutBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div class="tutor-head"><div><div class="crumb">🧠 المدرّس — في الدرس ده</div>
        <p>بيشوف الدرس الحالي والكود اللي في المحرر، ويشرح على طول.</p></div>
        <button class="btn btn-ghost btn-sm" id="tutToggle">اسأل</button></div>
      <div id="tutBody" hidden>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <button class="btn btn-ghost btn-sm" data-q="اشرحلي الدرس ده ببساطة في 3 نقاط، وبعدها مثال صغير.">اشرح الدرس</button>
          <button class="btn btn-ghost btn-sm" data-q="اشرحلي الكود اللي كتبته سطر سطر، وقولي إيه الغلط لو فيه غلط.">اشرح كودي سطر سطر</button>
          <button class="btn btn-ghost btn-sm" data-q="الكود بتاعي مش بيشتغل. إيه أشهر سبب، وإزاي أتأكد منه؟">كودي مش شغال</button>
          <button class="btn btn-ghost btn-sm" data-q="اديني تمرين صغير زيادة على نفس الفكرة، ومتحلّهوش ليّا.">تمرين زيادة</button>
        </div>
        <div style="display:flex;gap:8px"><input id="tutQ" placeholder="اسأل أي حاجة عن الدرس…" style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#0a0a14;color:#eee">
          <button class="btn btn-primary btn-sm" id="tutAsk">اسأل</button></div>
        <div id="tutOut" style="margin-top:12px;font-size:13.5px;line-height:1.9;white-space:pre-wrap;color:#ded9f7"></div>
      </div>`;
    const anchor = document.getElementById('tutorBox') || document.getElementById('audioBox');
    if (anchor && anchor.parentNode === app) anchor.insertAdjacentElement('afterend', card);
    else app.appendChild(card);
    const body = card.querySelector('#tutBody');
    const out = card.querySelector('#tutOut');
    card.querySelector('#tutToggle').onclick = () => {
      body.hidden = !body.hidden;
      card.querySelector('#tutToggle').textContent = body.hidden ? 'اسأل' : 'إخفاء';
    };
    async function ask(q) {
      out.textContent = 'بيفكر…';
      try {
        const j = await mentor(q, { lesson_id: info.lesson.id, code: currentCode().slice(0, 4000) });
        out.textContent = j.reply || '';
      } catch (e) { out.textContent = '⚠️ ' + e.message; }
    }
    card.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => ask(b.dataset.q); });
    card.querySelector('#tutAsk').onclick = () => {
      const v = card.querySelector('#tutQ').value.trim();
      if (v) ask(v);
    };
    card.querySelector('#tutQ').onkeydown = (e) => { if (e.key === 'Enter') card.querySelector('#tutAsk').click(); };
  }

  /* ---------- playground upgrades ---------- */
  function mountPlayground() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#pgExtra')) return;
    if (!document.getElementById('pgRun')) return;
    const head = app.querySelector('.sec-head');
    const box = el(`<div class="card" id="pgExtra" style="margin-top:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-ghost btn-sm" id="pgShare">انسخ لينك التجربة</button>
        <button class="btn btn-ghost btn-sm" id="pgExplain">المدرّس يشرح الغلط</button>
        <span id="pgExtraOut" style="font-size:12.5px;color:var(--muted)"></span>
      </div>
      <div id="pgExplainOut" style="margin-top:10px;font-size:13.5px;line-height:1.9;white-space:pre-wrap;color:#ded9f7"></div>
    </div>`);
    app.appendChild(box);
    const out = box.querySelector('#pgExtraOut');
    const pm = (location.hash || '').match(/playground\/([^&?]+)/);
    if (pm) {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(pm[1])))));
        document.getElementById('pgHtml').value = d.h || '';
        document.getElementById('pgCss').value = d.c || '';
        document.getElementById('pgJs').value = d.j || '';
        const run = document.getElementById('pgRun');
        if (run) run.click();
        out.textContent = 'التجربة دي محمّلة من لينك مشترك.';
      } catch (e) { out.textContent = 'اللينك مش سليم.'; }
    }
    box.querySelector('#pgShare').onclick = async () => {
      const data = {
        h: document.getElementById('pgHtml').value,
        c: document.getElementById('pgCss').value,
        j: document.getElementById('pgJs').value
      };
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
      const url = location.origin + location.pathname + '#/playground/' + encodeURIComponent(payload);
      try { await navigator.clipboard.writeText(url); out.textContent = 'اتنسخ اللينك ✓'; }
      catch (e) { out.textContent = url.slice(0, 80); }
    };
    box.querySelector('#pgExplain').onclick = async () => {
      const res = box.querySelector('#pgExplainOut');
      const err = (document.getElementById('pgConsole') || {}).innerText || '';
      const code = 'HTML:\n' + document.getElementById('pgHtml').value + '\nCSS:\n' + document.getElementById('pgCss').value + '\nJS:\n' + document.getElementById('pgJs').value;
      res.textContent = 'بيفكر…';
      try {
        const j = await mentor('ده كودي في مساحة التجربة. رسايل الكونسول/الأخطاء:\n' + (err || '(مفيش أخطاء)') + '\n\nاشرح المشكلة بالعربي، وإيه السطر المسؤول، وإزاي أصلحها. متكتبش الحل كامل، خليك على التوجيه.', { code: code.slice(0, 4000) });
        res.textContent = j.reply || '';
      } catch (e) { res.textContent = '⚠️ ' + e.message; }
    };
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    const page = h.split('?')[0].split('/')[0];
    if (page === 'lesson') setTimeout(mountTutor, 60);
    if (page === 'playground') setTimeout(mountPlayground, 60);
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(handle, 700);
})();


/* ===== video.js?v=mc16v11 ===== */
/* MAHMOUD CODE — Smart Video Tutor: synced scenes over the lesson audio */
(function () {
  const TUTOR = {
    'fun-01': {
      audio: 'audio/fun-01.ogg',
      scenes: [
        { text: 'أهلاً بيك في أول درس. قبل أي كود، في حاجة أهم: الخوارزمية.', code: '// الخوارزمية = خطوات مرتبة', lang: 'js' },
        { text: 'الخوارزمية يعني خطوات مرتبة. لو مشيت عليها بالترتيب، بتوصل لحل المشكلة. خلاص، مفيش أكتر من كده.', code: '', lang: 'js' },
        { text: 'خد مثال من حياتك: إنت عايز تعمل شاي. الخطوات إيه؟', code: 'function makeTea() {', lang: 'js' },
        { text: 'هات الكوباية، حط فيها الماية، حط السكر، سخّن، حط التفل، استنى دقيقتين. لو عملتهم بترتيب مختلف، هتشرب حاجة تانية خالص.', code: 'function makeTea() {\n  boilWater();\n  addTea();\n  addSugar();\n  wait(2);\n}', lang: 'js' },
        { text: 'البرمجة نفس الفكرة بالظبط. الكمبيوتر مابيفهمش «اعمل شاي» — إنت لازم تقوله كل خطوة، وبالترتيب.', code: 'console.log("هات الكوباية");\nconsole.log("حط الماية");', lang: 'js' },
        { text: 'فخد القاعدة دي معاك: لو مش قادر تشرح المشكلة لصاحبك خطوة خطوة، مش هتقدر تكتبها للكمبيوتر.', code: '// القاعدة: خطوات واضحة قبل أي كود', lang: 'js' },
        { text: 'وعشان كده، قبل ما تكتب أي كود، اكتب الخطوات بالعربي العادي. بعدها بس حوّل كل خطوة لسطر كود.', code: '// 1) اكتب الخطوات\n// 2) حوّل كل خطوة لسطر كود', lang: 'js' }
      ],
      summary: ['الخوارزمية = خطوات مرتبة بتوصل لحل.', 'الكمبيوتر بينفّذ اللي بتقوله بالترتيب، مش اللي في دماغك.', 'اكتب الخطوات بالعربي قبل الكود.'],
      quiz: {
        q: 'إيه أول حاجة تعملها قبل ما تكتب أي كود؟',
        opts: ['تكتب خطوات الحل بالعربي', 'تفتح المحرر وتكتب على طول', 'تدور على مكتبة جاهزة'],
        a: 0,
        why: 'الخطوات الأول، وبعدها الكود. ده اللي بيوفر عليك أغلب الأخطاء.'
      }
    }
  };
  window.TUTOR = TUTOR;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* --- generic builder: any lesson that has narration audio gets a smart video --- */
  function stripTags(h) {
    return String(h == null ? '' : h)
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function splitLong(t, max) {
    const out = [];
    String(t).replace(/([.!؟])\s+/g, '$1\u0001').split('\u0001').forEach(function (part) {
      const words = part.trim().split(/\s+/).filter(Boolean);
      if (words.length <= max) { if (words.length) out.push(words.join(' ')); return; }
      for (let i = 0; i < words.length; i += max) out.push(words.slice(i, i + max).join(' '));
    });
    return out;
  }
  function findLesson(id) {
    const cur = window.CURRICULUM || [];
    for (let i = 0; i < cur.length; i++) {
      const ls = (cur[i] && cur[i].lessons) || [];
      for (let k = 0; k < ls.length; k++) if (ls[k] && ls[k].id === id) return ls[k];
    }
    return null;
  }
  function autoConf(id) {
    const les = findLesson(id);
    if (!les) return null;
    const scenes = [];
    const push = function (text, code) { if (text || code) scenes.push({ text: text || '', code: code || '' }); };
    const firstCode = (function () {
      const bs = les.blocks || [];
      for (let i = 0; i < bs.length; i++) if (bs[i] && bs[i].code) return bs[i].code;
      return '';
    })();
    const head = [stripTags(les.title || ''), stripTags(les.goal || '')].filter(Boolean).join(' — ');
    if (head) scenes.push({ text: head, code: firstCode });
    (les.blocks || []).forEach(function (b) {
      if (b.p) splitLong(stripTags(b.p), 26).forEach(function (t) { push(t, ''); });
      (b.list || []).forEach(function (li) { splitLong(stripTags(li), 26).forEach(function (t) { push(t, ''); }); });
      if (b.note) push('ملاحظة: ' + stripTags(b.note), '');
      if (b.tip) push('نصيحة: ' + stripTags(b.tip), '');
      if (b.code) push('الكود ده بيوضّح الفكرة:', b.code);
    });
    if (les.task) push('المطلوب منك: ' + stripTags(les.task), '');
    if (!scenes.length) return null;
    if (scenes.length < 3) return null;
    const merged = [];
    for (let i = 0; i < scenes.length; i++) {
      const sc = scenes[i];
      const words = (sc.text || '').trim().split(/\s+/).filter(Boolean).length;
      if (!sc.code && words < 8 && i < scenes.length - 1 && !scenes[i + 1].code) {
        scenes[i + 1] = { text: (sc.text + ' ' + scenes[i + 1].text).trim(), code: scenes[i + 1].code };
        continue;
      }
      merged.push(sc);
    }
    scenes.length = 0;
    merged.forEach(function (x) { scenes.push(x); });
    if (scenes.length > 28) {
      const keep = [];
      const step = scenes.length / 28;
      for (let i = 0; i < 28; i++) keep.push(scenes[Math.floor(i * step)]);
      scenes.length = 0;
      keep.forEach(function (x) { scenes.push(x); });
    }
    const summary = [];
    if (les.goal) summary.push(stripTags(les.goal));
    (les.checks || []).slice(0, 3).forEach(function (c) { if (c && c.label) summary.push(stripTags(c.label)); });
    if (!summary.length && les.task) summary.push(stripTags(les.task));
    return { scenes: scenes, summary: summary, quiz: null };
  }
  function isolateAr(html) {
    return String(html).replace(/[\u0600-\u06FF](?:[\u0600-\u06FF\s.,،؛:!؟()0-9A-Za-z_'"\-]*[\u0600-\u06FF])?/g, function (m) {
      return '<bdi dir="rtl">' + m + '</bdi>';
    });
  }
  function hl(code) {
    const parts = code.split(/(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|\b(?:function|const|let|var|return|if|else|for|while|console)\b|\b\d+\b)/g);
    return parts.map(function (tok) {
      if (!tok) return '';
      if (tok.indexOf('//') === 0) return '<span class="tk-cm">' + esc(tok) + '</span>';
      if (tok.charAt(0) === '"') return '<span class="tk-str">' + esc(tok) + '</span>';
      if (/^\d+$/.test(tok)) return '<span class="tk-num">' + esc(tok) + '</span>';
      if (/^(function|const|let|var|return|if|else|for|while|console)$/.test(tok)) return '<span class="tk-kw">' + esc(tok) + '</span>';
      return esc(tok);
    }).join('');
  }

  function mount() {
    const app = document.getElementById('app');
    if (!app) return;
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    if (!m) return;
    const id = m[1].toLowerCase();
    if (app.querySelector('#tutorBox')) return;
    const conf = TUTOR[id] || autoConf(id);
    if (!conf || !conf.scenes || !conf.scenes.length) return;
    /* no narration text left in the bundle (stripped content): the scenes player owns this lesson */
    if (!conf.scenes.some(function (s) { return String((s && s.text) || '').trim().length > 12; })) return;
    const audio0 = document.getElementById('auEl');
    const audioSrc = (window.LESSON_AUDIO || {})[id];
    if (!audio0 && !audioSrc) return;

    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'tutorBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div class="tutor-head">
        <div>
          <div class="crumb">🎬 الدرس بالفيديو</div>
          <p>شرح متزامن مع الصوت: الكلام بيتكتب مع النطق، والكود بيتكتب حرف حرف.</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="tuHide">أقرأ بس</button>
      </div>
      <div class="tutor-stage">
        <div class="tutor-code"><div class="tc-bar"><span class="dots"><i></i><i></i><i></i></span><span class="file-name">script.js</span></div><pre id="tuCode" dir="ltr" style="text-align:left"></pre></div>
        <div class="tutor-text"><div id="tuText"></div></div>
      </div>
      <div class="tutor-ctrl">
        <button class="btn btn-primary btn-sm" id="tuPlay">▶ شغّل</button>
        <button class="btn btn-ghost btn-sm" id="tuPrev">‹</button>
        <button class="btn btn-ghost btn-sm" id="tuNext">›</button>
        <span id="tuScene" class="tu-meta">مشهد 1/7</span>
        <input type="range" id="tuSeek" min="0" max="100" value="0" step="0.5">
        <button class="btn btn-ghost btn-sm" id="tuSpeed">1×</button>
      </div>
      <div id="tuEnd" class="tutor-end" hidden></div>`;
    const audioCard = document.getElementById('audioBox');
    if (audioCard && audioCard.parentNode === app) audioCard.insertAdjacentElement('beforebegin', card);
    else app.insertBefore(card, app.firstChild);
    const audio = audio0 || (function () {
      const a = document.createElement('audio');
      a.id = 'tuAudio'; a.preload = 'metadata'; a.src = audioSrc; a.style.display = 'none';
      card.appendChild(a);
      return a;
    })();

    const codeEl = card.querySelector('#tuCode');
    const textEl = card.querySelector('#tuText');
    const seek = card.querySelector('#tuSeek');
    const sceneLbl = card.querySelector('#tuScene');
    const playBtn = card.querySelector('#tuPlay');
    const speedBtn = card.querySelector('#tuSpeed');
    const endBox = card.querySelector('#tuEnd');
    const speeds = [1, 1.25, 1.5];
    let si = 0, shown = -1, endShown = false, lastCode = '';

    const weights = conf.scenes.map((s) => Math.max(6, s.text.split(/\s+/).length));
    const totalW = weights.reduce((a, b) => a + b, 0);

    function sceneAt(t, dur) {
      const pos = (t / (dur || 1)) * totalW;
      let acc = 0;
      for (let i = 0; i < weights.length; i++) {
        acc += weights[i];
        if (pos <= acc || i === weights.length - 1) {
          const start = (acc - weights[i]) / totalW * dur;
          const len = weights[i] / totalW * dur;
          return { i: i, p: Math.max(0, Math.min(1, (t - start) / (len || 1))) };
        }
      }
      return { i: 0, p: 0 };
    }

    function paint() {
      const dur = audio.duration || 66;
      const t = audio.currentTime;
      const sc = sceneAt(t, dur);
      const scene = conf.scenes[sc.i];
      if (sc.i !== shown) {
        shown = sc.i;
        sceneLbl.textContent = 'مشهد ' + (sc.i + 1) + '/' + conf.scenes.length;
        const words = scene.text.split(/\s+/);
        textEl.innerHTML = words.map((w, i) => '<span class="tu-w" data-i="' + i + '">' + w + '</span>').join(' ');
        textEl.dataset.n = String(words.length);
        const code = scene.code || '';
        if (code) lastCode = code;
        codeEl.dataset.full = code || lastCode;
      }
      const words = textEl.querySelectorAll('.tu-w');
      const n = words.length;
      const upto = Math.round(sc.p * n);
      words.forEach((w, i) => { w.className = 'tu-w' + (i < upto ? ' on' : ''); });
      const full = codeEl.dataset.full || '';
      const started = (audio.currentTime || 0) > 0.2;
      const chars = started ? Math.round(sc.p * full.length) : full.length;
      const partial = full.slice(0, chars);
      codeEl.innerHTML = isolateAr(hl(partial)) + '<span class="tu-caret"></span>';
      if (audio.duration) seek.value = String((t / audio.duration) * 100);
      if (audio.duration && audio.currentTime >= audio.duration - 0.25 && !endShown) showEnd();
    }

    function showEnd() {
      endShown = true;
      playBtn.textContent = '↻ من الأول';
      endBox.hidden = false;
      const sum = (conf.summary || []).map((s) => '<li>' + s + '</li>').join('');
      endBox.innerHTML = (sum ? '<div class="crumb">ملخص سريع</div><ul>' + sum + '</ul>' : '') +
        (conf.quiz ? '<div class="tu-quiz"><b>' + conf.quiz.q + '</b><div class="tu-opts">' +
          conf.quiz.opts.map((o, i) => '<button class="btn btn-ghost btn-sm" data-o="' + i + '">' + o + '</button>').join('') +
          '</div><div id="tuA" class="tu-ans"></div></div>' : '');
      endBox.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          const ok = Number(b.dataset.o) === conf.quiz.a;
          const ans = endBox.querySelector('#tuA');
          ans.innerHTML = ok
            ? '<span class="ok">صح — ' + conf.quiz.why + '</span>'
            : '<span class="no">مش دقيق. ' + conf.quiz.why + '</span>';
          try { localStorage.setItem('mc_tutor_' + id, String(Date.now())); } catch (e) {}
        };
      });
    }

    playBtn.onclick = () => {
      if (endShown && audio.currentTime >= (audio.duration || 0) - 0.3) {
        audio.currentTime = 0; endShown = false; endBox.hidden = true; shown = -1;
      }
      if (audio.paused) { audio.play(); playBtn.textContent = '⏸ وقّف'; }
      else { audio.pause(); playBtn.textContent = '▶ كمّل'; }
    };
    card.querySelector('#tuPrev').onclick = () => {
      const dur = audio.duration || 66;
      const cur = sceneAt(audio.currentTime, dur).i;
      const acc = weights.slice(0, Math.max(0, cur)).reduce((a, b) => a + b, 0);
      audio.currentTime = (acc / totalW) * dur;
      shown = -1; paint();
    };
    card.querySelector('#tuNext').onclick = () => {
      const dur = audio.duration || 66;
      const cur = sceneAt(audio.currentTime, dur).i;
      const acc = weights.slice(0, Math.min(weights.length, cur + 1)).reduce((a, b) => a + b, 0);
      audio.currentTime = (acc / totalW) * dur;
      shown = -1; paint();
    };
    seek.oninput = () => { if (audio.duration) { audio.currentTime = (Number(seek.value) / 100) * audio.duration; shown = -1; paint(); } };
    speedBtn.onclick = () => {
      si = (si + 1) % speeds.length;
      audio.playbackRate = speeds[si];
      speedBtn.textContent = speeds[si] + '×';
    };
    if (!conf.scenes.some(function (x) { return !!x.code; })) {
      const stage = card.querySelector('.tutor-stage');
      const codeCard = card.querySelector('.tutor-code');
      if (codeCard) codeCard.remove();
      if (stage) stage.style.gridTemplateColumns = '1fr';
    }
    const abox = document.getElementById('audioBox');
    if (abox) abox.style.display = 'none';
    card.querySelector('#tuHide').onclick = () => {
      card.remove();
      if (abox) abox.style.display = '';
    };

    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('ended', showEnd);
    audio.addEventListener('play', () => { playBtn.textContent = '⏸ وقّف'; });
    audio.addEventListener('pause', () => { if (!endShown) playBtn.textContent = '▶ كمّل'; });
    audio.addEventListener('loadedmetadata', () => { shown = -1; paint(); });
    paint();
  }

  window.addEventListener('hashchange', () => { [60, 200, 500, 1100, 2000].forEach((t) => setTimeout(mount, t)); });
  [400, 900, 1600, 2600, 4200].forEach((t) => setTimeout(mount, t));
  /* watchdog: the lesson view re-renders and can wipe the card — put it back */
  setInterval(() => { try { mount(); } catch (e) {} }, 2500);
})();


/* ===== audio.js?v=mc16a3 ===== */
/* MAHMOUD CODE — lesson audio player: play, speed, saved position */
(function () {
  window.LESSON_AUDIO = {
    'fun-01': 'audio/fun-01.ogg',
    'html-01': 'audio/html-01.ogg',
    'css-01': 'audio/css-01.ogg',
    'js-01': 'audio/js-01.ogg'
  };
  const KEY = (id) => 'mc_audio_' + id;

  function mount() {
    const app = document.getElementById('app');
    if (!app) return;
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    if (!m) return;
    const id = m[1].toLowerCase();
    const src = (window.LESSON_AUDIO || {})[id];
    if (!src) return;
    if (app.querySelector('#audioBox')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'audioBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" id="auPlay" style="min-width:110px">▶ مقدمة صوتية</button>
        <div style="flex:1;min-width:160px;display:flex;align-items:center;gap:10px">
          <span id="auCur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">0:00</span>
          <input type="range" id="auSeek" min="0" max="100" value="0" step="0.5" style="flex:1">
          <span id="auDur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">--:--</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="auSpeed">سرعة 1×</button>
      </div>
      <p style="margin:8px 0 0;font-size:12.5px;color:var(--muted)">دي مقدمة قصيرة للدرس (أقل من دقيقة) — مش شرح الدرس كامل. الشرح كله في المشاهد المكتوبة فوق.</p>
      <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted)">الصوت بيحفظ مكانه، فلو قفلت الصفحة ترجع تكمل من نفس النقطة.</p>
      <audio id="auEl" preload="metadata" src="${src}"></audio>`;
    const anchor = app.querySelector('#lessonTop') || app.firstElementChild;
    if (anchor && anchor.parentNode === app) anchor.insertAdjacentElement('afterend', card);
    else app.insertBefore(card, app.firstChild);

    const au = card.querySelector('#auEl');
    const playBtn = card.querySelector('#auPlay');
    const seek = card.querySelector('#auSeek');
    const cur = card.querySelector('#auCur');
    const dur = card.querySelector('#auDur');
    const spd = card.querySelector('#auSpeed');
    const speeds = [1, 1.25, 1.5, 0.75];
    let si = 0;

    const fmt = (s) => {
      if (!isFinite(s)) return '--:--';
      const m = Math.floor(s / 60), r = Math.floor(s % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    };
    function restore() {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY(id)) || 'null');
        if (saved && saved.t > 2) { au.currentTime = saved.t; if (saved.rate) { si = Math.max(0, speeds.indexOf(saved.rate)); au.playbackRate = speeds[si]; spd.textContent = 'سرعة ' + speeds[si] + '×'; } }
      } catch (e) {}
    }
    au.addEventListener('loadedmetadata', () => { dur.textContent = fmt(au.duration); restore(); });
    au.addEventListener('timeupdate', () => {
      cur.textContent = fmt(au.currentTime);
      if (au.duration) seek.value = String((au.currentTime / au.duration) * 100);
      try { localStorage.setItem(KEY(id), JSON.stringify({ t: au.currentTime, rate: au.playbackRate })); } catch (e) {}
    });
    au.addEventListener('ended', () => { playBtn.textContent = '▶ اسمع المقدمة تاني'; });
    playBtn.onclick = () => {
      if (au.paused) { au.play(); playBtn.textContent = '⏸ وقّف'; }
      else { au.pause(); playBtn.textContent = '▶ كمّل'; }
    };
    seek.oninput = () => { if (au.duration) au.currentTime = (Number(seek.value) / 100) * au.duration; };
    spd.onclick = () => {
      si = (si + 1) % speeds.length;
      au.playbackRate = speeds[si];
      spd.textContent = 'سرعة ' + speeds[si] + '×';
      try { localStorage.setItem(KEY(id), JSON.stringify({ t: au.currentTime, rate: au.playbackRate })); } catch (e) {}
    };
  }
  window.addEventListener('hashchange', () => { [50, 200, 500, 1100, 2000].forEach((t) => setTimeout(mount, t)); });
  [300, 800, 1500, 2500, 4000].forEach((t) => setTimeout(mount, t));
  setInterval(() => { try { mount(); } catch (e) {} }, 2500);
})();


/* ===== tools.js?v=my5apdvc ===== */
/* MAHMOUD CODE — learning tools: glossary, flashcards (Leitner), quick quiz, concept map.
   Loaded after app.js; adds routes and nav links without touching the core router. */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mc.cards.v1', QKEY = 'mc.quiz.v1';

  function loadCards() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function saveCards(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function loadQuiz() { try { return JSON.parse(localStorage.getItem(QKEY) || '{}'); } catch (e) { return {}; } }
  function saveQuiz(o) { try { localStorage.setItem(QKEY, JSON.stringify(o)); } catch (e) { } }

  const INTERVAL = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
  const DAY = 86400000;

  function allLessons() { return (window.CURRICULUM || []).reduce((a, t) => a.concat((t.lessons || []).map((l) => Object.assign({ track: t.id, trackTitle: t.title }, l))), []); }
  function trackOf(id) { return (window.CURRICULUM || []).find((t) => t.id === id); }
  function lessonById(id) { return allLessons().find((l) => l.id === id); }
  function doneMap() { return (window.S && window.S.done) || {}; }

  /* ---------- cards ---------- */
  function buildCards() {
    const cards = [];
    (window.GLOSSARY || []).forEach((g) => {
      cards.push({ id: 't:' + g.en, kind: 'term', front: g.en, back: g.ar + ' — ' + g.d, lesson: g.l });
    });
    allLessons().forEach((l) => {
      if (!l.goal) return;
      cards.push({ id: 'l:' + l.id, kind: 'lesson', front: 'درس: ' + l.title, back: l.goal, lesson: l.id });
    });
    return cards;
  }
  function cardState(map, id) {
    const st = map[id];
    if (!st) return { box: 1, due: 0, reviews: 0, correct: 0 };
    return st;
  }
  function dueCards() {
    const map = loadCards(), now = Date.now();
    return buildCards().filter((c) => cardState(map, c.id).due <= now);
  }
  function reviewCard(id, ok) {
    const map = loadCards();
    const st = cardState(map, id);
    const box = ok ? Math.min(5, st.box + 1) : 1;
    map[id] = { box: box, due: Date.now() + (INTERVAL[box] || 1) * DAY, reviews: st.reviews + 1, correct: st.correct + (ok ? 1 : 0) };
    saveCards(map);
    if (window.Data && Data.online() && Data.flashReview) { Data.flashReview(id, ok).catch(() => { }); }
    return map[id];
  }

  function serverCards() {
    if (!(window.Data && Data.online() && Data.flashcards)) return Promise.resolve(null);
    return Data.flashcards(true).then((r) => {
      const map = loadCards();
      (r.cards || []).forEach((c) => {
        map[c.card_id] = { box: c.box || 1, due: c.due_at ? new Date(c.due_at).getTime() : 0, reviews: c.reviews || 0, correct: c.correct || 0 };
      });
      saveCards(map);
      return r;
    }).catch(() => null);
  }

  function renderCards() {
    const due = dueCards();
    const map = loadCards();
    const total = buildCards().length;
    const learned = Object.keys(map).filter((k) => map[k].box >= 4).length;
    const app = document.getElementById('app');
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>بطاقات المراجعة</h2>
      <p>بطاقات بتتولد من دروسك ومصطلحات المنصة. النظام بسيط: صح → البطاقة تتباعد، غلط → ترجع من الأول.</p></div>
      <span class="pill">${due.length} مستحقة من ${total}</span></div>
      <div class="grid g3" style="margin-bottom:14px">
        <div class="stat"><b>${total}</b><span>بطاقة</span></div>
        <div class="stat"><b>${Object.keys(map).length}</b><span>اتعرفت</span></div>
        <div class="stat"><b>${learned}</b><span>محفوظة (مستوى 4+)</span></div>
      </div>
      <div id="cardBox"></div>`;
    const box = document.getElementById('cardBox');
    let i = 0, flipped = false;
    function draw() {
      if (!due.length) {
        box.innerHTML = '<div class="card" style="text-align:center;padding:30px"><h3>مفيش بطاقات مستحقة النهاردة ✓</h3><p style="color:var(--muted)">ارجع بكرة، أو راجع درس جديد عشان تفتح بطاقات أكتر.</p><a class="btn btn-primary btn-sm" href="#/roadmap">اختار مسار</a></div>';
        return;
      }
      if (i >= due.length) {
        box.innerHTML = '<div class="card" style="text-align:center;padding:30px"><h3>خلصت الجلسة 🎉</h3><p style="color:var(--muted)">راجعت ' + due.length + ' بطاقة. البطاقات اللي عرفتها هترجع بعد أيام، واللي غلطت فيها هترجع بكرة.</p><button class="btn btn-primary btn-sm" id="again">جلسة تانية</button></div>';
        const ag = document.getElementById('again');
        if (ag) ag.onclick = () => { i = 0; draw(); };
        return;
      }
      const c = due[i];
      box.innerHTML = `<div class="card" style="min-height:190px;display:flex;flex-direction:column;justify-content:center;text-align:center">
        <div class="crumb">${i + 1} / ${due.length} · ${c.kind === 'term' ? 'مصطلح' : 'درس'}</div>
        <h2 style="margin:14px 0;font-size:26px">${esc(c.front)}</h2>
        <div id="back" style="color:var(--muted);font-size:15px;min-height:44px"></div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" id="flip">${flipped ? 'اخفي الجواب' : 'اظهر الجواب'}</button>
          <button class="btn btn-ghost btn-sm" id="openLesson">افتح الدرس</button>
        </div>
        <div id="rate" style="display:${flipped ? 'flex' : 'none'};gap:8px;justify-content:center;margin-top:14px">
          <button class="btn btn-primary btn-sm" id="good">عرفتها</button>
          <button class="btn btn-ghost btn-sm" id="bad" style="color:var(--red)">مش متأكد</button>
        </div></div>`;
      const back = document.getElementById('back');
      document.getElementById('flip').onclick = () => { flipped = !flipped; draw(); };
      document.getElementById('openLesson').onclick = () => { location.hash = '#/lesson/' + c.lesson; };
      if (flipped) back.innerHTML = esc(c.back);
      const good = document.getElementById('good'), bad = document.getElementById('bad');
      if (good) good.onclick = () => { reviewCard(c.id, true); i++; flipped = false; draw(); };
      if (bad) bad.onclick = () => { reviewCard(c.id, false); i++; flipped = false; draw(); };
    }
    draw();
  }

  /* ---------- quiz ---------- */
  function shuffle(arr, seed) {
    const a = arr.slice();
    let s = seed || 7;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quizFor(lessonId) {
    const L = lessonById(lessonId);
    if (!L) return [];
    const g = window.GLOSSARY || [];
    const inTrack = g.filter((x) => { const l = lessonById(x.l); return l && l.track === L.track; });
    const pool = inTrack.length >= 5 ? inTrack : g;
    const seed = lessonId.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const picked = shuffle(pool, seed).slice(0, Math.min(5, pool.length));
    return picked.map((term, idx) => {
      const others = shuffle(g.filter((x) => x.en !== term.en), seed + idx + 3).slice(0, 3).map((x) => x.d);
      const opts = shuffle([term.d].concat(others), seed + idx + 11);
      return { q: 'إيه معنى «' + term.ar + '» (' + term.en + ')؟', opts: opts, right: opts.indexOf(term.d), lesson: term.l };
    });
  }
  function renderQuiz(lessonId) {
    const L = lessonById(lessonId) || allLessons()[0];
    if (window.Data && Data.online() && Data.quizResults) {
      Data.quizResults().then((r) => {
        const s2 = loadQuiz();
        (r.results || []).forEach((x) => { s2[x.lesson_id] = { best: x.best_score || 0, total: x.total || 5, tries: x.attempts || 0, at: x.last_at ? new Date(x.last_at).getTime() : Date.now() }; });
        saveQuiz(s2);
      }).catch(() => { });
    }
    const qs = quizFor(L.id);
    const app = document.getElementById('app');
    const saved = loadQuiz();
    const prev = saved[L.id];
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>اختبار سريع</h2>
      <p>5 أسئلة على مفاهيم ${esc(L.trackTitle || '')} — مش بديل عن الدرس، ده تأكيد إن الفكرة وصلت.</p></div>
      <span class="pill">${prev ? 'أفضل نتيجة: ' + prev.best + '/' + prev.total : 'أول محاولة'}</span></div>
      <div id="qz"></div>`;
    const box = document.getElementById('qz');
    if (!qs.length) { box.innerHTML = '<div class="card"><p>مفيش أسئلة للمسار ده لسه.</p></div>'; return; }
    let answers = new Array(qs.length).fill(-1);
    function draw() {
      box.innerHTML = qs.map((q, i) => `<div class="card" style="margin-bottom:10px">
        <div class="crumb">سؤال ${i + 1}</div>
        <h4 style="margin:8px 0 12px">${esc(q.q)}</h4>
        ${q.opts.map((o, j) => `<label style="display:block;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;cursor:pointer">
          <input type="radio" name="q${i}" value="${j}" ${answers[i] === j ? 'checked' : ''} style="margin-inline-end:8px">${esc(o)}</label>`).join('')}
      </div>`).join('') + `<div class="card" style="text-align:center"><button class="btn btn-primary" id="sub">صحّح الاختبار</button><div id="res" style="margin-top:12px"></div></div>`;
      box.querySelectorAll('input[type=radio]').forEach((r) => r.onchange = () => { answers[+r.name.slice(1)] = +r.value; });
      document.getElementById('sub').onclick = () => {
        const score = qs.reduce((s, q, i) => s + (answers[i] === q.right ? 1 : 0), 0);
        const res = document.getElementById('res');
        const detail = qs.map((q, i) => `<div style="text-align:start;margin-top:8px;font-size:13.5px">${answers[i] === q.right ? '✅' : '❌'} ${esc(q.q)}<div class="crumb">الصح: ${esc(q.opts[q.right])}</div></div>`).join('');
        res.innerHTML = `<h3>${score} / ${qs.length}</h3><p style="color:var(--muted)">${score >= 4 ? 'تمام، الفكرة وصلت.' : 'راجع الدرس تاني قبل ما تكمل.'}</p>${detail}
          <div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/lesson/${L.id}">ارجع للدرس</a><button class="btn btn-primary btn-sm" id="retry">جرّب تاني</button></div>`;
        document.getElementById('retry').onclick = () => { answers = new Array(qs.length).fill(-1); draw(); };
        const s = loadQuiz(); const cur = s[L.id] || { best: 0, total: qs.length, tries: 0 };
        s[L.id] = { best: Math.max(cur.best, score), total: qs.length, tries: (cur.tries || 0) + 1, at: Date.now() };
        saveQuiz(s);
        if (window.Data && Data.online() && Data.quizSave) { Data.quizSave(L.id, score, qs.length).catch(() => { }); }
      };
    }
    draw();
  }

  /* ---------- glossary ---------- */
  function renderGlossary(q) {
    const app = document.getElementById('app');
    const terms = window.GLOSSARY || [];
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>قاموس المصطلحات</h2>
      <p>${terms.length} مصطلح: الاسم الإنجليزي، العربي، والشرح — وكل واحد مفتاح لدرسه.</p></div></div>
      <div class="card" style="margin-bottom:14px"><input id="gq" placeholder="ابحث: variable، دالة، حلقة…" value="${esc(q || '')}" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></div>
      <div id="glist" class="grid g2"></div>`;
    const list = document.getElementById('glist');
    const draw = (s) => {
      const needle = (s || '').trim().toLowerCase();
      const rows = terms.filter((t) => !needle || (t.en + ' ' + t.ar + ' ' + t.d).toLowerCase().includes(needle));
      list.innerHTML = rows.length ? rows.map((t) => `<div class="card">
        <div class="crumb">${esc(t.en)}</div>
        <h4 style="margin:6px 0 8px">${esc(t.ar)}</h4>
        <p style="color:var(--muted);font-size:13.5px;margin:0 0 10px">${esc(t.d)}</p>
        <a class="btn btn-ghost btn-sm" href="#/lesson/${esc(t.l)}">افتح الدرس</a></div>`).join('') : '<div class="card"><p>مفيش مصطلح بالبحث ده.</p></div>';
    };
    draw(q);
    document.getElementById('gq').oninput = (e) => draw(e.target.value);
  }

  /* ---------- concept map ---------- */
  function renderMap() {
    const app = document.getElementById('app');
    const tracks = window.CURRICULUM || [];
    const done = doneMap();
    const parts = tracks.map((t) => {
      const ls = t.lessons || [];
      const doneCount = ls.filter((l) => done[l.id]).length;
      const firstUndone = ls.find((l) => !done[l.id]);
      return `<div class="card" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <h4 style="margin:0">${esc(t.title)}</h4>
          <span class="pill">${doneCount} / ${ls.length}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
          ${ls.map((l) => {
            const isDone = !!done[l.id];
            const isNext = firstUndone && firstUndone.id === l.id;
            const bg = isDone ? 'rgba(46,230,168,.16)' : isNext ? 'rgba(124,92,255,.22)' : 'rgba(255,255,255,.04)';
            const bd = isDone ? 'rgba(46,230,168,.5)' : isNext ? 'rgba(124,92,255,.6)' : 'var(--line)';
            return `<a href="#/lesson/${esc(l.id)}" title="${esc(l.goal || '')}" style="padding:7px 11px;border-radius:10px;border:1px solid ${bd};background:${bg};font-size:12.5px;color:${isDone ? 'var(--green)' : isNext ? '#fff' : 'var(--muted)'};text-decoration:none">${isDone ? '✓ ' : isNext ? '▶ ' : ''}${esc(l.title)}</a>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>خريطة المفاهيم</h2>
      <p>كل عقدة درس. الأبيض = اللي جاي، الأخضر = خلصته، الرمادي = لسه. اضغط أي عقدة تفتح الدرس.</p></div>
      <span class="pill">${Object.keys(done).length} درس مكتمل</span></div>${parts}`;
  }






  /* ---------- drag and build ---------- */
  function buildPanel() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#buildBox')) return;
    let code = currentCode() || '';
    let lines = code.split('\n').filter(function (l) { return l.trim(); });
    if (lines.length < 3) {
      const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
      const lid = m ? m[1].toLowerCase() : '';
      const tr = (window.CURRICULUM || []).filter(function (t) {
        return (t.lessons || []).some(function (l) { return (l.id || '').toLowerCase() === lid; });
      })[0];
      if (tr) {
        const ls = tr.lessons.filter(function (l) { return (l.id || '').toLowerCase() === lid; })[0];
        if (ls && ls.solution) { code = ls.solution; lines = code.split('\n').filter(function (l) { return l.trim(); }); }
      }
    }
    if (lines.length < 3 || lines.length > 14) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'buildBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">اسحب وركّب</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">سطور الكود مبعترة. رتّبها بالترتيب الصح (اسحب بالفأرة، أو استخدم ▲ ▼ على الموبايل)، وبعدها دوس تحقّق.</p>' +
      '<ul id="buildList" style="list-style:none;margin:0 0 12px;padding:0"></ul>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="buildCheck">تحقّق</button>' +
      '<button class="btn btn-ghost btn-sm" id="buildShuffle">رتّب من جديد</button></div>' +
      '<div id="buildOut" style="margin-top:12px;font-size:13.5px"></div>';
    app.appendChild(box);
    const list = box.querySelector('#buildList');
    const out = box.querySelector('#buildOut');
    let order = [];
    function paint() {
      list.innerHTML = '';
      order.forEach(function (item, idx) {
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.idx = idx;
        li.style.cssText = 'display:flex;gap:8px;align-items:center;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px;cursor:grab';
        li.innerHTML = '<span style="color:var(--muted);font-size:12px">' + (idx + 1) + '</span>' +
          '<code style="flex:1;font-family:var(--mono);font-size:12.5px;direction:ltr;text-align:left;color:#cfc9ee;white-space:pre-wrap">' + esc(item.l) + '</code>' +
          '<span style="display:flex;flex-direction:column;gap:2px"><button class="btn btn-ghost btn-sm" data-up="' + idx + '" style="padding:0 6px;line-height:1.1">▲</button>' +
          '<button class="btn btn-ghost btn-sm" data-down="' + idx + '" style="padding:0 6px;line-height:1.1">▼</button></span>';
        li.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', String(idx)); });
        li.addEventListener('dragover', function (e) { e.preventDefault(); });
        li.addEventListener('drop', function (e) {
          e.preventDefault();
          const from = Number(e.dataTransfer.getData('text/plain'));
          const to = idx;
          if (isNaN(from) || from === to) return;
          const moved = order.splice(from, 1)[0];
          order.splice(to, 0, moved);
          paint();
        });
        list.appendChild(li);
      });
      list.querySelectorAll('[data-up]').forEach(function (b) {
        b.onclick = function () { const i = +b.dataset.up; if (i > 0) { const t = order[i - 1]; order[i - 1] = order[i]; order[i] = t; paint(); } };
      });
      list.querySelectorAll('[data-down]').forEach(function (b) {
        b.onclick = function () { const i = +b.dataset.down; if (i < order.length - 1) { const t = order[i + 1]; order[i + 1] = order[i]; order[i] = t; paint(); } };
      });
    }
    function reset() {
      order = lines.map(function (l, i) { return { l: l, i: i }; });
      for (let k = order.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        const t = order[k]; order[k] = order[j]; order[j] = t;
      }
      out.innerHTML = '';
      paint();
    }
    box.querySelector('#buildShuffle').onclick = reset;
    box.querySelector('#buildCheck').onclick = function () {
      const wrong = [];
      order.forEach(function (item, idx) { if (item.i !== idx) wrong.push(idx + 1); });
      if (!wrong.length) {
        out.innerHTML = '<span style="color:#4ade80">صح ١٠٠٪ — الترتيب مظبوط زي ما الكود بيتنفذ.</span>';
        try { localStorage.setItem('mc_build_ok', String(Date.now())); } catch (e) {}
      } else {
        out.innerHTML = '<span style="color:#f87171">مش مظبوط لسه. أول سطر غلط عند رقم ' + wrong[0] + '.</span>' +
          '<div style="color:var(--muted);margin-top:6px">سيبك من الباقي دلوقتي: بص على السطر رقم ' + wrong[0] + ' وإيه اللي لازم يسبقه.</div>';
      }
    };
    reset();
  }

  /* ---------- explain it five ways ---------- */
  const WAYS = [
    ['child', 'لطفل عنده 8 سنين', '🧒'],
    ['life', 'تشبيه من الحياة', '🏠'],
    ['example', 'مثال بالكود', '💻'],
    ['tech', 'التعريف التقني', '🎓'],
    ['mistake', 'غلطة شائعة', '⚠️']
  ];
  function explainPanel() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#exBox')) return;
    const all = window.EXPLAIN5 || [];
    if (!all.length) return;
    const h = app.querySelector('h1, h2, .lesson-title, .crumb');
    const title = (h ? h.innerText : '') + ' ' + (document.title || '');
    const byId = {};
    all.forEach(function (c) { byId[c.id] = c; });
    const route = (location.hash || '');
    const m = route.match(/lesson\/([a-z0-9-]+)/i);
    const lid = m ? m[1].toLowerCase() : '';
    const OVER = window.LESSON_CONCEPTS || {};
    let picks = [];
    (OVER[lid] || []).forEach(function (id) { if (byId[id]) picks.push(byId[id]); });
    if (!picks.length) {
      const t = title.toLowerCase();
      picks = all.filter(function (c) {
        return c.keys.some(function (k) {
          const kk = k.toLowerCase().trim();
          if (kk.length < 4) return false;
          return t.indexOf(kk) !== -1;
        });
      });
    }
    if (!picks.length) picks = [all[0]];
    picks = picks.slice(0, 2);
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'exBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">اشرحها بخمس طرق</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">نفس الفكرة بخمس زوايا: طفل، تشبيه من الحياة، كود، تعريف تقني، وغلطة شائعة.</p>' +
      '<div id="exChips" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"></div>' +
      '<div id="exBody"></div>';
    app.appendChild(box);
    const chips = box.querySelector('#exChips');
    const body = box.querySelector('#exBody');
    function render(i) {
      const c = picks[i];
      body.innerHTML = WAYS.map(function (w) {
        const v = c.w[w[0]] || '';
        const isCode = w[0] === 'example';
        return '<div class="ex-way"><div class="ex-t">' + w[2] + ' ' + w[1] + '</div>' +
          (isCode ? '<pre>' + esc(v) + '</pre>' : '<p>' + esc(v) + '</p>') + '</div>';
      }).join('');
      [].forEach.call(chips.children, function (b, j) { b.className = 'btn btn-sm ' + (j === i ? 'btn-primary' : 'btn-ghost'); });
    }
    picks.forEach(function (c, i) {
      const b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.textContent = c.name;
      b.onclick = function () { render(i); };
      chips.appendChild(b);
    });
    render(0);
  }

  /* ---------- arabic line-by-line translator ---------- */
  const AR = [
    [/^\s*\/\//, function (m, line) { return 'تعليق — الكود اللي بعده مش بيتنفذ، ده شرح للبني آدمين.'; }],
    [/^\s*let\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'بنعمل متغير اسمه «' + m[1] + '» ونحط فيه القيمة ' + m[2] + '. المتغير ده ممكن نغيّره بعدين.'; }],
    [/^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'بنعرّف ثابت اسمه «' + m[1] + '» بقيمة ' + m[2] + '. الثابت مش بيتغير بعد كده.'; }],
    [/^\s*var\s+([A-Za-z_$][\w$]*)/, function (m) { return 'الطريقة القديمة لتعريف متغير اسمه «' + m[1] + '». الأفضل تستخدم let.'; }],
    [/^\s*([A-Za-z_$][\w$]*)\s*\+=\s*(.+?);?\s*$/, function (m) { return 'زوّد على «' + m[1] + '» القيمة ' + m[2] + ' (يعني ' + m[1] + ' = ' + m[1] + ' + ' + m[2] + ').'; }],
    [/^\s*([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'غيّر قيمة «' + m[1] + '» وخليها ' + m[2] + '.'; }],
    [/^\s*for\s*\((.*)\)/, function (m) { return 'حلقة تكرار: هتلف على الأوامر اللي جواها. الجزء جوه الأقواس بيقول: ' + m[1] + ' — ابدأ، وكرر طالما الشرط صح، وحدّث العداد كل لفة.'; }],
    [/^\s*while\s*\((.*)\)/, function (m) { return 'حلقة بتفضل تلف طالما الشرط «' + m[1] + '» صح.'; }],
    [/^\s*if\s*\((.*)\)/, function (m) { return 'شرط: لو «' + m[1] + '» طلع صح، نفّذ اللي جوه الأقواس.'; }],
    [/^\s*else\s+if\s*\((.*)\)/, function (m) { return 'شرط بديل: لو اللي قبله مش صح، جرّب «' + m[1] + '».'; }],
    [/^\s*else\b/, function () { return 'الحالة الأخيرة: لو كل الشروط اللي فوق مش صح، نفّذ ده.'; }],
    [/^\s*function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/, function (m) { return 'بنعرّف دالة اسمها «' + m[1] + '» بتاخد (' + (m[2] || 'مفيش مدخلات') + ') ولما تناديها بتنفّذ الأوامر اللي جواها.'; }],
    [/^\s*return\s*(.*?);?\s*$/, function (m) { return 'بترجع القيمة ' + (m[1] || '(فاضية)') + ' للكود اللي نادى الدالة، وتوقف الدالة عند السطر ده.'; }],
    [/console\.log\s*\((.*)\)/, function (m) { return 'بنطبع في الكونسول: ' + m[1] + '.'; }],
    [/^\s*\}\s*else\s*\{/, function () { return 'قفل بلوك الـ if وافتح بلوك else.'; }],
    [/^\s*\}\s*$/, function () { return 'قفل البلوك اللي كان مفتوح.'; }],
    [/^\s*\{\s*$/, function () { return 'افتح بلوك — الأوامر اللي جواه بتتنفذ مع بعض.'; }],
    [/\.push\s*\((.*)\)/, function (m) { return 'ضيف ' + m[1] + ' في آخر المصفوفة.'; }],
    [/\.length\b/, function () { return 'عدد العناصر في المصفوفة أو حروف النص.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*\+\+\s*;?\s*$/, function () { return 'زوّد العداد واحد.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*--\s*;?\s*$/, function () { return 'قلّل العداد واحد.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*\(.*\)\s*;?\s*$/, function (m, line) { return 'نادي دالة: ' + line.trim().replace(/;$/, '') + ' — يعني نفّذ الأوامر اللي جواها.'; }],
    [/^\s*$/, function () { return ''; }]
  ];
  function explainLine(line) {
    for (const [re, fn] of AR) {
      const m = line.match(re);
      if (m) { try { return fn(m, line); } catch (e) { return ''; } }
    }
    return 'سطر تنفيذ: ' + line.trim();
  }
  function openXtra(kind) {
    if (!window.modal) return;
    var host = window.modal('<div id="mcXtraHost"></div>');
    host = document.getElementById('mcXtraHost') || host;
    if (!host) return;
    /* محرر صغير جوه النافذة: الأدوات بتشتغل على كود المشهد، وتقدر تعدّله قبل ما تجرّب */
    var startCode = currentCode();   /* قبل ما المحرر يتضاف للصفحة، وإلا هيقرا نفسه وهو فاضي */
    var edWrap = document.createElement('div');
    edWrap.style.cssText = 'margin-bottom:12px';
    edWrap.innerHTML = '<div class="crumb" style="margin-bottom:6px">الكود اللي هتشتغل عليه — تقدر تعدّله</div>' +
      '<textarea id="mcXtraEd" spellcheck="false" dir="ltr" placeholder="اكتب كود هنا…" style="width:100%;min-height:120px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:#08080f;color:#e5e7eb;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;direction:ltr;text-align:left"></textarea>';
    host.appendChild(edWrap);
    var edTa = edWrap.querySelector('#mcXtraEd');
    if (edTa) edTa.value = startCode;
    try {
      if (kind === 'predict') predictPanel(host);
      else if (kind === 'trace') tracePanel(host);
      else translatorPanel(host);
    } catch (e) { }
  }
  window.__mcXtra = { open: openXtra };

  function xtraSlot() {
    /* one fixed slot at the end of #app for the extra panels: they stack inside it, so adding
       a panel never moves the ones already on screen (that was the 0.46 CLS on lesson pages) */
    var app = document.getElementById('app');
    if (!app) return null;
    var slot = document.getElementById('mcXtra');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'mcXtra';
      app.appendChild(slot);
    }
    return slot;
  }

  function translatorPanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#arBox'))) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'arBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">الكود بالعربي — سطر بسطر</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">كل سطر في المحرر وجنبه معناه بالعربي المبسط. بيتحدّث مع الكود اللي في المحرر.</p>' +
      '<button class="btn btn-ghost btn-sm" id="arGo">اشرح الكود اللي في المحرر</button>' +
      '<div id="arOut" style="margin-top:12px"></div>';
    (host || xtraSlot() || app).appendChild(box);
    box.querySelector('#arGo').onclick = () => {
      const code = currentCode();
      const lines = code.split('\n');
      box.querySelector('#arOut').innerHTML = lines.map((ln) => {
        const ex = explainLine(ln);
        return '<div class="ar-line"><code>' + esc(ln || ' ') + '</code>' + (ex ? '<p>' + esc(ex) + '</p>' : '') + '</div>';
      }).join('');
    };
  }

  /* ---------- zero confusion: step execution + predict ---------- */
  (function xtraCss() {
    /* نافذة الأدوات على الموبايل: الكود الطويل بيمدّد النافذة برّه الشاشة — نمنعه */
    var st = document.createElement('style');
    st.textContent = '#mcXtraHost,#mcXtraHost .card{max-width:100%;min-width:0}' +
      '#mcXtraHost{overflow-x:hidden}' +
      '#mcXtraHost pre{max-width:100%;overflow-x:auto;white-space:pre}' +
      '#mcXtraHost code{word-break:normal}' +
      '#mcXtraHost textarea{box-sizing:border-box;max-width:100%;width:100%}' +
      /* النافذة نفسها كانت بتتوسّع برّه الشاشة لما جواها كود طويل */
      '.modal{min-width:0;max-width:100%}' +
      '#modalBody{min-width:0;max-width:100%;overflow-x:hidden}' +
      '#modalBody pre{max-width:100%;overflow-x:auto}';
    document.head.appendChild(st);
  })();

  function currentCode() {
    const mine = document.getElementById('mcXtraEd');       /* المحرر اللي جوه نافذة الأداة نفسها */
    if (mine) return mine.value;
    const wrap = document.querySelector('.CodeMirror');
    if (wrap && wrap.CodeMirror && typeof wrap.CodeMirror.getValue === 'function') {
      try { return wrap.CodeMirror.getValue(); } catch (e) { }
    }
    const ta = document.querySelector('#editor');
    if (ta) return ta.value;
    if (typeof window.__mcCurrentCode === 'function') {     /* كود المشهد الحالي في مشغّل الدروس */
      try { const c = window.__mcCurrentCode(); if (c) return c; } catch (e) { }
    }
    const pre = document.querySelector('#scCodeCard pre code, #scRunCard pre code');
    return pre ? pre.textContent : '';
  }
  function norm(s) { return String(s || '').replace(/\r/g, '').split('\n').map((x) => x.trim()).filter(Boolean).join('\n'); }

  /* المفسّر اللي بنستخدمه بيفهم JavaScript بس — لازم نقول ده للطالب بدل ما نطلّع خطأ غريب */
  function langOf(code) {
    const c = String(code || '');
    if (/#include|std::|cout\s*<<|cin\s*>>/.test(c)) return 'cpp';
    if (/^\s*(def\s+\w+\s*\(|import\s+\w+|from\s+\w+\s+import|print\s*\()/m.test(c)) return 'python';
    if (/System\.out\.println|public\s+static\s+void\s+main/.test(c)) return 'java';
    return 'js';
  }
  const LANG_NAME = { js: 'JavaScript', cpp: 'C++', python: 'Python', java: 'Java' };

  function renderTrace(host, code, line) {
    const r = window.MCTrace.run(code);
    if (!r.ok) { host.innerHTML = '<div class="callout warn">مش قادر أتبع الكود: ' + esc(r.error) + '</div>'; return null; }
    const steps = r.steps;
    if (!steps.length) { host.innerHTML = '<div class="callout warn">مفيش خطوات — اكتب كود فيه أوامر.</div>'; return null; }
    let at = 0;
    const lines = code.split('\n');
    function draw() {
      const st = steps[at];
      const vars = Object.keys(st.vars || {});
      host.innerHTML =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px" class="trace-grid">' +
        '<div><div class="crumb">الكود — السطر الحالي مضيء</div><div class="trace-code">' +
        lines.map((ln, i) => '<div class="' + (i + 1 === st.line ? 'on' : '') + '"><span class="n">' + (i + 1) + '</span>' + esc(ln || ' ') + '</div>').join('') +
        '</div></div>' +
        '<div><div class="crumb">المتغيرات في الذاكرة</div><div class="trace-vars">' +
        (vars.length ? vars.map((k) => '<div><b>' + esc(k) + '</b><span>' + esc(window.MCTrace.fmt(st.vars[k])) + '</span></div>').join('') : '<div class="crumb">لسه مفيش متغيرات</div>') +
        '</div><div class="crumb" style="margin-top:12px">المخرجات</div><div class="trace-out">' + (st.out.length ? st.out.map((o) => '<div>' + esc(o) + '</div>').join('') : '<span class="crumb">مفيش طباعة لسه</span>') + '</div></div></div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap">' +
        '<button class="btn btn-ghost btn-sm" id="trPrev">◀ السابق</button>' +
        '<button class="btn btn-primary btn-sm" id="trNext">التالي ▶</button>' +
        '<button class="btn btn-ghost btn-sm" id="trPlay">تشغيل تلقائي</button>' +
        '<span class="crumb">خطوة ' + (at + 1) + ' من ' + steps.length + '</span></div>';
      host.querySelector('#trPrev').onclick = () => { at = Math.max(0, at - 1); draw(); };
      host.querySelector('#trNext').onclick = () => { at = Math.min(steps.length - 1, at + 1); draw(); };
      host.querySelector('#trPlay').onclick = () => {
        let k = at;
        const t = setInterval(() => {
          k++;
          if (k >= steps.length) { clearInterval(t); return; }
          at = k; draw();
        }, 700);
      };
    }
    draw();
    return { steps: steps, logs: r.logs };
  }

  function tracePanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#traceBox'))) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'traceBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">تنفيذ خطوة بخطوة + الذاكرة</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">شوف الكود وهو بيشتغل: السطر اللي بيتنفذ دلوقتي، وقيم المتغيرات بعد كل خطوة.</p>' +
      '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="trRun">شغّل خطوة بخطوة</button>' +
      '<span class="crumb" id="trHint">بيشتغل على الكود اللي فوق</span></div>' +
      '<div id="trHost"></div>';
    (host || xtraSlot() || app).appendChild(box);
    box.querySelector('#trRun').onclick = () => {
      const code = currentCode();
      if (!code.trim()) { box.querySelector('#trHost').innerHTML = '<div class="callout warn">مفيش كود في المستطيل اللي فوق — اكتب سطرين وجرّب تاني.</div>'; return; }
      const lg = langOf(code);
      if (lg !== 'js') {
        box.querySelector('#trHost').innerHTML = '<div class="callout warn">التتبع خطوة بخطوة شغال على دروس JavaScript. الكود ده ' + LANG_NAME[lg] + ' — شوف «الناتج» في المشهد، أو استخدم «شرح إضافي» لشرح السطر بسطر.</div>';
        return;
      }
      renderTrace(box.querySelector('#trHost'), code);
    };
  }

  function predictPanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#predBox'))) return;
    const h = (location.hash || '').slice(2).split('/');
    const lessonId = h[1];
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'predBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">توقّع قبل التشغيل</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 10px">اكتب اللي متوقع يطبعه الكود قبل ما تشغّله. التوقع الصح بيعلّم أكتر من التشغيل.</p>' +
      '<textarea id="predIn" placeholder="الناتج المتوقع… (سطر لكل طباعة)" style="width:100%;min-height:70px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="predGo">شغّل وقارن</button><span id="predMsg" class="crumb"></span></div>';
    (host || xtraSlot() || app).appendChild(box);
    try {
      const saved = JSON.parse(localStorage.getItem('mc.predict') || '{}');
      if (saved[lessonId] && saved[lessonId].last) box.querySelector('#predIn').value = saved[lessonId].last;
    } catch (e) { }
    box.querySelector('#predGo').onclick = () => {
      const guess = box.querySelector('#predIn').value;
      const code = currentCode();
      if (!code.trim()) { box.querySelector('#predMsg').textContent = 'مفيش كود في المستطيل اللي فوق — اكتب كود الأول.'; return; }
      let actual;
      if (langOf(code) === 'js') {
        const r = window.MCTrace.run(code);
        if (!r.ok) { box.querySelector('#predMsg').textContent = 'مش قادر أشغّل الكود: ' + r.error; return; }
        actual = r.logs.join('\n');
      } else {
        const exp = (typeof window.__mcExpectedOutput === 'function') ? String(window.__mcExpectedOutput() || '') : '';
        if (!exp.trim()) { box.querySelector('#predMsg').textContent = 'المشهد ده مفيهوش ناتج متوقع، فمفيش حاجة أقارن بيها. جرّب مشهد فيه ناتج.'; return; }
        actual = exp;
      }
      const ok = norm(guess) === norm(actual);
      const msg = box.querySelector('#predMsg');
      msg.innerHTML = ok
        ? '<span style="color:var(--green)">توقعك مظبوط ✓</span>'
        : '<span style="color:var(--red)">مش مظبوط</span> <span class="crumb">الناتج الحقيقي: ' + esc(actual || '(مفيش طباعة)') + '</span>';
      try {
        const saved = JSON.parse(localStorage.getItem('mc.predict') || '{}');
        const cur = saved[lessonId] || { right: 0, total: 0 };
        saved[lessonId] = { right: cur.right + (ok ? 1 : 0), total: cur.total + 1, last: guess };
        localStorage.setItem('mc.predict', JSON.stringify(saved));
        const s2 = saved[lessonId];
        msg.innerHTML += ' <span class="crumb">(' + s2.right + ' صح من ' + s2.total + ')</span>';
      } catch (e) { }
    };
  }

  /* ---------- review sheet ---------- */
  function strip(html) { return String(html || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim(); }
  function sheetText(track) {
    const lines = [];
    lines.push('# ' + track.title + ' — شيت مراجعة');
    lines.push('');
    lines.push('> ' + strip(track.desc || track.subtitle || ''));
    lines.push('');
    (track.lessons || []).forEach((l, i) => {
      lines.push('## ' + (i + 1) + '. ' + l.title + '  (' + (l.minutes || 8) + ' دقايق)');
      lines.push('**الهدف:** ' + strip(l.goal));
      (l.blocks || []).forEach((b) => {
        if (b.p) lines.push('- ' + strip(b.p));
        else if (b.list) b.list.forEach((x) => lines.push('  - ' + strip(x)));
        else if (b.code) { lines.push('```'); lines.push(b.code); lines.push('```'); }
        else if (b.tip) lines.push('* نصيحة: ' + strip(b.tip));
        else if (b.warn) lines.push('* خد بالك: ' + strip(b.warn));
        else if (b.note) lines.push('* ملاحظة: ' + strip(b.note));
      });
      lines.push('**التمرين:** ' + strip(l.task));
      lines.push('');
    });
    return lines.join('\n');
  }
  function renderSheet(trackId) {
    const t = trackOf(trackId) || (window.CURRICULUM || [])[0];
    const app = document.getElementById('app');
    if (!t) { app.innerHTML = '<div class="card"><p>المسار مش موجود.</p></div>'; return; }
    const text = sheetText(t);
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>شيت مراجعة — ${esc(t.title)}</h2>
      <p>كل دروس المسار مختصرة في صفحة واحدة: الهدف، الفكرة، والتمرين. نزّله أو اطبعه.</p></div>
      <div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" id="dl">نزّل الملف</button><button class="btn btn-ghost btn-sm" id="pr">طباعة</button></div></div>
      <div class="card" style="white-space:pre-wrap;font-size:13.5px;line-height:1.9">${esc(text)}</div>`;
    document.getElementById('dl').onclick = () => {
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mahmoud-code-' + t.id + '-review.md';
      document.body.appendChild(a); a.click(); a.remove();
    };
    document.getElementById('pr').onclick = () => window.print();
  }

  /* ---------- routing ---------- */
  const pages = { cards: renderCards, quiz: renderQuiz, glossary: renderGlossary, map: renderMap, sheet: renderSheet };
  const origRoute = window.route;
  window.route = function () {
    const h = (location.hash || '#/').slice(2);
    const seg = h.split('/');
    const p = seg[0] || '';
    if (pages[p]) { pages[p](seg.slice(1).join('/')); return; }
    return origRoute.apply(this, arguments);
  };

  /* ---------- lesson extras: quiz link + notes ---------- */
  function trackHook() {
    const h = (location.hash || '').slice(2);
    if (h.indexOf('track/') !== 0) return;
    const id = h.split('/')[1];
    const app = document.getElementById('app');
    if (!app || app.querySelector('#sheetLink')) return;
    const head = app.querySelector('.sec-head') || app;
    const a = document.createElement('a');
    a.id = 'sheetLink'; a.className = 'btn btn-ghost btn-sm'; a.href = '#/sheet/' + id;
    a.textContent = 'شيت مراجعة المسار';
    a.style.marginInlineStart = '8px';
    head.appendChild(a);
  }

  function lessonHook() {
    const h = (location.hash || '').slice(2);
    if (h.indexOf('lesson/') !== 0) return;
    const id = h.split('/')[1];
    const app = document.getElementById('app');
    if (!app) return;
    /* scenes pages: the tools live behind a button in the player, so nothing is injected after paint */
    if (window.__mcScenesPlayer) {
      window.__mcToolsOpen = function () {
        if (!window.modal) return;
        window.modal('<div id="mcToolsHost"></div>');
        const host = document.getElementById('mcToolsHost');
        if (host) buildTools(host, id);
      };
      return;
    }
    if (app.querySelector('#lessonTools')) return;
    buildTools(app, id);
  }

  function buildTools(host, id) {
    const app = host;
    const box = document.createElement('div');
    box.id = 'lessonTools';
    box.className = 'card';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">أدوات الدرس</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<a class="btn btn-primary btn-sm" href="#/quiz/' + esc(id) + '">اختبار سريع (5 أسئلة)</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/cards">بطاقات المراجعة</a>' +
      '<button class="btn btn-ghost btn-sm" id="noteToggle">ملاحظاتي على الدرس</button></div>' +
      '<div id="noteWrap" style="display:none;margin-top:12px">' +
      '<textarea id="noteBox" placeholder="اكتب ملاحظاتك هنا… (بتتحفظ على حسابك)" style="width:100%;min-height:90px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:8px;align-items:center"><button class="btn btn-primary btn-sm" id="noteSave">حفظ</button><span id="noteMsg" class="crumb"></span></div></div>';
    app.appendChild(box);
    if (!window.__mcScenesPlayer) {
      tracePanel();
      predictPanel();
      translatorPanel();
    }
    explainPanel();
    buildPanel();
    const toggle = box.querySelector('#noteToggle'), wrap = box.querySelector('#noteWrap');
    const ta = box.querySelector('#noteBox'), save = box.querySelector('#noteSave'), msg = box.querySelector('#noteMsg');
    toggle.onclick = () => {
      wrap.style.display = wrap.style.display === 'none' ? 'block' : 'none';
      if (wrap.style.display === 'block' && !ta.dataset.loaded) {
        ta.dataset.loaded = '1';
        try { const local = JSON.parse(localStorage.getItem('mc.notes') || '{}'); if (local[id]) ta.value = local[id]; } catch (e) { }
        if (window.Data && Data.online() && Data.notes) {
          Data.notes(id).then((r) => {
            const n = (r.notes || [])[0];
            if (n && n.text) { ta.value = n.text; const l = JSON.parse(localStorage.getItem('mc.notes') || '{}'); l[id] = n.text; localStorage.setItem('mc.notes', JSON.stringify(l)); }
          }).catch(() => { });
        }
      }
    };
    save.onclick = () => {
      const text = ta.value.trim();
      const l = JSON.parse(localStorage.getItem('mc.notes') || '{}');
      if (text) l[id] = text; else delete l[id];
      localStorage.setItem('mc.notes', JSON.stringify(l));
      msg.textContent = 'اتحفظت على الجهاز';
      if (window.Data && Data.online() && Data.noteSave) {
        Data.noteSave(id, text).then(() => { msg.textContent = 'اتحفظت على حسابك ✓'; }).catch((e) => { msg.textContent = 'مش قادر أحفظ على السيرفر: ' + Data.err(e); });
      }
    };
  }

  /* ---------- nav links ---------- */
  function addNav() {
    const nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-tools]')) return;
    const links = [['#/map', 'الخريطة'], ['#/cards', 'البطاقات'], ['#/glossary', 'القاموس']];
    links.forEach(([href, label]) => {
      const a = document.createElement('a');
      a.href = href; a.textContent = label; a.setAttribute('data-tools', '1');
      nav.appendChild(a);
    });
  }
  function boot() { addNav(); setTimeout(lessonHook, 150); setTimeout(trackHook, 180); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 60));
  else setTimeout(boot, 60);
  window.addEventListener('hashchange', () => setTimeout(boot, 150));
})();
