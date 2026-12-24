import { existsSync, readFileSync, readdirSync } from "node:fs";

const folderOfTheTests = "test";
const readByEachSlice = ["package.json", "scripts/slow.ts"];
const importOfThePackage = /(?:from|import) "semver(?:\/([^"]+))?"/g;

const fileOf = (path: string | undefined) => {
  if (path === undefined) {
    return "src/index.ts";
  }
  const file = `src/${path}.ts`;
  if (existsSync(file)) {
    return file;
  }
  return `src/${path}/index.ts`;
};

const importedBy = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(importOfThePackage)].map((match) => fileOf(match[1]));

const reachedFrom = (file: string, reached: Set<string>) => {
  if (reached.has(file)) {
    return reached;
  }
  reached.add(file);
  for (const imported of importedBy(file)) {
    reachedFrom(imported, reached);
  }
  return reached;
};

const tests = readdirSync(folderOfTheTests)
  .filter((file) => file.endsWith(".test.ts"))
  .map((file) => `${folderOfTheTests}/${file}`)
  .toSorted();

for (const test of tests) {
  const reads = [...readByEachSlice, ...reachedFrom(test, new Set<string>())].toSorted();
  console.log(JSON.stringify({ slice: test, reads }));
}
console.log(`${tests.length} slices`);
