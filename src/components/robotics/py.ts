// A small Python for the robot: enough of the language to teach real robot programs (variables, if/elif/else,
// while, for … in range, def/return, lists), run step by step as a generator so a `while True:` loop never
// freezes the page. Robot commands that take time (forward, turn, wait) are handed to the host as `act` yields;
// the host also gets a `tick` after every few hundred statements, which is one turn of the controller loop.

export type Val = number | string | boolean | null | Val[] | Fn;
type Fn = { fn: string; params: string[]; body: Stmt[] };

type Tok = { t: 'name' | 'num' | 'str' | 'op' | 'nl' | 'indent' | 'dedent' | 'eof'; v: string; line: number };

type Expr =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'const'; v: Val }
  | { k: 'name'; v: string; line: number }
  | { k: 'bin'; op: string; a: Expr; b: Expr; line: number }
  | { k: 'un'; op: string; a: Expr; line: number }
  | { k: 'call'; f: string; args: Expr[]; line: number }
  | { k: 'list'; items: Expr[] }
  | { k: 'idx'; a: Expr; i: Expr; line: number }
  | { k: 'cond'; cond: Expr; a: Expr; b: Expr; line: number };

type Stmt =
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'assign'; name: string; op: string; e: Expr; idx?: Expr; line: number }
  | { k: 'if'; branches: { cond: Expr; body: Stmt[] }[]; els: Stmt[] | null; line: number }
  | { k: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'for'; name: string; iter: Expr; body: Stmt[]; line: number }
  | { k: 'def'; name: string; params: string[]; body: Stmt[]; line: number }
  | { k: 'return'; e: Expr | null; line: number }
  | { k: 'break' | 'continue' | 'pass'; line: number };

export type Yield =
  | { t: 'tick' }
  | { t: 'act'; name: string; args: number[]; line: number }
  /** with tracing on: the statement about to run, and the variables visible there (for a step debugger) */
  | { t: 'line'; line: number; vars: [string, string][] };

export class PyError extends Error {
  line: number;
  constructor(msg: string, line: number) {
    super(msg);
    this.line = line;
  }
}

type Lang = 'ru' | 'en';
let LANG: Lang = 'ru';
const M = (ru: string, en: string) => (LANG === 'ru' ? ru : en);

/* ---------- tokens ---------- */

const OPS = ['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', ',', ':'];
const KEYWORDS = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None']);

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const indents = [0];
  const lines = src.replace(/\t/g, '    ').split(/\r?\n/);
  let depth = 0; // open brackets: a new line inside them continues the statement
  lines.forEach((raw, li) => {
    const line = li + 1;
    let i = 0;
    if (depth === 0) {
      const body = raw.replace(/#.*$/, '');
      if (!body.trim()) return;
      const ind = raw.match(/^ */)![0].length;
      if (ind > indents[indents.length - 1]) {
        indents.push(ind);
        out.push({ t: 'indent', v: '', line });
      } else {
        while (ind < indents[indents.length - 1]) {
          indents.pop();
          out.push({ t: 'dedent', v: '', line });
        }
        if (ind !== indents[indents.length - 1]) throw new PyError(M('Отступ не совпадает ни с одним уровнем выше', 'The indent does not match any outer level'), line);
      }
      i = ind;
    }
    while (i < raw.length) {
      const c = raw[i];
      if (c === ' ') {
        i++;
        continue;
      }
      if (c === '#') break;
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(raw[i + 1] ?? ''))) {
        const m = raw.slice(i).match(/^[0-9]*\.?[0-9]+(e[-+]?[0-9]+)?|^[0-9]+\./i)!;
        out.push({ t: 'num', v: m[0], line });
        i += m[0].length;
        continue;
      }
      if (/[A-Za-z_А-Яа-яЁё]/.test(c)) {
        const m = raw.slice(i).match(/^[A-Za-z_А-Яа-яЁё0-9]+/)!;
        out.push({ t: 'name', v: m[0], line });
        i += m[0].length;
        continue;
      }
      if (c === '"' || c === "'") {
        const end = raw.indexOf(c, i + 1);
        if (end < 0) throw new PyError(M('Строка не закрыта кавычкой', 'The string has no closing quote'), line);
        out.push({ t: 'str', v: raw.slice(i + 1, end), line });
        i = end + 1;
        continue;
      }
      const op = OPS.find((o) => raw.startsWith(o, i));
      if (!op) throw new PyError(M(`Непонятный символ «${c}»`, `Unexpected character “${c}”`), line);
      if (op === '(' || op === '[') depth++;
      if (op === ')' || op === ']') depth = Math.max(0, depth - 1);
      out.push({ t: 'op', v: op, line });
      i += op.length;
    }
    if (depth === 0) out.push({ t: 'nl', v: '', line });
  });
  const last = lines.length;
  while (indents.length > 1) {
    indents.pop();
    out.push({ t: 'dedent', v: '', line: last });
  }
  out.push({ t: 'eof', v: '', line: last });
  return out;
}

/* ---------- parser ---------- */

function parse(toks: Tok[]): Stmt[] {
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const isOp = (v: string) => peek().t === 'op' && peek().v === v;
  const isKw = (v: string) => peek().t === 'name' && peek().v === v;
  const expectOp = (v: string) => {
    const t = next();
    if (t.t !== 'op' || t.v !== v) throw new PyError(M(`Здесь нужно «${v}»`, `Expected “${v}” here`), t.line);
  };
  const expectName = () => {
    const t = next();
    if (t.t !== 'name' || KEYWORDS.has(t.v)) throw new PyError(M('Здесь нужно имя', 'Expected a name here'), t.line);
    return t.v;
  };

  const block = (): Stmt[] => {
    expectOp(':');
    if (peek().t !== 'nl') {
      // a one-line body: `if x: stop()`
      return [simple()];
    }
    next();
    if (peek().t !== 'indent') throw new PyError(M('После двоеточия нужен блок с отступом', 'An indented block must follow the colon'), peek().line);
    next();
    const body: Stmt[] = [];
    while (peek().t !== 'dedent' && peek().t !== 'eof') body.push(statement());
    if (peek().t === 'dedent') next();
    return body;
  };

  const simple = (): Stmt => {
    const t = peek();
    const line = t.line;
    let s: Stmt;
    if (isKw('pass') || isKw('break') || isKw('continue')) {
      next();
      s = { k: t.v as 'pass', line };
    } else if (isKw('return')) {
      next();
      s = { k: 'return', e: peek().t === 'nl' ? null : expr(), line };
    } else {
      const e = expr();
      if (peek().t === 'op' && ['=', '+=', '-=', '*=', '/='].includes(peek().v)) {
        const op = next().v;
        if (e.k === 'name') s = { k: 'assign', name: e.v, op, e: expr(), line };
        else if (e.k === 'idx' && e.a.k === 'name') s = { k: 'assign', name: e.a.v, op, idx: e.i, e: expr(), line };
        else throw new PyError(M('Присвоить можно только переменной', 'You can only assign to a variable'), line);
      } else s = { k: 'expr', e, line };
    }
    const end = next();
    if (end.t !== 'nl' && end.t !== 'eof') throw new PyError(M('Лишнее в конце строки', 'Unexpected text at the end of the line'), end.line);
    return s;
  };

  const statement = (): Stmt => {
    const t = peek();
    const line = t.line;
    if (t.t === 'indent') throw new PyError(M('Лишний отступ', 'Unexpected indent'), line);
    if (isKw('if')) {
      next();
      const branches = [{ cond: expr(), body: block() }];
      let els: Stmt[] | null = null;
      while (isKw('elif')) {
        next();
        branches.push({ cond: expr(), body: block() });
      }
      if (isKw('else')) {
        next();
        els = block();
      }
      return { k: 'if', branches, els, line };
    }
    if (isKw('while')) {
      next();
      return { k: 'while', cond: expr(), body: block(), line };
    }
    if (isKw('for')) {
      next();
      const name = expectName();
      if (!isKw('in')) throw new PyError(M('Нужно «in»: for i in range(4):', 'Expected “in”: for i in range(4):'), line);
      next();
      return { k: 'for', name, iter: expr(), body: block(), line };
    }
    if (isKw('def')) {
      next();
      const name = expectName();
      expectOp('(');
      const params: string[] = [];
      while (!isOp(')')) {
        params.push(expectName());
        if (isOp(',')) next();
      }
      expectOp(')');
      return { k: 'def', name, params, body: block(), line };
    }
    if (isKw('else') || isKw('elif')) throw new PyError(M(`«${t.v}» без «if» перед ним`, `“${t.v}” without an “if” before it`), line);
    return simple();
  };

  // precedence climbing
  // a conditional expression: a if cond else b
  const expr = (): Expr => {
    const a = or();
    if (isKw('if')) {
      const line = next().line;
      const cond = or();
      if (!isKw('else')) throw new PyError(M('После «… if условие» нужно «else …»', 'After “… if condition” an “else …” is needed'), line);
      next();
      return { k: 'cond', cond, a, b: expr(), line };
    }
    return a;
  };
  const or = (): Expr => {
    let a = and();
    while (isKw('or')) {
      const line = next().line;
      a = { k: 'bin', op: 'or', a, b: and(), line };
    }
    return a;
  };
  const and = (): Expr => {
    let a = not();
    while (isKw('and')) {
      const line = next().line;
      a = { k: 'bin', op: 'and', a, b: not(), line };
    }
    return a;
  };
  const not = (): Expr => {
    if (isKw('not')) {
      const line = next().line;
      return { k: 'un', op: 'not', a: not(), line };
    }
    return cmp();
  };
  const cmp = (): Expr => {
    let a = sum();
    while (peek().t === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(peek().v)) {
      const t = next();
      a = { k: 'bin', op: t.v, a, b: sum(), line: t.line };
    }
    return a;
  };
  const sum = (): Expr => {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const t = next();
      a = { k: 'bin', op: t.v, a, b: term(), line: t.line };
    }
    return a;
  };
  const term = (): Expr => {
    let a = unary();
    while (isOp('*') || isOp('/') || isOp('//') || isOp('%')) {
      const t = next();
      a = { k: 'bin', op: t.v, a, b: unary(), line: t.line };
    }
    return a;
  };
  const unary = (): Expr => {
    if (isOp('-') || isOp('+')) {
      const t = next();
      return { k: 'un', op: t.v, a: unary(), line: t.line };
    }
    return power();
  };
  const power = (): Expr => {
    const a = postfix();
    if (isOp('**')) {
      const t = next();
      return { k: 'bin', op: '**', a, b: unary(), line: t.line };
    }
    return a;
  };
  const postfix = (): Expr => {
    let a = atom();
    while (isOp('[')) {
      const line = next().line;
      const i = expr();
      expectOp(']');
      a = { k: 'idx', a, i, line };
    }
    return a;
  };
  const atom = (): Expr => {
    const t = next();
    if (t.t === 'num') return { k: 'num', v: parseFloat(t.v) };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'op' && t.v === '(') {
      const e = expr();
      expectOp(')');
      return e;
    }
    if (t.t === 'op' && t.v === '[') {
      const items: Expr[] = [];
      while (!isOp(']')) {
        items.push(expr());
        if (isOp(',')) next();
        else break;
      }
      expectOp(']');
      return { k: 'list', items };
    }
    if (t.t === 'name') {
      if (t.v === 'True') return { k: 'const', v: true };
      if (t.v === 'False') return { k: 'const', v: false };
      if (t.v === 'None') return { k: 'const', v: null };
      if (KEYWORDS.has(t.v)) throw new PyError(M(`«${t.v}» здесь не к месту`, `“${t.v}” is out of place here`), t.line);
      if (isOp('(')) {
        next();
        const args: Expr[] = [];
        while (!isOp(')')) {
          args.push(expr());
          if (isOp(',')) next();
          else break;
        }
        expectOp(')');
        return { k: 'call', f: t.v, args, line: t.line };
      }
      return { k: 'name', v: t.v, line: t.line };
    }
    if (t.t === 'nl' || t.t === 'eof') throw new PyError(M('Строка оборвалась: не хватает значения', 'The line ends too early: a value is missing'), t.line);
    throw new PyError(M(`Не ожидал «${t.v}»`, `Did not expect “${t.v}”`), t.line);
  };

  const prog: Stmt[] = [];
  while (peek().t !== 'eof') {
    if (peek().t === 'nl') {
      next();
      continue;
    }
    if (peek().t === 'dedent') {
      next();
      continue;
    }
    prog.push(statement());
  }
  return prog;
}

/* ---------- running ---------- */

class Break {}
class Continue {}
class Return {
  v: Val;
  constructor(v: Val) {
    this.v = v;
  }
}

export interface Host {
  /** instant functions: sensors, motors(), print() … */
  fns: Record<string, (args: Val[], line: number) => Val>;
  /** commands that take time; the interpreter yields them to the host */
  acts: Set<string>;
  /** names defined before the program starts (HIGH, LOW, A0 …) */
  consts?: Record<string, Val>;
}

const BUDGET = 300; // statements per controller tick

export function compile(src: string, lang: Lang) {
  LANG = lang;
  return parse(tokenize(src));
}

const show = (v: Val): string => (v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : Array.isArray(v) ? `[${v.map(show).join(', ')}]` : typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : typeof v === 'object' ? `<${v.fn}>` : v);
export const fmtVal = show;

export function* run(prog: Stmt[], host: Host, lang: Lang, trace = false): Generator<Yield, void, void> {
  LANG = lang;
  const globals = new Map<string, Val>(Object.entries(host.consts ?? {}));
  let steps = 0;
  let calls = 0;
  const num = (v: Val, line: number): number => {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    throw new PyError(M(`Нужно число, а здесь ${show(v)}`, `A number is needed, got ${show(v)}`), line);
  };
  const truthy = (v: Val) => !(v === null || v === false || v === 0 || v === '' || (Array.isArray(v) && v.length === 0));

  function* tick(): Generator<Yield, void, void> {
    if (++steps >= BUDGET) {
      steps = 0;
      yield { t: 'tick' };
    }
  }

  const BUILTIN: Record<string, (a: Val[], line: number) => Val> = {
    range: (a, line) => {
      const n = a.map((x) => num(x, line));
      const [from, to, step] = n.length === 1 ? [0, n[0], 1] : [n[0], n[1], n[2] ?? 1];
      if (step === 0) throw new PyError(M('Шаг range не может быть 0', 'range step cannot be 0'), line);
      const out: number[] = [];
      for (let i = from; step > 0 ? i < to : i > to; i += step) {
        out.push(i);
        if (out.length > 10000) throw new PyError(M('Слишком длинный range', 'range is too long'), line);
      }
      return out;
    },
    abs: (a, l) => Math.abs(num(a[0], l)),
    min: (a, l) => Math.min(...(Array.isArray(a[0]) ? a[0] : a).map((x) => num(x, l))),
    max: (a, l) => Math.max(...(Array.isArray(a[0]) ? a[0] : a).map((x) => num(x, l))),
    round: (a, l) => (a.length > 1 ? Math.round(num(a[0], l) * 10 ** num(a[1], l)) / 10 ** num(a[1], l) : Math.round(num(a[0], l))),
    int: (a, l) => Math.trunc(typeof a[0] === 'string' ? parseFloat(a[0]) : num(a[0], l)),
    float: (a, l) => (typeof a[0] === 'string' ? parseFloat(a[0]) : num(a[0], l)),
    str: (a) => show(a[0]),
    len: (a, l) => {
      if (Array.isArray(a[0]) || typeof a[0] === 'string') return a[0].length;
      throw new PyError(M('len() нужен список или строка', 'len() needs a list or a string'), l);
    },
    sqrt: (a, l) => Math.sqrt(num(a[0], l)),
    sin: (a, l) => Math.sin((num(a[0], l) * Math.PI) / 180),
    cos: (a, l) => Math.cos((num(a[0], l) * Math.PI) / 180),
  };

  function* ev(e: Expr, scope: Map<string, Val>): Generator<Yield, Val, void> {
    switch (e.k) {
      case 'num':
        return e.v;
      case 'str':
        return e.v;
      case 'const':
        return e.v;
      case 'list': {
        const out: Val[] = [];
        for (const it of e.items) out.push(yield* ev(it, scope));
        return out;
      }
      case 'name': {
        if (scope.has(e.v)) return scope.get(e.v)!;
        if (globals.has(e.v)) return globals.get(e.v)!;
        if (host.fns[e.v] || host.acts.has(e.v) || BUILTIN[e.v]) throw new PyError(M(`${e.v} — это команда, ей нужны скобки: ${e.v}()`, `${e.v} is a command and needs brackets: ${e.v}()`), e.line);
        throw new PyError(M(`Переменная «${e.v}» ещё не задана`, `The variable “${e.v}” is not defined yet`), e.line);
      }
      case 'idx': {
        const a = yield* ev(e.a, scope);
        const i = num(yield* ev(e.i, scope), e.line);
        if (!Array.isArray(a) && typeof a !== 'string') throw new PyError(M('Индекс можно брать только у списка', 'Only a list can be indexed'), e.line);
        const k = i < 0 ? a.length + i : i;
        if (k < 0 || k >= a.length || !Number.isInteger(k)) throw new PyError(M(`Индекс ${i} за пределами списка`, `Index ${i} is out of range`), e.line);
        return a[k];
      }
      case 'cond':
        return truthy(yield* ev(e.cond, scope)) ? yield* ev(e.a, scope) : yield* ev(e.b, scope);
      case 'un': {
        const a = yield* ev(e.a, scope);
        if (e.op === 'not') return !truthy(a);
        return e.op === '-' ? -num(a, e.line) : num(a, e.line);
      }
      case 'bin': {
        if (e.op === 'and') {
          const a = yield* ev(e.a, scope);
          return truthy(a) ? yield* ev(e.b, scope) : a;
        }
        if (e.op === 'or') {
          const a = yield* ev(e.a, scope);
          return truthy(a) ? a : yield* ev(e.b, scope);
        }
        const a = yield* ev(e.a, scope);
        const b = yield* ev(e.b, scope);
        if (e.op === '==') return show(a) === show(b);
        if (e.op === '!=') return show(a) !== show(b);
        if (e.op === '+' && (typeof a === 'string' || typeof b === 'string')) {
          if (typeof a !== 'string' || typeof b !== 'string') throw new PyError(M('Строку можно сложить только со строкой — оберни число в str()', 'A string adds only to a string: wrap the number in str()'), e.line);
          return a + b;
        }
        if (e.op === '+' && Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
        const x = num(a, e.line);
        const y = num(b, e.line);
        switch (e.op) {
          case '+':
            return x + y;
          case '-':
            return x - y;
          case '*':
            return x * y;
          case '/':
            if (y === 0) throw new PyError(M('Деление на ноль', 'Division by zero'), e.line);
            return x / y;
          case '//':
            if (y === 0) throw new PyError(M('Деление на ноль', 'Division by zero'), e.line);
            return Math.floor(x / y);
          case '%':
            if (y === 0) throw new PyError(M('Деление на ноль', 'Division by zero'), e.line);
            return ((x % y) + y) % y;
          case '**':
            return x ** y;
          case '<':
            return x < y;
          case '>':
            return x > y;
          case '<=':
            return x <= y;
          case '>=':
            return x >= y;
        }
        throw new PyError('?', e.line);
      }
      case 'call': {
        const args: Val[] = [];
        for (const a of e.args) args.push(yield* ev(a, scope));
        yield* tick();
        const user = scope.get(e.f) ?? globals.get(e.f);
        if (user && typeof user === 'object' && !Array.isArray(user)) {
          if (args.length !== user.params.length) throw new PyError(M(`${e.f}() ждёт ${user.params.length} арг., а получила ${args.length}`, `${e.f}() takes ${user.params.length} arguments, got ${args.length}`), e.line);
          if (++calls > 200) throw new PyError(M('Слишком глубокая рекурсия', 'Recursion is too deep'), e.line);
          const local = new Map<string, Val>();
          user.params.forEach((p, i) => local.set(p, args[i]));
          try {
            yield* block(user.body, local);
          } catch (x) {
            if (x instanceof Return) return x.v;
            throw x;
          } finally {
            calls--;
          }
          return null;
        }
        if (host.acts.has(e.f)) {
          yield { t: 'act', name: e.f, args: args.map((a) => num(a, e.line)), line: e.line };
          return null;
        }
        const f = host.fns[e.f] ?? BUILTIN[e.f];
        if (!f) throw new PyError(M(`Нет такой команды: ${e.f}()`, `There is no command ${e.f}()`), e.line);
        return f(args, e.line);
      }
    }
  }

  function* block(body: Stmt[], scope: Map<string, Val>): Generator<Yield, void, void> {
    for (const s of body) yield* stmt(s, scope);
  }

  const setVar = (scope: Map<string, Val>, name: string, v: Val) => void scope.set(name, v);

  const consts = new Set(Object.keys(host.consts ?? {}));
  const snapshot = (scope: Map<string, Val>): [string, string][] => {
    const out = new Map<string, string>();
    const add = (m: Map<string, Val>) => m.forEach((v, k) => !consts.has(k) && !(v && typeof v === 'object' && !Array.isArray(v)) && out.set(k, show(v)));
    add(globals);
    if (scope !== globals) add(scope);
    return [...out.entries()];
  };

  function* stmt(s: Stmt, scope: Map<string, Val>): Generator<Yield, void, void> {
    if (trace && s.k !== 'def') yield { t: 'line', line: s.line, vars: snapshot(scope) };
    yield* tick();
    try {
      switch (s.k) {
        case 'expr':
          yield* ev(s.e, scope);
          return;
        case 'assign': {
          let v = yield* ev(s.e, scope);
          if (s.idx) {
            const list = scope.get(s.name) ?? globals.get(s.name);
            if (!Array.isArray(list)) throw new PyError(M(`«${s.name}» — не список`, `“${s.name}” is not a list`), s.line);
            const i = num(yield* ev(s.idx, scope), s.line);
            const k = i < 0 ? list.length + i : i;
            if (k < 0 || k >= list.length) throw new PyError(M(`Индекс ${i} за пределами списка`, `Index ${i} is out of range`), s.line);
            list[k] = v;
            return;
          }
          if (s.op !== '=') {
            const old = scope.has(s.name) ? scope.get(s.name)! : globals.has(s.name) ? globals.get(s.name)! : undefined;
            if (old === undefined) throw new PyError(M(`Переменная «${s.name}» ещё не задана`, `The variable “${s.name}” is not defined yet`), s.line);
            const op = s.op[0];
            if (op === '+' && typeof old === 'string' && typeof v === 'string') v = old + v;
            else {
              const x = num(old, s.line);
              const y = num(v, s.line);
              if (op === '/' && y === 0) throw new PyError(M('Деление на ноль', 'Division by zero'), s.line);
              v = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : x / y;
            }
          }
          setVar(scope, s.name, v);
          return;
        }
        case 'if': {
          for (const b of s.branches)
            if (truthy(yield* ev(b.cond, scope))) {
              yield* block(b.body, scope);
              return;
            }
          if (s.els) yield* block(s.els, scope);
          return;
        }
        case 'while':
          while (truthy(yield* ev(s.cond, scope))) {
            try {
              yield* block(s.body, scope);
            } catch (x) {
              if (x instanceof Break) break;
              if (x instanceof Continue) continue;
              throw x;
            }
            yield* tick();
          }
          return;
        case 'for': {
          const it = yield* ev(s.iter, scope);
          if (!Array.isArray(it) && typeof it !== 'string') throw new PyError(M('for перебирает список или range(...)', 'for goes over a list or range(...)'), s.line);
          for (const v of Array.from(it as Val[])) {
            setVar(scope, s.name, v);
            try {
              yield* block(s.body, scope);
            } catch (x) {
              if (x instanceof Break) break;
              if (x instanceof Continue) continue;
              throw x;
            }
          }
          return;
        }
        case 'def':
          setVar(scope, s.name, { fn: s.name, params: s.params, body: s.body });
          return;
        case 'return':
          if (calls === 0) throw new PyError(M('return можно писать только внутри def', 'return only works inside def'), s.line);
          throw new Return(s.e ? yield* ev(s.e, scope) : null);
        case 'break':
          throw new Break();
        case 'continue':
          throw new Continue();
        case 'pass':
          return;
      }
    } catch (x) {
      if (x instanceof PyError || x instanceof Break || x instanceof Continue || x instanceof Return) throw x;
      throw new PyError(String((x as Error)?.message ?? x), s.line);
    }
  }

  // break/continue that escape every loop are mistakes in the program
  try {
    yield* block(prog, globals);
  } catch (x) {
    if (x instanceof Break || x instanceof Continue) throw new PyError(M('break/continue вне цикла', 'break/continue outside a loop'), 0);
    throw x;
  }
}
