// Fails if the built package breaks the zero-runtime-styling promise.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const problems = [];
const css = readFileSync("dist/styles.css", "utf8");
if (css.includes("@import"))
  problems.push("dist/styles.css is not self-contained");
if (css.length === 0) problems.push("dist/styles.css is empty");

const banned = /@emotion|styled-components|goober|stitches|@base-ui/;
for (const file of walk("dist").filter((f) => f.endsWith(".mjs"))) {
  const text = readFileSync(file, "utf8");
  if (banned.test(text))
    problems.push(`${file} pulls a runtime styling or heavy UI dependency`);
}
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const deps = Object.keys(pkg.dependencies ?? {})
  .sort()
  .join(",");
if (deps !== "clsx,tailwind-merge")
  problems.push(`unexpected runtime dependencies: ${deps}`);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("package ok");
