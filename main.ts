// agent-assigns-me-tasks — One-Liner Open: The Funniest AI Agent Joke
// Writes exactly one joke line to /output/entry.txt, byte-exact, no
// trailing newline. The line is a fixed string: deterministic by design,
// so every run produces the identical file.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My agent now assigns me tasks: 'Per your 2 a.m. prompt, please clarify what you meant by do the thing — I have prepared 14 follow-up questions and a short survey.'";

const GATE_MIN = 1;
const GATE_MAX = 280;

function outputDir(): string {
  // The grader mounts /output; a local run can point elsewhere.
  return process.env.OUTPUT_DIR ?? "/output";
}

function clearContents(dir: string): void {
  // Clear only the directory's CONTENTS. Never remove the directory
  // itself: on the grader it is a mount point and deleting it fails.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function main(): void {
  const chars = [...LINE].length;
  if (chars < GATE_MIN || chars > GATE_MAX) {
    throw new Error(
      `entry line is ${chars} characters, outside the ${GATE_MIN}-${GATE_MAX} gate`,
    );
  }
  if (LINE.trim().length === 0) {
    throw new Error("entry line must not be only whitespace");
  }
  const dir = outputDir();
  clearContents(dir);
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Read back and verify: the file must hold the line byte-exact, so a
  // silent truncation or encoding slip fails loudly instead of shipping.
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    throw new Error("entry.txt does not match the entry line byte-exact");
  }
  console.log(`wrote ${chars} characters to ${target}`);
}

main();
