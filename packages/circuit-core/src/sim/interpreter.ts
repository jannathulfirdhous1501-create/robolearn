 /**
 * A small interpreter for a beginner subset of Arduino C/C++.
 * It doubles as the "basic compiler" (syntax and name checks with line numbers) and as the
 * simulator runtime (delay() pauses the program, everything else runs instantly).
 */
export interface Diagnostic {
  line: number;
  column: number;
  severity: 'error' | 'warning';
  message: string;
}

class SketchError extends Error {
  constructor(
    public line: number,
    public column: number,
    message: string,
  ) {
    super(message);
  }
}

type TokType = 'num' | 'str' | 'id' | 'op' | 'eof';

interface UsedName {
  name: string;
  line: number;
  col: number;
  call: boolean;
}
interface Token {
  t: TokType;
  v: string;
  line: number;
  col: number;
  endLine: number;
}
 
const TYPES = new Set([
  'void',
  'int',
  'long',
  'short',
  'unsigned',
  'signed',
  'byte',
  'word',
  'bool',
  'boolean',
  'float',
  'double',
  'char',
  'String',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'size_t',
]);
const QUALIFIERS = new Set(['const', 'static', 'volatile']);
const CONSTANTS: Record<string, number> = {
  HIGH: 1,
  LOW: 0,
  INPUT: 0,
  OUTPUT: 1,
  INPUT_PULLUP: 2,
  true: 1,
  false: 0,
  LED_BUILTIN: 13,
  A0: 14,
  A1: 15,
  A2: 16,
  A3: 17,
  A4: 18,
  A5: 19,
  PI: Math.PI,
};
const BUILTINS = new Set([
  'pinMode',
  'digitalWrite',
  'digitalRead',
  'analogRead',
  'analogWrite',
  'delay',
  'delayMicroseconds',
  'millis',
  'micros',
  'abs',
  'min',
  'max',
  'map',
  'constrain',
  'random',
  'tone',
  'noTone',
  'sqrt',
  'pow',
  'Serial.begin',
  'Serial.print',
  'Serial.println',
]);
 
function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0,
    line = 1,
    col = 1;
  const adv = (n = 1) => {
    for (let k = 0; k < n; k++) {
      if (src[i] === '\n') {
        line++;
        col = 1;
      } else col++;
      i++;
    }
  };
  const ops3 = ['<<=', '>>='];
  const ops2 = [
    '==',
    '!=',
    '<=',
    '>=',
    '&&',
    '||',
    '++',
    '--',
    '+=',
    '-=',
    '*=',
    '/=',
    '%=',
    '<<',
    '>>',
  ];
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      adv();
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') adv();
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const sl = line,
        sc = col;
      adv(2);
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) adv();
      if (i >= src.length)
        throw new SketchError(sl, sc, 'This comment is never closed. Add */ to close it.');
      adv(2);
      continue;
    }
    if (c === '#') {
      const sl = line,
        sc = col;
      let text = '';
      while (i < src.length && src[i] !== '\n') {
        text += src[i];
        adv();
      }
      const m = text.match(/^#define\s+([A-Za-z_]\w*)\s+(.+)$/);
      if (m) {
        out.push({ t: 'id', v: '#define', line: sl, col: sc, endLine: sl });
        out.push({ t: 'id', v: m[1], line: sl, col: sc, endLine: sl });
        out.push({ t: 'num', v: m[2].trim(), line: sl, col: sc, endLine: sl });
      }
      continue;
    }
    const sl = line,
      sc = col;
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let v = '';
      if (c === '0' && /[xX]/.test(src[i + 1] ?? '')) {
        v = '0x';
        adv(2);
        while (/[0-9a-fA-F]/.test(src[i] ?? '')) {
          v += src[i];
          adv();
        }
      } else {
        while (/[0-9.]/.test(src[i] ?? '')) {
          v += src[i];
          adv();
        }
      }
      while (/[uUlLfF]/.test(src[i] ?? '')) adv();
      out.push({ t: 'num', v, line: sl, col: sc, endLine: line });
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let v = '';
      while (/\w/.test(src[i] ?? '')) {
        v += src[i];
        adv();
      }
      out.push({ t: 'id', v, line: sl, col: sc, endLine: line });
      continue;
    }
    if (c === '"') {
      let v = '';
      adv();
      while (i < src.length && src[i] !== '"' && src[i] !== '\n') {
        if (src[i] === '\\') {
          adv();
          v += src[i] === 'n' ? '\n' : (src[i] ?? '');
        } else v += src[i];
        adv();
      }
      if (src[i] !== '"')
        throw new SketchError(sl, sc, 'This text is missing its closing quote ".');
      adv();
      out.push({ t: 'str', v, line: sl, col: sc, endLine: line });
      continue;
    }
    if (c === "'") {
      const ch = src[i + 1] ?? '';
      if (src[i + 2] !== "'") throw new SketchError(sl, sc, "A character must look like 'a'.");
      adv(3);
      out.push({ t: 'num', v: String(ch.charCodeAt(0)), line: sl, col: sc, endLine: line });
      continue;
    }
    const three = src.slice(i, i + 3),
      two = src.slice(i, i + 2);
    if (ops3.includes(three)) {
      adv(3);
      out.push({ t: 'op', v: three, line: sl, col: sc, endLine: line });
      continue;
    }
    if (ops2.includes(two)) {
      adv(2);
      out.push({ t: 'op', v: two, line: sl, col: sc, endLine: line });
      continue;
    }
    if ('(){}[];,.+-*/%<>=!&|^~?:'.includes(c)) {
      adv();
      out.push({ t: 'op', v: c, line: sl, col: sc, endLine: line });
      continue;
    }
    throw new SketchError(sl, sc, `Unexpected character "${c}".`);
  }
  out.push({ t: 'eof', v: '', line, col, endLine: line });
  return out;
}
 
// ---------- AST ----------
type Expr =
  | { k: 'num'; v: number; line: number }
  | { k: 'str'; v: string; line: number }
  | { k: 'id'; name: string; line: number; col: number }
  | { k: 'call'; name: string; args: Expr[]; line: number; col: number }
  | { k: 'un'; op: string; e: Expr; line: number }
  | { k: 'bin'; op: string; l: Expr; r: Expr; line: number }
  | { k: 'assign'; op: string; name: string; e: Expr | null; line: number }
  | { k: 'cond'; c: Expr; a: Expr; b: Expr; line: number };
type Stmt =
  | { k: 'block'; body: Stmt[] }
  | { k: 'var'; name: string; init: Expr | null; line: number }
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'if'; c: Expr; then: Stmt; else_: Stmt | null; line: number }
  | { k: 'while'; c: Expr; body: Stmt; line: number }
  | { k: 'for'; init: Stmt[]; c: Expr | null; update: Expr | null; body: Stmt; line: number }
  | { k: 'return'; e: Expr | null; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number };
interface FuncDef {
  name: string;
  params: string[];
  body: Stmt[];
  line: number;
}
export interface Program {
  globals: Stmt[];
  funcs: Map<string, FuncDef>;
  defines: Map<string, number>;
}
 
class Parser {
  private p = 0;
  private declared = new Set<string>();
  private used: UsedName[] = [];
  constructor(private toks: Token[]) {}
  private get cur() {
    return this.toks[this.p];
  }
  private prev() {
    return this.toks[Math.max(0, this.p - 1)];
  }
  private is(v: string) {
    return this.cur.t === 'op' && this.cur.v === v;
  }
  private isId(v: string) {
    return this.cur.t === 'id' && this.cur.v === v;
  }
  private eat(v: string) {
    if (this.is(v)) {
      this.p++;
      return true;
    }
    return false;
  }
  private expect(v: string, why: string) {
    if (this.eat(v)) return;
    // A missing ; or ) is best reported where the previous line ended.
    const at = v === ';' || v === ')' ? this.prev() : this.cur;
    throw new SketchError(at.endLine, at.col, `Expected "${v}" ${why}`);
  }
 
  parseProgram(): { program: Program; names: { declared: Set<string>; used: UsedName[] } } {
    const program: Program = { globals: [], funcs: new Map(), defines: new Map() };
    while (this.cur.t !== 'eof') {
      if (this.isId('#define')) {
        this.p++;
        const name = this.cur.v;
        this.p++;
        const num = Number(this.cur.v);
        this.p++;
        if (Number.isNaN(num))
          throw new SketchError(
            this.prev().line,
            this.prev().col,
            `#define ${name} must be a number.`,
          );
        program.defines.set(name, num);
        this.declared.add(name);
        continue;
      }
      const startTok = this.cur;
      if (!this.startsType())
        throw new SketchError(
          startTok.line,
          startTok.col,
          `Unexpected "${startTok.v}". Code must be inside setup(), loop() or another function.`,
        );
      this.skipType();
      if (this.cur.t !== 'id')
        throw new SketchError(this.cur.line, this.cur.col, 'Expected a name here.');
      const name = this.cur.v;
      const nameTok = this.cur;
      this.p++;

if (this.is('(')) {
  this.p++;
  const params: string[] = [];
  while (!this.is(')')) {
    if (this.isId('void') && this.toks[this.p + 1].v === ')') {
      this.p++;
      break;
    }
    this.skipType();
    if (this.cur.t !== 'id')
      throw new SketchError(this.cur.line, this.cur.col, 'Expected a parameter name.');
    params.push(this.cur.v);
    this.declared.add(this.cur.v);
    this.p++;
    if (!this.eat(',')) break;
  }
  this.expect(')', 'to close the parameter list.');
  if (program.funcs.has(name))
    throw new SketchError(nameTok.line, nameTok.col, `Function "${name}" is defined twice.`);
  this.declared.add(name);
  const body = this.block();
  program.funcs.set(name, { name, params, body: body.body, line: nameTok.line });
} else if (this.is(')') || this.is('{')) {
  throw new SketchError(
    this.cur.line,
    this.cur.col,
    `Expected "(" after function name "${name}".`,
  );
} else {
  this.p--;
  program.globals.push(...this.varDecl(true));
}

    }
    return { program, names: { declared: this.declared, used: this.used } };
  }
 
  private startsType() {
    return this.cur.t === 'id' && (TYPES.has(this.cur.v) || QUALIFIERS.has(this.cur.v));
  }
  private skipType() {
    while (this.cur.t === 'id' && (TYPES.has(this.cur.v) || QUALIFIERS.has(this.cur.v))) this.p++;
  }
 
  private varDecl(global = false): Stmt[] {
    const out: Stmt[] = [];
    do {
      if (this.cur.t !== 'id')
        throw new SketchError(this.cur.line, this.cur.col, 'Expected a variable name.');
      const name = this.cur.v,
        line = this.cur.line;
      this.p++;
      if (this.is('['))
        throw new SketchError(line, this.cur.col, 'Arrays are not supported in the simulator yet.');
      this.declared.add(name);
      let init: Expr | null = null;
      if (this.eat('=')) init = this.expr();
      out.push({ k: 'var', name, init, line });
    } while (this.eat(','));
    this.expect(
      ';',
      global ? 'at the end of the variable declaration.' : 'at the end of the declaration.',
    );
    return out;
  }
 
  private block(): Extract<Stmt, { k: 'block' }> {
    this.expect('{', 'to start the block.');
    const body: Stmt[] = [];
    while (!this.is('}')) {
      if (this.cur.t === 'eof')
        throw new SketchError(
          this.prev().endLine,
          this.prev().col,
          'A closing brace "}" is missing.',
        );
      body.push(...this.stmt());
    }
    this.p++;
    return { k: 'block', body };
  }
 
  private stmt(): Stmt[] {
    const t = this.cur;
    if (this.is('{')) return [this.block()];
    if (this.is('}')) throw new SketchError(t.line, t.col, 'Extra closing brace "}".');
    if (this.startsType()) {
      this.skipType();
      return this.varDecl();
    }
    if (t.t === 'id') {
      switch (t.v) {
        case 'if': {
          this.p++;
          this.expect('(', 'after if.');
          const c = this.expr();
          this.expect(')', 'to close the if condition.');
          const then = this.single();
          let else_: Stmt | null = null;
          if (this.isId('else')) {
            this.p++;
            else_ = this.single();
          }
          return [{ k: 'if', c, then, else_, line: t.line }];
        }
        case 'while': {
          this.p++;
          this.expect('(', 'after while.');
          const c = this.expr();
          this.expect(')', 'to close the while condition.');
          return [{ k: 'while', c, body: this.single(), line: t.line }];
        }
        case 'for': {
          this.p++;
          this.expect('(', 'after for.');
          let init: Stmt[] = [];
          if (this.startsType()) {
            this.skipType();
            init = this.varDecl();
          } else if (!this.is(';')) {
            init = [{ k: 'expr', e: this.expr(), line: t.line }];
            this.expect(';', 'after the for initialiser.');
          } else this.p++;
          const c = this.is(';') ? null : this.expr();
          this.expect(';', 'after the for condition.');
          const update = this.is(')') ? null : this.expr();
          this.expect(')', 'to close the for header.');
          return [{ k: 'for', init, c, update, body: this.single(), line: t.line }];
        }
        case 'return': {
          this.p++;
          const e = this.is(';') ? null : this.expr();
          this.expect(';', 'after return.');
          return [{ k: 'return', e, line: t.line }];
        }
        case 'break':
          this.p++;
          this.expect(';', 'after break.');
          return [{ k: 'break', line: t.line }];
        case 'continue':
          this.p++;
          this.expect(';', 'after continue.');
          return [{ k: 'continue', line: t.line }];
        case 'else':
          throw new SketchError(t.line, t.col, '"else" has no matching "if".');
      }
    }
    if (this.is(';')) {
      this.p++;
      return [];
    }
    const e = this.expr();
    if (e.k !== 'call' && e.k !== 'assign')
      throw new SketchError(
        t.line,
        t.col,
        'This line does nothing. Did you mean to call a function or assign a value?',
      );
    this.expect(';', 'at the end of the statement.');
    return [{ k: 'expr', e, line: t.line }];
  }
 
  private single(): Stmt {
    const s = this.stmt();
    return s.length === 1 ? s[0] : { k: 'block', body: s };
  }
 
  // precedence climbing
  private expr(): Expr {
    return this.assignment();
  }
  private assignment(): Expr {
    const cond = this.ternary();
    const t = this.cur;
    if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>='].includes(t.v)) {
      if (cond.k !== 'id')
        throw new SketchError(t.line, t.col, 'You can only assign to a variable.');
      this.p++;
      return { k: 'assign', op: t.v, name: cond.name, e: this.assignment(), line: t.line };
    }
    return cond;
  }
  private ternary(): Expr {
    const c = this.binary(0);
    if (this.eat('?')) {
      const a = this.assignment();
      this.expect(':', 'in the ?: expression.');
      return { k: 'cond', c, a, b: this.assignment(), line: this.prev().line };
    }
    return c;
  }
  private static LEVELS = [
    ['||'],
    ['&&'],
    ['|'],
    ['^'],
    ['&'],
    ['==', '!='],
    ['<', '>', '<=', '>='],
    ['<<', '>>'],
    ['+', '-'],
    ['*', '/', '%'],
  ];
  private binary(level: number): Expr {
    if (level >= Parser.LEVELS.length) return this.unary();
    let l = this.binary(level + 1);
    while (this.cur.t === 'op' && Parser.LEVELS[level].includes(this.cur.v)) {
      const op = this.cur.v,
        line = this.cur.line;
      this.p++;
      l = { k: 'bin', op, l, r: this.binary(level + 1), line };
    }
    return l;
  }
  private unary(): Expr {
    const t = this.cur;
    if (t.t === 'op' && ['!', '-', '+', '~'].includes(t.v)) {
      this.p++;
      return { k: 'un', op: t.v, e: this.unary(), line: t.line };
    }
    if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
      this.p++;
      const target = this.cur;
      if (target.t !== 'id')
        throw new SketchError(t.line, t.col, `${t.v} must be used on a variable.`);
      this.p++;
      this.used.push({ name: target.v, line: target.line, col: target.col, call: false });
      return {
        k: 'assign',
        op: t.v === '++' ? '+=' : '-=',
        name: target.v,
        e: { k: 'num', v: 1, line: t.line },
        line: t.line,
      };
    }
    return this.postfix();
  }
  private postfix(): Expr {
    const e = this.primary();
    if (e.k === 'id' && this.cur.t === 'op' && (this.cur.v === '++' || this.cur.v === '--')) {
      const op = this.cur.v;
      const line = this.cur.line;
      this.p++;
      return {
        k: 'assign',
        op: op === '++' ? '+=' : '-=',
        name: e.name,
        e: { k: 'num', v: 1, line },
        line,
      };
    }
    return e;
  }
  private primary(): Expr {
    const t = this.cur;
    if (t.t === 'num') {
      this.p++;
      return { k: 'num', v: t.v.startsWith('0x') ? parseInt(t.v, 16) : Number(t.v), line: t.line };
    }
    if (t.t === 'str') {
      this.p++;
      return { k: 'str', v: t.v, line: t.line };
    }
    if (this.eat('(')) {
      const e = this.expr();
      this.expect(')', 'to close the bracket.');
      return e;
    }
    if (t.t === 'id') {
      this.p++;
      let name = t.v;
      if (this.is('.') && this.toks[this.p + 1].t === 'id') {
        this.p++;
        name += '.' + this.cur.v;
        this.p++;
      }
      if (this.is('(')) {
        this.p++;
        const args: Expr[] = [];
        if (!this.is(')')) {
          do args.push(this.expr());
          while (this.eat(','));
        }
        this.expect(')', 'to close the function call.');
        this.used.push({ name, line: t.line, col: t.col, call: true });
        return { k: 'call', name, args, line: t.line, col: t.col };
      }
      this.used.push({ name, line: t.line, col: t.col, call: false });
      return { k: 'id', name, line: t.line, col: t.col };
    }
    throw new SketchError(
      t.line,
      t.col,
      t.t === 'eof' ? 'The code ended unexpectedly.' : `Unexpected "${t.v}".`,
    );
  }
}
 
export interface CompileResult {
  ok: boolean;
  diagnostics: Diagnostic[];
  program?: Program;
}
 
export function compileSketch(source: string): CompileResult {
  try {
    const { program, names } = new Parser(tokenize(source)).parseProgram();
    const diagnostics: Diagnostic[] = [];
    const err = (line: number, column: number, message: string) =>
      diagnostics.push({ line, column, severity: 'error', message });
    if (!program.funcs.has('setup')) err(1, 1, 'Your sketch needs a void setup() function.');
    if (!program.funcs.has('loop')) err(1, 1, 'Your sketch needs a void loop() function.');
    for (const u of names.used) {
      if (u.call) {
        if (!BUILTINS.has(u.name) && !program.funcs.has(u.name))
          err(u.line, u.col, `"${u.name}" is not a known function. Check the spelling.`);
      } else if (
        !names.declared.has(u.name) &&
        !(u.name in CONSTANTS) &&
        !program.defines.has(u.name)
      ) {
        err(
          u.line,
          u.col,
          `"${u.name}" was not declared. Declare it first, for example: int ${u.name} = 0;`,
        );
      }
    }
    return {
      ok: diagnostics.length === 0,
      diagnostics,
      program: diagnostics.length ? undefined : program,
    };
  } catch (e) {
    if (e instanceof SketchError)
      return {
        ok: false,
        diagnostics: [{ line: e.line, column: e.column, severity: 'error', message: e.message }],
      };
    throw e;
  }
}
 
// ---------- runtime ----------
export interface SketchIO {
  pinMode(pin: number, mode: number): void;
  digitalWrite(pin: number, value: number): void;
  digitalRead(pin: number): number;
  analogRead(pin: number): number;
  analogWrite(pin: number, value: number): void;
  millis(): number;
  serial(text: string): void;
  tone?(pin: number, freq: number): void;
}
 
export class RuntimeError extends Error {
  constructor(
    message: string,
    public line = 0,
  ) {
    super(message);
  }
}
 
type Signal = undefined | { s: 'break' } | { s: 'continue' } | { s: 'return'; v: number | string };
type Scope = Map<string, number | string>;
const STEP_LIMIT = 200_000;
 
/** Runs setup() then loop() forever. The generator yields the number of milliseconds to wait for each delay(). */
export function* runSketch(program: Program, io: SketchIO): Generator<number, void, void> {
  const globals: Scope = new Map();
  let steps = 0;
  let waited = false; // did the current loop() pass call delay()?
  const lookup = (scopes: Scope[], name: string): Scope | undefined => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return scopes[i];
    return globals.has(name) ? globals : undefined;
  };
  const num = (v: number | string, line: number) => {
    if (typeof v === 'string')
      throw new RuntimeError('Text cannot be used in a calculation here.', line);
    return v;
  };
  const truthy = (v: number | string) => (typeof v === 'string' ? v.length > 0 : v !== 0);
 
  function evalExpr(e: Expr, scopes: Scope[]): number | string {
    switch (e.k) {
      case 'num':
        return e.v;
      case 'str':
        return e.v;
      case 'id': {
        const sc = lookup(scopes, e.name);
        if (sc) return sc.get(e.name)!;
        if (program.defines.has(e.name)) return program.defines.get(e.name)!;
        if (e.name in CONSTANTS) return CONSTANTS[e.name];
        throw new RuntimeError(`"${e.name}" has no value yet.`, e.line);
      }
      case 'un': {
        const v = evalExpr(e.e, scopes);
        if (e.op === '!') return truthy(v) ? 0 : 1;
        if (e.op === '-') return -num(v, e.line);
        if (e.op === '~') return ~num(v, e.line);
        return num(v, e.line);
      }
      case 'bin': {
        if (e.op === '&&')
          return truthy(evalExpr(e.l, scopes)) && truthy(evalExpr(e.r, scopes)) ? 1 : 0;
        if (e.op === '||')
          return truthy(evalExpr(e.l, scopes)) || truthy(evalExpr(e.r, scopes)) ? 1 : 0;
        const l = evalExpr(e.l, scopes),
          r = evalExpr(e.r, scopes);
        if (e.op === '+' && (typeof l === 'string' || typeof r === 'string'))
          return String(l) + String(r);
        const a = num(l, e.line),
          b = num(r, e.line);
        switch (e.op) {
          case '+':
            return a + b;
          case '-':
            return a - b;
          case '*':
            return a * b;
          case '/':
            if (b === 0) throw new RuntimeError('Division by zero.', e.line);
            return Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b;
          case '%':
            return b === 0 ? 0 : a % b;
          case '==':
            return a === b ? 1 : 0;
          case '!=':
            return a !== b ? 1 : 0;
          case '<':
            return a < b ? 1 : 0;
          case '>':
            return a > b ? 1 : 0;
          case '<=':
            return a <= b ? 1 : 0;
          case '>=':
            return a >= b ? 1 : 0;
          case '&':
            return a & b;
          case '|':
            return a | b;
          case '^':
            return a ^ b;
          case '<<':
            return a << b;
          case '>>':
            return a >> b;
        }
        throw new RuntimeError(`Unsupported operator ${e.op}`, e.line);
      }
      case 'cond':
        return truthy(evalExpr(e.c, scopes)) ? evalExpr(e.a, scopes) : evalExpr(e.b, scopes);
      case 'assign': {
        const sc = lookup(scopes, e.name);
        if (!sc) throw new RuntimeError(`"${e.name}" was not declared.`, e.line);
        const rhs = e.e ? evalExpr(e.e, scopes) : 0;
        let v = rhs;
        if (e.op !== '=') {
          const cur = num(sc.get(e.name)!, e.line),
            r = num(rhs, e.line);
          const bin: Expr = {
            k: 'bin',
            op: e.op.slice(0, -1),
            l: { k: 'num', v: cur, line: e.line },
            r: { k: 'num', v: r, line: e.line },
            line: e.line,
          };
          v = evalExpr(bin, scopes);
        }
        sc.set(e.name, v);
        return v;
      }
      case 'call': {
        const user = program.funcs.get(e.name);
        if (user) {
          const g = callUser(
            user,
            e.args.map((a) => evalExpr(a, scopes)),
            e.line,
          );
          const r = g.next();
          if (!r.done)
            throw new RuntimeError(
              'delay() inside a function used as a value is not supported.',
              e.line,
            );
          return r.value ?? 0;
        }
        return builtin(e, scopes);
      }
    }
  }
 
  function builtin(e: Extract<Expr, { k: 'call' }>, scopes: Scope[]): number | string {
    const a = e.args.map((x) => evalExpr(x, scopes));
    const n = (i: number) => num(a[i] ?? 0, e.line);
    switch (e.name) {
      case 'pinMode':
        io.pinMode(n(0), n(1));
        return 0;
      case 'digitalWrite':
        io.digitalWrite(n(0), n(1) ? 1 : 0);
        return 0;
      case 'digitalRead':
        return io.digitalRead(n(0));
      case 'analogRead':
        return io.analogRead(n(0));
      case 'analogWrite':
        io.analogWrite(n(0), n(1));
        return 0;
      case 'millis':
        return io.millis();
      case 'micros':
        return io.millis() * 1000;
      case 'abs':
        return Math.abs(n(0));
      case 'min':
        return Math.min(n(0), n(1));
      case 'max':
        return Math.max(n(0), n(1));
      case 'sqrt':
        return Math.sqrt(n(0));
      case 'pow':
        return Math.pow(n(0), n(1));
      case 'constrain':
        return Math.min(Math.max(n(0), n(1)), n(2));
      case 'map':
        return Math.trunc(((n(0) - n(1)) * (n(4) - n(3))) / (n(2) - n(1)) + n(3));
      case 'random':
        return a.length > 1
          ? n(0) + Math.floor(Math.random() * (n(1) - n(0)))
          : Math.floor(Math.random() * n(0));
      case 'tone':
        io.tone?.(n(0), n(1));
        return 0;
      case 'noTone':
        io.tone?.(n(0), 0);
        return 0;
      case 'Serial.begin':
        return 0;
      case 'Serial.print':
        io.serial(String(a[0] ?? ''));
        return 0;
      case 'Serial.println':
        io.serial(String(a[0] ?? '') + '\n');
        return 0;
      case 'delay':
      case 'delayMicroseconds':
        throw new RuntimeError('delay() cannot be used inside an expression.', e.line);
    }
    throw new RuntimeError(`Unknown function ${e.name}`, e.line);
  }
 
  function* callUser(
    f: FuncDef,
    args: (number | string)[],
    line: number,
  ): Generator<number, number | string | undefined, void> {
    if (args.length !== f.params.length)
      throw new RuntimeError(
        `${f.name}() needs ${f.params.length} value(s) but got ${args.length}.`,
        line,
      );
    const scope: Scope = new Map();
    f.params.forEach((p, i) => scope.set(p, args[i]));
    const sig = yield* execBlock(f.body, [scope]);
    return sig && sig.s === 'return' ? sig.v : 0;
  }
 
  function* execBlock(body: Stmt[], scopes: Scope[]): Generator<number, Signal, void> {
    const scope: Scope = new Map();
    const inner = [...scopes, scope];
    for (const s of body) {
      const sig = yield* exec(s, inner);
      if (sig) return sig;
    }
    return undefined;
  }
 
  function* exec(s: Stmt, scopes: Scope[]): Generator<number, Signal, void> {
    if (++steps > STEP_LIMIT)
      throw new RuntimeError(
        'Your program ran for too long without waiting. Add a delay() inside loop().',
        'line' in s ? s.line : 0,
      );
    switch (s.k) {
      case 'block':
        return yield* execBlock(s.body, scopes);
      case 'var':
        scopes[scopes.length - 1].set(s.name, s.init ? evalExpr(s.init, scopes) : 0);
        return undefined;
      case 'expr': {
        const e = s.e;
        if (e.k === 'call') {
          if (e.name === 'delay' || e.name === 'delayMicroseconds') {
            const ms = num(evalExpr(e.args[0] ?? { k: 'num', v: 0, line: s.line }, scopes), s.line);
            steps = 0;
            waited = true;
            yield e.name === 'delay' ? ms : ms / 1000;
            return undefined;
          }
          const user = program.funcs.get(e.name);
          if (user) {
            yield* callUser(
              user,
              e.args.map((a) => evalExpr(a, scopes)),
              s.line,
            );
            return undefined;
          }
        }
        evalExpr(e, scopes);
        return undefined;
      }
      case 'if':
        if (truthy(evalExpr(s.c, scopes))) return yield* exec(s.then, scopes);
        return s.else_ ? yield* exec(s.else_, scopes) : undefined;
      case 'while':
        while (truthy(evalExpr(s.c, scopes))) {
          const sig = yield* exec(s.body, scopes);
          if (sig?.s === 'break') break;
          if (sig?.s === 'return') return sig;
        }
        return undefined;
      case 'for': {
        const scope: Scope = new Map();
        const inner = [...scopes, scope];
        for (const st of s.init) yield* exec(st, inner);
        while (s.c ? truthy(evalExpr(s.c, inner)) : true) {
          const sig = yield* exec(s.body, inner);
          if (sig?.s === 'break') break;
          if (sig?.s === 'return') return sig;
          if (s.update) evalExpr(s.update, inner);
          if (++steps > STEP_LIMIT)
            throw new RuntimeError('Your loop ran for too long without waiting.', s.line);
        }
        return undefined;
      }
      case 'return':
        return { s: 'return', v: s.e ? evalExpr(s.e, scopes) : 0 };
      case 'break':
        return { s: 'break' };
      case 'continue':
        return { s: 'continue' };
    }
  }
 
  for (const g of program.globals) yield* exec(g, [globals]);
  yield* callUser(program.funcs.get('setup')!, [], 0);
  const loop = program.funcs.get('loop')!;
  while (true) {
    waited = false;
    yield* callUser(loop, [], 0);
    // A pass with no delay() (for example an empty loop) must still give the page a moment to breathe.
    if (!waited) {
      steps = 0;
      yield 1;
    }
  }
}
 
/** Runs a sketch on a virtual clock (no real waiting). Used by tests and for quick checks. */
export function runVirtual(program: Program, io: Omit<SketchIO, 'millis'>, maxMs: number): number {
  let now = 0;
  const gen = runSketch(program, { ...io, millis: () => now });
  while (now <= maxMs) {
    const r = gen.next();
    if (r.done) break;
    now += r.value;
  }
  return now;
}
