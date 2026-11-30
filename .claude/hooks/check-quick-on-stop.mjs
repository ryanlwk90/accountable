import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

const MAX_OUTPUT_CHARS = 12000;

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function formatFailureReason(result) {
  const combined = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  if (!combined) {
    return `npm run check:quick failed with exit code ${result.status ?? 1}.`;
  }
  const trimmed =
    combined.length > MAX_OUTPUT_CHARS ? `...(truncated)\n${combined.slice(-MAX_OUTPUT_CHARS)}` : combined;
  return `npm run check:quick failed. Fix these issues before finishing:\n\n${trimmed}`;
}

const input = readHookInput();

// Block at most once per turn so a persistent failure cannot loop forever.
if (input.stop_hook_active) {
  process.exit(0);
}

const cwd = typeof input.cwd === "string" && input.cwd ? input.cwd : process.cwd();
const result = spawnSync("npm", ["run", "check:quick"], {
  cwd,
  encoding: "utf8",
  shell: process.platform === "win32",
});

if (result.status !== 0) {
  const payload = { decision: "block", reason: formatFailureReason(result) };
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}
