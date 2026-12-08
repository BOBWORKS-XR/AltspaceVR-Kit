import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Runs the tests under Node's coverage and prints line coverage summed per top-level folder of src/; it reports, never fails.
const root = process.cwd();
const sourceRoot = path.join(root, "src");
const lcovPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "coverage-by-area-")), "lcov.info");

// the include is joined, as a slash and two stars written out read as a JSDoc opener to the style rules
const run = spawnSync(
  process.execPath,
  [
    "--test",
    "--experimental-test-coverage",
    `--test-coverage-include=${["src", "**"].join("/")}`,
    "--test-reporter=spec",
    "--test-reporter-destination=stderr",
    "--test-reporter=lcov",
    `--test-reporter-destination=${lcovPath}`,
    "test/*.test.ts",
  ],
  { cwd: root, stdio: ["ignore", "inherit", "inherit"] },
);

if (!fs.existsSync(lcovPath)) {
  console.error(`The test run produced no coverage report (exit ${run.status}). Run \`npm test\` to see why.`);
  process.exit(0);
}

// lcov names each source file, then its lines found and hit
function linesByArea(lcov) {
  const areas = new Map();
  let area = null;
  for (const line of lcov.split(/\r?\n/)) {
    if (line.startsWith("SF:")) {
      const relative = path.relative(sourceRoot, line.slice(3)).split(path.sep);
      area = relative.length > 1 ? relative[0] : "(root)";
      if (!areas.has(area)) areas.set(area, { found: 0, hit: 0 });
    } else if (line.startsWith("LF:") && area) areas.get(area).found += Number(line.slice(3));
    else if (line.startsWith("LH:") && area) areas.get(area).hit += Number(line.slice(3));
  }
  return areas;
}

const widen = (text, width, before = false) => {
  const room = " ".repeat(Math.max(0, width - text.length));
  return before ? room + text : text + room;
};

const areas = linesByArea(fs.readFileSync(lcovPath, "utf8"));
console.log("\nLine coverage by area of src/ (a report, which never fails the run)");
for (const [area, { found, hit }] of [...areas].sort(([first], [second]) => first.localeCompare(second))) {
  const percent = found === 0 ? 0 : (100 * hit) / found;
  console.log(
    `${widen(area, 16)} ${widen(String(hit), 6, true)} / ${widen(String(found), 6)} ${widen(percent.toFixed(1), 6, true)}%`,
  );
}
if (areas.size === 0) console.log("(no source file was loaded by a test)");
