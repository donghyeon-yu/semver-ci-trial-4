import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const folderOfTheOpenUnits = join("units", "open");
const folderOfTheTests = "test";
const spec = join("specs", "semver", "spec.md");
const quotes = ['"', "'", "`"];

const namesIn = (folder: string) => (existsSync(folder) ? readdirSync(folder) : []);

const scenarios = [...readFileSync(spec, "utf8").matchAll(/^#### Scenario: (.+)$/gm)].map((found) => (found[1] ?? "").trim());

const scenariosWithoutATest = () => {
  const tests = namesIn(folderOfTheTests)
    .filter((name) => name.endsWith(".test.ts"))
    .map((name) => readFileSync(join(folderOfTheTests, name), "utf8"))
    .join("\n")
    .replaceAll("\\", "");
  return scenarios.filter((name) => !quotes.some((quote) => tests.includes(`test(${quote}${name.replaceAll("\\", "")}${quote}`)));
};

const refusal = () => {
  const open = namesIn(folderOfTheOpenUnits);
  if (open.length > 0) {
    return `Refused: the branch leaves the unit ${open.join(", ")} open. Apply it with spec-units apply, commit and push.`;
  }
  const without = scenariosWithoutATest();
  if (without.length > 0) {
    return [
      `Refused: ${without.length} scenarios of the spec have no test that carries their name:`,
      ...without.map((name) => `  ${name}`),
    ].join("\n");
  }
  return undefined;
};

const refused = refusal();
console.log(refused ?? `Passed: no unit is open, and each of the ${scenarios.length} scenarios has a test that carries its name.`);
process.exitCode = refused === undefined ? 0 : 1;
