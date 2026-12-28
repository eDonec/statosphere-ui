import { cyan, green, red } from "./colours.ts";
import { logger } from "./logger.ts";

const FRAMES = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
const active = new Set<Spinner>();

export class Spinner {
  text: string;
  private readonly silent: boolean;
  private timer: NodeJS.Timeout | undefined;
  private frame = 0;

  constructor(text: string, silent = false) {
    this.text = text;
    this.silent = silent;
  }

  get isSpinning() {
    return this.timer !== undefined;
  }

  start(text = this.text) {
    this.text = text;
    if (this.silent || this.isSpinning) {
      return this;
    }
    if (process.stderr.isTTY) {
      this.timer = setInterval(() => this.render(), 80);
      active.add(this);
      this.render();
    } else {
      process.stderr.write(`- ${this.text}\n`);
    }
    return this;
  }

  stop() {
    if (this.isSpinning) {
      clearInterval(this.timer);
      this.timer = undefined;
      active.delete(this);
      this.clear();
    }
    return this;
  }

  clear() {
    process.stderr.write("\r\x1b[K");
  }

  render() {
    this.frame = (this.frame + 1) % FRAMES.length;
    this.clear();
    process.stderr.write(`${cyan(FRAMES[this.frame])} ${this.text}`);
  }

  succeed(text?: string) {
    return this.end(green("✔"), text);
  }

  fail(text?: string) {
    return this.end(red("✖"), text);
  }

  info(text?: string) {
    return this.end(cyan("ℹ"), text);
  }

  stopAndPersist() {
    return this.end(" ");
  }

  private end(symbol: string, text = this.text) {
    this.stop();
    if (!this.silent) {
      process.stderr.write(`${symbol} ${text}\n`);
    }
    return this;
  }
}

export const spinner = (text = "", options: { silent?: boolean } = {}) => new Spinner(text, options.silent);

export function logAboveSpinner(message: string) {
  const spinning = [...active];
  for (const instance of spinning) {
    instance.clear();
  }
  logger.log(message);
  for (const instance of spinning) {
    instance.render();
  }
}
