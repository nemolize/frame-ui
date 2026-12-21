import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const problems = [];
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

const targets = [
  pkg.exports["."].types,
  pkg.exports["."].import,
  pkg.exports["./styles.css"],
];
for (const target of targets) {
  if (!existsSync(target)) problems.push(`exports target missing: ${target}`);
}

const css = readFileSync("dist/styles.css", "utf8");
if (css.includes("@import")) problems.push("styles.css is not self-contained");
const order = [
  css.indexOf("@layer theme{"),
  css.indexOf("@layer base,components;"),
  css.indexOf("@layer utilities{"),
];
if (order.includes(-1) || order[0] > order[1] || order[1] > order[2])
  problems.push(
    "styles.css does not declare the layers as theme, base, components, utilities",
  );
for (const rule of [
  ".flex{",
  ".accent-sky-400{",
  ".bg-sky-500{",
  "[hidden]{display:none!important}",
]) {
  if (!css.includes(rule)) problems.push(`styles.css lacks ${rule}`);
}
if (css.includes("README") || css.includes(".storybook"))
  problems.push("styles.css scanned more than the components");

const banned =
  /@emotion|styled-components|goober|stitches|@base-ui|tailwind-merge|clsx/;
for (const file of walk("dist").filter((f) => f.endsWith(".mjs"))) {
  if (banned.test(readFileSync(file, "utf8")))
    problems.push(`${file} pulls a runtime styling or heavy UI dependency`);
}
if (Object.keys(pkg.dependencies ?? {}).length > 0)
  problems.push("the package must have no runtime dependencies");

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("package ok");
