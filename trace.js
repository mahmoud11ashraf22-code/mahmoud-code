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
