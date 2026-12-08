#!/usr/bin/env node
// Copies the installed kit's skills into a world, where agents look for them; the world's own skills stay untouched.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kitRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const kitSkills = path.join(kitRoot, "skills");
// .agents/skills serves Codex, Gemini CLI, Copilot and Cursor; .claude/skills serves Claude Code.
const SKILL_HOMES = [".agents/skills", ".claude/skills"];
const MANIFEST = ".altspacevr-kit-skills.json";

function worldRoot() {
  const flag = process.argv.indexOf("--to");
  if (flag !== -1) return path.resolve(process.argv[flag + 1] ?? ".");
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  } catch {
    console.error("No world to sync into: run this inside the world's git checkout, or pass --to <world folder>.");
    process.exit(1);
  }
}

function previouslySynced(home) {
  const file = path.join(home, MANIFEST);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).skills : [];
}

function syncInto(home, names, version) {
  mkdirSync(home, { recursive: true });
  const own = readdirSync(home).filter((entry) => !previouslySynced(home).includes(entry));
  const clash = names.filter((name) => own.includes(name));
  if (clash.length > 0) {
    console.error(`${home} already has its own ${clash.join(", ")}; rename the world's copy, then sync again.`);
    process.exit(1);
  }
  for (const name of previouslySynced(home)) rmSync(path.join(home, name), { recursive: true, force: true });
  for (const name of names) cpSync(path.join(kitSkills, name), path.join(home, name), { recursive: true });
  writeFileSync(path.join(home, MANIFEST), `${JSON.stringify({ kit: version, skills: names }, null, 2)}\n`);
  // The copies come from the pinned kit, so git ignores them and every checkout syncs its own.
  writeFileSync(path.join(home, ".gitignore"), [".gitignore", MANIFEST, ...names.map((name) => `${name}/`)].join("\n") + "\n");
}

const names = readdirSync(kitSkills, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const { version } = JSON.parse(readFileSync(path.join(kitRoot, "package.json"), "utf8"));
const root = worldRoot();
for (const home of SKILL_HOMES) syncInto(path.join(root, home), names, version);
console.log(`Synced ${names.length} skills from AltspaceVR-Kit ${version} into ${SKILL_HOMES.join(" and ")}.`);
