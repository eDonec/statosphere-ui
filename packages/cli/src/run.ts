import { spawn } from "node:child_process";

const quote = (argument: string) => {
  if (/["%\r\n]/.test(argument)) {
    throw new Error(`The Windows command line cannot take ${JSON.stringify(argument)} as an argument.`);
  }
  return /^[\w@+=:,./~-]+$/.test(argument) ? argument : `"${argument}"`;
};

export interface RunOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  extendEnv?: boolean;
  timeout?: number;
  maxBuffer?: number;
  stripFinalNewline?: boolean;
}

export function execa(
  command: string,
  args: string[] = [],
  options: RunOptions = {},
): Promise<{ stdout: string; stderr: string }> {
  const viaShell = process.platform === "win32" && !["git", "gh"].includes(command);
  const settings = {
    cwd: options.cwd,
    env: options.extendEnv === false ? options.env : { ...process.env, ...options.env },
    windowsHide: true,
  };
  return new Promise((resolve, reject) => {
    const child = viaShell
      ? spawn([command, ...args.map(quote)].join(" "), { ...settings, shell: true })
      : spawn(command, args, settings);
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    const limit = options.maxBuffer ?? Number.POSITIVE_INFINITY;
    let size = 0;
    let timedOut = false;
    let isMaxBuffer = false;
    const timer = options.timeout
      ? setTimeout(() => {
          timedOut = true;
          child.kill();
        }, options.timeout)
      : undefined;
    child.stdin.end();
    child.stdout.on("data", (chunk: Buffer) => {
      size += chunk.length;
      stdout.push(chunk);
      if (size > limit) {
        isMaxBuffer = true;
        child.kill();
      }
    });
    child.stderr.on("data", (chunk: Buffer) => stderr.push(chunk));
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (exitCode) => {
      clearTimeout(timer);
      const output = Buffer.concat(stdout).toString("utf8");
      const errors = Buffer.concat(stderr).toString("utf8");
      if (exitCode === 0 && !timedOut && !isMaxBuffer) {
        resolve({
          stdout: options.stripFinalNewline === false ? output : output.replace(/\r?\n$/, ""),
          stderr: errors,
        });
        return;
      }
      const reason = timedOut ? "timed out" : isMaxBuffer ? "wrote too much" : `failed with exit code ${exitCode}`;
      const message = `Command ${reason}: ${[command, ...args].join(" ")}\n\n${errors || output}`;
      reject(Object.assign(new Error(message), { exitCode, stdout: output, stderr: errors, timedOut, isMaxBuffer }));
    });
  });
}
