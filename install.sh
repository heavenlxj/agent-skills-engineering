#!/usr/bin/env bash
# 把 skills/ 下的技能安装到 agent 的 skills 目录
#   ./install.sh claude-code | codex | cursor | all
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-claude-code}"

install_to() {
  local dest="$1"
  mkdir -p "$dest"
  local n=0
  for dir in "$ROOT"/skills/*/; do
    [ -f "$dir/SKILL.md" ] || continue
    local name
    name="$(basename "$dir")"
    rm -rf "$dest/$name"
    cp -R "$dir" "$dest/$name"
    n=$((n + 1))
  done
  echo "✓ 已安装 $n 个技能 → $dest"
}

case "$TARGET" in
  claude-code) install_to "$HOME/.claude/skills" ;;
  codex)       install_to "$HOME/.codex/skills" ;;
  cursor)      install_to "$HOME/.cursor/skills" ;;
  all)
    install_to "$HOME/.claude/skills"
    install_to "$HOME/.codex/skills"
    ;;
  *)
    echo "用法: ./install.sh [claude-code|codex|cursor|all]" >&2
    exit 1
    ;;
esac

cat <<'EOF'

Try it: in your agent, say
  "use sql-migration-review to review migrations/0007_add_orders.sql"

Next:
  · Full index, 400+ skills, updated weekly
      https://github.com/heavenlxj/awesome-agent-skills
  · Marketplace with real previews and live demos
      https://skillora.studio?utm_source=github&utm_medium=install   (launching soon)
EOF
