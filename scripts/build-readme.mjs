#!/usr/bin/env node
/**
 * 从 data/skills.json 生成 README 的统计块和表格块。
 *
 *   node scripts/build-readme.mjs          # 写入 README.md
 *   node scripts/build-readme.mjs --check  # 只检查是否已同步（CI 用，未同步则 exit 1）
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "data/skills.json");
const README = path.join(ROOT, "README.md");
const CHECK = process.argv.includes("--check");

const CATEGORY_LABEL = {
  engineering: "Engineering",
  web: "Web & HTML",
  image: "Image",
  video: "Video",
  slides: "Slides & Docs",
  marketing: "Marketing",
  research: "Research",
  productivity: "Productivity",
  other: "Other",
};

const AGENT_LABEL = {
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  copilot: "Copilot",
  antigravity: "Antigravity",
  opencode: "OpenCode",
  "qwen-code": "Qwen Code",
  trae: "Trae",
};

const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
const skills = [...data.skills].sort((a, b) =>
  a.category === b.category ? a.title.localeCompare(b.title) : a.category.localeCompare(b.category),
);

function badge(n, label) {
  const color = n > 0 ? "2ea44f" : "lightgrey";
  return `![${label}](https://img.shields.io/badge/${encodeURIComponent(label)}-${n}-${color})`;
}

// ── 统计块 ────────────────────────────────────────────────
const byCategory = new Map();
for (const s of skills) byCategory.set(s.category, (byCategory.get(s.category) || 0) + 1);
const byAgent = new Map();
for (const s of skills) for (const a of s.agents || []) byAgent.set(a, (byAgent.get(a) || 0) + 1);

const stats = [
  `**${skills.length}** skills`,
  `**${byCategory.size}** categories`,
  `**${byAgent.size}** agents covered`,
  `last updated ${data.updated}`,
].join(" · ");

// ── 分类表 ────────────────────────────────────────────────
const categoryRows = [...byCategory.entries()]
  .sort((a, b) => b[1] - a[1])
  .map(([cat, n]) => `| ${CATEGORY_LABEL[cat] || cat} | ${n} | [browse](#${(CATEGORY_LABEL[cat] || cat).toLowerCase().replace(/[^a-z]+/g, "-")}) |`)
  .join("\n");

// ── 全量表格（按分类分组）─────────────────────────────────
const sections = [];
for (const [cat] of [...byCategory.entries()].sort((a, b) => b[1] - a[1])) {
  const rows = skills
    .filter((s) => s.category === cat)
    .map((s) => {
      const agents = (s.agents || []).map((a) => AGENT_LABEL[a] || a).join(", ");
      return `| [${s.title}](${s.source}) | ${agents} | ${s.output} | ${s.license} |`;
    })
    .join("\n");
  sections.push(
    `### ${CATEGORY_LABEL[cat] || cat} (${byCategory.get(cat)})\n\n| Skill | Works with | Output | License |\n|---|---|---|---|\n${rows}`,
  );
}

// ── 写入 ──────────────────────────────────────────────────
let readme = fs.readFileSync(README, "utf8");

function replaceBlock(src, name, content) {
  const re = new RegExp(`(<!-- BEGIN:${name} -->)[\\s\\S]*?(<!-- END:${name} -->)`);
  if (!re.test(src)) throw new Error(`README 里找不到 ${name} 标记块`);
  return src.replace(re, `$1\n${content}\n$2`);
}

const next = replaceBlock(
  replaceBlock(replaceBlock(readme, "STATS", stats), "CATEGORIES", `| Category | Skills | Jump |\n|---|---:|---|\n${categoryRows}`),
  "SKILLS",
  sections.join("\n\n"),
);

if (CHECK) {
  if (next !== readme) {
    console.error("✗ README 与 data/skills.json 不同步。运行 node scripts/build-readme.mjs 后提交。");
    process.exit(1);
  }
  console.log(`✓ README 已同步（${skills.length} skills）`);
  process.exit(0);
}

fs.writeFileSync(README, next);
console.log(`✓ README 已更新：${skills.length} skills / ${byCategory.size} categories`);
