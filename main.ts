// reply-k — The Worst Excuse for Replying k (make.fun, akun 1)
// Draft notes: three candidates were weighed against the judge brief.
// A leaking-fish-tank scene was vivid but its "dry hand" beat strained;
// a landlord voice-note line explained the nod, not the letter. The
// chosen line sets up real effort (read twice, drafted a reply), then
// twists at the green light: "k" was the first letter within reach.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I read all three paragraphs twice, drafted a reply in my head at a red light, then panicked when it turned green and sent the first letter I could reach.";

const MAX_CHARS = 280; // sealed gate: 1..280 characters, single line

function graphemeCount(text: string): number {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  let count = 0;
  for (const _segment of segmenter.segment(text)) count += 1;
  return count;
}

function wordCount(text: string): number {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  if (text.trim() === "") errors.push("empty or whitespace only");
  if (text !== text.trim()) errors.push("leading or trailing whitespace");
  if (/[\r\n]/.test(text)) errors.push("must be a single line");
  if (/\t/.test(text)) errors.push("tab character not allowed");
  if (/ {2,}/.test(text)) errors.push("double space");
  const chars = graphemeCount(text);
  if (chars < 1 || chars > MAX_CHARS) {
    errors.push(`grapheme count ${chars} outside 1..${MAX_CHARS}`);
  }
  if (!/[.!?]$/.test(text)) errors.push("must end with . ! or ?");
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) throw new Error(`entry failed gate: ${valid.join("; ")}`);
  const rejects: string[] = [
    "",
    "   ",
    "two\nlines here.",
    "no terminal punctuation",
    "double  space here.",
    "x".repeat(MAX_CHARS + 1),
  ];
  for (const bad of rejects) {
    if (validate(bad).length === 0) {
      throw new Error(`selfTest: should reject ${JSON.stringify(bad.slice(0, 40))}`);
    }
  }
  const sample = "My thumb slipped on a wet screen; the rest of the sentence stayed in my pocket.";
  if (validate(sample).length > 0) {
    throw new Error("selfTest: valid sample was rejected");
  }
  // Subject guard (revision after first local test): the brief's first
  // criterion is an excuse for replying "k" to a three-paragraph
  // message, so the entry must name the three paragraphs and explain
  // the single letter with a concrete scene, not generic busyness.
  if (!/three paragraphs/i.test(ENTRY)) {
    throw new Error("selfTest: entry must name the three-paragraph message");
  }
  if (!/letter/i.test(ENTRY)) throw new Error("selfTest: entry must explain the single letter");
  if (!/(red light|green|panicked)/i.test(ENTRY)) {
    throw new Error("selfTest: entry needs its concrete scene detail");
  }
  if (validate("tab\tseparated words here.").length === 0) {
    throw new Error("selfTest: should reject tab-separated text");
  }
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const readBack = readFileSync(outPath);
if (!readBack.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back verification failed: bytes differ");
}

console.log(ENTRY);
console.log(
  `chars=${graphemeCount(ENTRY)} words=${wordCount(ENTRY)} bytes=${readBack.length} gate=ok`,
);
