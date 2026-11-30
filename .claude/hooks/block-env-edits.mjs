import { readFileSync } from "node:fs";
import process from "node:process";

const DOT_ENV_TOKEN = /(?:^|[\s"'=/\\])\.env(?=$|[\s"';|&),])/;
const REDIRECT_TO_ENV = />{1,2}\s*["']?(?:[^\s"'`]*[/\\])?\.env(?=$|[\s"';|&)])/;
const MODIFY_COMMAND =
  /\b(?:tee|cp|mv|rm|touch|truncate|install|dd|ln)\b|\b(?:sed|perl)\b[^\n|;]*\s-[a-zA-Z]*i|writeFile|open\s*\(/;

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function isDotEnvPath(filePath) {
  if (typeof filePath !== "string" || !filePath) return false;
  return filePath.split(/[/\\]/).pop() === ".env";
}

function isEnvWriteCommand(command) {
  if (typeof command !== "string" || !DOT_ENV_TOKEN.test(command)) return false;
  return REDIRECT_TO_ENV.test(command) || MODIFY_COMMAND.test(command);
}

function isBlockedToolCall(input) {
  const toolName = input.tool_name;
  const toolInput = input.tool_input ?? {};

  if (toolName === "Edit" || toolName === "Write") {
    return isDotEnvPath(toolInput.file_path);
  }
  if (toolName === "Bash") {
    return isEnvWriteCommand(toolInput.command);
  }
  return false;
}

const input = readHookInput();

if (isBlockedToolCall(input)) {
  const payload = {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Editing .env is blocked by the project PreToolUse hook.",
    },
  };
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}
