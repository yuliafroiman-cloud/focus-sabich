// Blocks every tool from reading, searching, editing or showing .env.local.
// Reads the tool call from stdin. Exit 2 = block, with the reason on stderr.
let input = "";
for await (const chunk of process.stdin) input += chunk;

const tool = JSON.parse(input || "{}").tool_input ?? {};
const fields = ["file_path", "path", "notebook_path", "pattern", "glob", "command"];
const text = fields.map((f) => tool[f] ?? "").join("\n");

// .env.local itself, or a wildcard such as .env* that would include it
const touchesSecret = /\.env(\.local|\*|\?|\[)/i.test(text);

// Allowed: git commands that only check the file is ignored
const safeGit = /^\s*git\s+(check-ignore|status)\b[^;&|<>`$()]*$/i.test(tool.command ?? "");

if (touchesSecret && !safeGit) {
  console.error("Blocked: .env.local holds your secrets. Claude may not read, search, edit or show it.");
  process.exit(2);
}
process.exit(0);
