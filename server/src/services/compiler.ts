import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { compileSketch, type Diagnostic } from '@robolearn/circuit-core';
 
export interface CompileOutput {
  ok: boolean;
  engine: 'basic' | 'arduino-cli';
  diagnostics: Diagnostic[];
  output?: string;
}
 
export interface CompileOptions {
  language: string;
  /** Fully qualified board name, e.g. arduino:avr:uno. Comes from the project's compilation settings. */
  fqbn?: string;
  /** Path to arduino-cli. When empty, the built-in beginner checker is used instead. */
  cliPath?: string;
  timeoutMs?: number;
}
 
const FQBN_RE = /^[A-Za-z0-9_.:=,-]{1,100}$/;
 
/** Parses lines like "/tmp/x/sketch/sketch.ino:5:3: error: 'foo' was not declared in this scope". */
export function parseCliDiagnostics(text: string): Diagnostic[] {
  const out: Diagnostic[] = [];
  const re = /sketch\.ino:(\d+):(\d+):\s*(fatal error|error|warning):\s*(.*)$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out.push({
      line: Number(m[1]),
      column: Number(m[2]),
      severity: m[3] === 'warning' ? 'warning' : 'error',
      message: m[4].trim(),
    });
  }
  return out;
}
 
function run(
  file: string,
  args: string[],
  timeoutMs: number,
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    // Run JavaScript CLI scripts through Node on Windows.
    // Real executable files such as arduino-cli.exe run directly.
    const isNodeScript = ['.mjs', '.cjs', '.js'].includes(
      path.extname(file).toLowerCase(),
    );

    const executable = isNodeScript ? process.execPath : file;
    const executableArgs = isNodeScript ? [file, ...args] : args;

    // execFile uses no shell.
    execFile(
      executable,
      executableArgs,
      { timeout: timeoutMs, maxBuffer: 5 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const code = err
          ? typeof (err as { code?: unknown }).code === 'number'
            ? (err as { code: number }).code
            : 1
          : 0;

        resolve({
          code,
          stdout: String(stdout),
          stderr: String(stderr) + (err && !stderr ? String(err.message) : ''),
        });
      },
    );
  });
}
 
export async function compileCode(code: string, opts: CompileOptions): Promise<CompileOutput> {
  if (opts.language !== 'arduino-cpp') {
    return {
      ok: false,
      engine: 'basic',
      diagnostics: [
        {
          line: 1,
          column: 1,
          severity: 'error',
          message: 'Only Arduino C/C++ can be compiled right now.',
        },
      ],
    };
  }
 
  if (!opts.cliPath) {
    const r = compileSketch(code);
    return { ok: r.ok, engine: 'basic', diagnostics: r.diagnostics };
  }
 
  const fqbn = opts.fqbn || 'arduino:avr:uno';
  if (!FQBN_RE.test(fqbn)) {
    return {
      ok: false,
      engine: 'arduino-cli',
      diagnostics: [
        {
          line: 1,
          column: 1,
          severity: 'error',
          message: 'This project has an invalid board setting. Ask your teacher to fix it.',
        },
      ],
    };
  }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `rl-${randomUUID().slice(0, 8)}-`));
  try {
    const sketchDir = path.join(dir, 'sketch');
    await fs.mkdir(sketchDir);
    await fs.writeFile(path.join(sketchDir, 'sketch.ino'), code, 'utf8');
    const r = await run(
      opts.cliPath,
      ['compile', '--fqbn', fqbn, sketchDir],
      opts.timeoutMs ?? 60_000,
    );
    const text = `${r.stderr}\n${r.stdout}`;
    const diagnostics = parseCliDiagnostics(text);
    if (r.code === 0)
      return { ok: true, engine: 'arduino-cli', diagnostics, output: r.stdout.slice(-2000) };
    if (!diagnostics.some((d) => d.severity === 'error')) {
      diagnostics.push({
        line: 1,
        column: 1,
        severity: 'error',
        message: 'The compiler could not build this code.',
      });
    }
    return { ok: false, engine: 'arduino-cli', diagnostics, output: text.slice(-2000) };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
