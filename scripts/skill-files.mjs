// Reads every skill's SKILL.md and its frontmatter, for the scripts that index and review the skills.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

export const kitRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_DIR = "skills";
export const SDK_DOCS_BASE = "https://github.com/SideQuestVR/BanterSDK/blob/main/Docs/";
// the Agent Skills format's limits on the two fields every agent reads
const NAME_LIMIT = 64;
const DESCRIPTION_LIMIT = 1024;

function frontmatter(file, text) {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!block) throw new Error(`${file} has no frontmatter: start it with ---, name: and description:, then ---.`);
  let fields;
  try {
    fields = parse(block[1]);
  } catch (error) {
    throw new Error(
      `${file} has frontmatter that isn't valid YAML (${error.message}); GitHub and agents can't read it. ` +
        `Quote a value that holds a colon: description: "Use when ...: ...".`,
    );
  }
  if (typeof fields?.name !== "string" || typeof fields?.description !== "string") {
    throw new Error(`${file} needs both name: and description: as text in its frontmatter.`);
  }
  if (fields.name.length > NAME_LIMIT || fields.description.length > DESCRIPTION_LIMIT) {
    throw new Error(
      `${file} needs a name of at most ${NAME_LIMIT} and a description of at most ${DESCRIPTION_LIMIT} characters.`,
    );
  }
  return fields;
}

function citedSdkPages(text) {
  const escaped = SDK_DOCS_BASE.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  return [...text.matchAll(new RegExp(`${escaped}([\\w./-]+\\.md)`, "g"))].map((match) => match[1]);
}

export function readSkills() {
  return readdirSync(path.join(kitRoot, SKILLS_DIR), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(kitRoot, SKILLS_DIR, entry.name, "SKILL.md")))
    .map((entry) => {
      const relative = `${SKILLS_DIR}/${entry.name}/SKILL.md`;
      const text = readFileSync(path.join(kitRoot, relative), "utf8").replace(/\r\n/g, "\n");
      const fields = frontmatter(relative, text);
      if (fields.name !== entry.name)
        throw new Error(`${relative} is named "${fields.name}"; a skill's name matches its folder.`);
      return {
        name: fields.name,
        description: fields.description,
        relative,
        sdkChecked: fields.metadata?.["sdk-checked"],
        sdkCheckedOn: fields.metadata?.["sdk-checked-on"],
        sdkPages: citedSdkPages(text),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));
}
