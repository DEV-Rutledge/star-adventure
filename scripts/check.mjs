// Checks that must pass before a release. No packages needed: node scripts/check.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";

const root = "public", problems = [];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(root).map((f) => relative(root, f).replaceAll("\\", "/"));
const read = (f) => readFileSync(join(root, f), "utf8");

// 1. Every script parses.
for (const f of files.filter((f) => f.endsWith(".js"))) try { execFileSync("node", ["--check", join(root, f)], { stdio: "pipe" }); } catch { problems.push(`${f} has a syntax error`); }

// 2. The game never talks to another website, and has no tracking or sending code.
for (const f of files.filter((f) => /\.(js|html|css|webmanifest)$/.test(f))) {
  const t = read(f);
  if (/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}/i.test(t.replaceAll("http://www.w3.org", ""))) problems.push(`${f} mentions an outside address`);
  if (f !== "sw.js" && /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|document\.cookie/.test(t)) problems.push(`${f} has code that could send data`);
}

// 3. The offline copy lists every file, and the version numbers match.
const sw = read("sw.js"), list = [...sw.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
for (const f of files) if (!list.includes(f) && !["sw.js", "fonts/OFL.txt"].includes(f)) problems.push(`sw.js is missing ${f}`);
for (const f of list) if (f !== "./" && !files.includes(f)) problems.push(`sw.js lists ${f}, which does not exist`);
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
if (!sw.includes(`VERSION = '${version}'`)) problems.push(`sw.js VERSION is not ${version}`);

// 4. The labs listing is within its limits.
const m = JSON.parse(readFileSync("rutledge.json", "utf8"));
if (m.pitch.length > 160 || m.name.length > 60 || m.tags.length > 5) problems.push("rutledge.json is over a limit");

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`OK: ${files.length} files, version ${version}, no outside addresses`);
