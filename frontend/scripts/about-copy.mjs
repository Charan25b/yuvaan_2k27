import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const target = new URL("lib/content/aboutCopy.ts", root);
const words = new Set(["tab", "title", "text", "note", "song", "name", "line", "words", "flag", "date", "place", "caption", "label", "readout", "action", "alt", "artists"]);

const worlds = Object.fromEntries([...readFileSync(new URL("app/about/Worlds.tsx", root), "utf8")
  .matchAll(/"?([\w-]+)"?:\(\)=>import\("\.\/worlds\/(\w+)"\)/g)].map(([, id, file]) => [id, file]));

function collect(file) {
  const source = ts.createSourceFile(file, readFileSync(new URL(`app/about/worlds/${file}.tsx`, root), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const add = (node) => { if (ts.isStringLiteral(node) && node.text.trim()) found.push(node.text); };
  const visitArray = (node) => {
    if (ts.isPropertyAssignment(node) && words.has(node.name.getText())) add(node.initializer);
    if (ts.isPropertyAssignment(node) && file === "Balloons" && node.name.getText() === "kind") add(node.initializer);
    ts.forEachChild(node, visitArray);
  };
  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === "say") add(node.arguments[0]);
    if (ts.isVariableDeclaration(node) && /Copy$/.test(node.name.getText()) && node.initializer) visitArray(node.initializer);
    if (ts.isVariableDeclaration(node) && ["names", "pages"].includes(node.name.getText()) && node.initializer && ts.isArrayLiteralExpression(node.initializer)) node.initializer.elements.forEach(add);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...new Set(found)];
}

const copy = { culture: collect("Notebook") };
for (const [id, file] of Object.entries(worlds)) {
  const strings = collect(file);
  if (strings.length) copy[id] = strings;
}
const output = `export const ABOUT_COPY: Record<string, string[]> = ${JSON.stringify(copy, null, 2)};\n`;

if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== output) {
    console.error("lib/content/aboutCopy.ts is out of date. Run: node scripts/about-copy.mjs");
    process.exit(1);
  }
} else {
  writeFileSync(target, output);
  console.log(fileURLToPath(target), Object.values(copy).flat().length, "strings");
}
