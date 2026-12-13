#!/usr/bin/env node
/**
 * 校验 data/skills.json：必填字段、slug 唯一、license 明确、URL 合法。
 * 退出码非 0 = CI 失败。
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/skills.json"), "utf8"));

const CATEGORIES = new Set([
  "engineering", "web", "image", "video", "slides", "marketing", "research", "productivity", "other",
]);
const AGENTS = new Set([
  "claude-code", "codex", "cursor", "copilot", "antigravity", "opencode", "qwen-code", "trae",
]);
const REQUIRED = ["slug", "title", "category", "agents", "output", "license", "author", "source", "added"];

const errors = [];
const seen = new Map();

const isUrl = (s) => /^https:\/\/\S+$/.test(s || "");
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s || "");

for (const [i, s] of data.skills.entries()) {
  const at = `skills[${i}]${s.slug ? ` (${s.slug})` : ""}`;

  for (const f of REQUIRED) if (s[f] === undefined || s[f] === "") errors.push(`${at}: 缺字段 ${f}`);

  if (s.slug && !slugOk(s.slug)) errors.push(`${at}: slug 只能是小写字母数字和连字符`);
  if (s.slug && seen.has(s.slug)) errors.push(`${at}: slug 重复（与 skills[${seen.get(s.slug)}] 相同）`);
  if (s.slug) seen.set(s.slug, i);

  if (s.category && !CATEGORIES.has(s.category)) errors.push(`${at}: 未知 category "${s.category}"`);
  if (Array.isArray(s.agents)) {
    if (!s.agents.length) errors.push(`${at}: agents 不能为空`);
    for (const a of s.agents) if (!AGENTS.has(a)) errors.push(`${at}: 未知 agent "${a}"`);
  } else if (s.agents !== undefined) {
    errors.push(`${at}: agents 必须是数组`);
  }

  if (s.source && !isUrl(s.source)) errors.push(`${at}: source 必须是 https URL`);
  if (s.added && !isDate(s.added)) errors.push(`${at}: added 必须是 YYYY-MM-DD`);

  const lic = (s.license || "").toLowerCase();
  if (lic && !["mit", "apache-2.0", "bsd-3-clause", "cc-by-4.0", "cc0-1.0", "unlicense", "proprietary"].includes(lic)) {
    errors.push(`${at}: license "${s.license}" 不在白名单（禁止不明确授权的内容）`);
  }
}

if (errors.length) {
  console.error(`✗ 校验失败 ${errors.length} 项：`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log(`✓ 校验通过：${data.skills.length} skills`);
