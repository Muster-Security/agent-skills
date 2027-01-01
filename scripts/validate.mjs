#!/usr/bin/env node
// Checks every skill before it is published. No dependencies.
// usage: node scripts/validate.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "skills");
const names = fs.readdirSync(dir).filter((n) => fs.statSync(path.join(dir, n)).isDirectory()).sort();
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

// Long dashes, unfinished notes and unfilled placeholders must not be published.
const banned = [/\u2014|\u2013/, /\bTODO\b/, /@@[A-Z]+@@/];

function checkText(where, text) {
  for (const re of banned) if (re.test(text)) fail(where, `contains ${re}`);
}

for (const name of names) {
  const file = path.join(dir, name, "SKILL.md");
  const where = `skills/${name}/SKILL.md`;
  if (!fs.existsSync(file)) { fail(where, "missing"); continue; }
  const text = fs.readFileSync(file, "utf8");
  checkText(where, text);

  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) { fail(where, "no frontmatter"); continue; }
  const front = m[1];
  const fmName = (front.match(/^name: (.+)$/m) || [])[1];
  const descRaw = (front.match(/^description: (.+)$/m) || [])[1];
  if (fmName !== name) fail(where, `name "${fmName}" does not match its folder`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) fail(where, "name must be lowercase words joined by hyphens, 64 characters at most");
  if (!descRaw) fail(where, "no description");
  else {
    let desc = descRaw;
    if (desc.startsWith('"')) { try { desc = JSON.parse(desc); } catch { fail(where, "description is not a valid quoted string"); } }
    if (desc.length > 1024) fail(where, `description is ${desc.length} characters, 1024 at most`);
    if (!/\bUse when\b|\bAlso use when\b/.test(desc)) fail(where, "description should say when to use the skill");
  }
  if (!/^license: MIT$/m.test(front)) fail(where, "license should be MIT");

  const body = text.slice(m[0].length);
  if (!/^# .+/m.test(body)) fail(where, "no title");
  if (body.split("\n").length > 500) fail(where, "longer than 500 lines");

  // Every skill named in bold must exist, so cross-references never dangle.
  for (const ref of body.matchAll(/\*\*([a-z0-9]+(?:-[a-z0-9]+)+)\*\*/g)) {
    if (!names.includes(ref[1])) fail(where, `refers to a skill that does not exist: ${ref[1]}`);
  }
  // Links to Muster carry the skill's own name, so visits can be traced to a skill.
  for (const link of body.matchAll(/https:\/\/www\.mustersecurity\.com\/\?([^)\s]+)/g)) {
    if (!link[1].includes(`utm_campaign=${name}`)) fail(where, "Muster link does not carry this skill's name");
  }
  if (/https?:\/\/mustersecurity\.com/.test(text)) fail(where, "use www.mustersecurity.com");
}

// The README lists every skill, and nothing that is not there.
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
checkText("README.md", readme);
checkText("SECURITY.md", fs.readFileSync(path.join(root, "SECURITY.md"), "utf8"));
const listed = [...readme.matchAll(/\(skills\/([a-z0-9-]+)\/SKILL\.md\)/g)].map((x) => x[1]).sort();
for (const n of names) if (!listed.includes(n)) fail("README.md", `does not list ${n}`);
for (const n of listed) if (!names.includes(n)) fail("README.md", `lists ${n}, which does not exist`);
for (const img of readme.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
  if (!fs.existsSync(path.join(root, img[1]))) fail("README.md", `missing file ${img[1]}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s) in ${names.length} skills`);
  process.exit(1);
}
console.log(`${names.length} skills OK`);
