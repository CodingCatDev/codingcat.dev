#!/usr/bin/env bash
set -euo pipefail

# CodingCat.dev Agent Toolkit & Design System Local Sync Script
# Syncs active skills, tokens, assets, and MCP server across:
#   1. ~/.gemini/skills/
#   2. ~/.gemini/config/skills/
#   3. ~/code/codingcatdev-agent-toolkit/
# Note: Does NOT recreate .agent/skills inside codingcat.dev (workspace skills are scoped via .agents/skills.json).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
GLOBAL_GEMINI_SKILLS="${HOME}/.gemini/skills"
GLOBAL_CONFIG_SKILLS="${HOME}/.gemini/config/skills"
STANDALONE_TOOLKIT="${HOME}/code/codingcatdev-agent-toolkit"

mkdir -p "${GLOBAL_GEMINI_SKILLS}"
mkdir -p "${GLOBAL_CONFIG_SKILLS}"

prune_stale_repo_links() {
  local target_dir="$1"
  for entry in "${target_dir}"/*; do
    if [ -L "${entry}" ]; then
      local dest
      dest="$(readlink "${entry}" || true)"
      if [[ "${dest}" == "${REPO_ROOT}/skills/"* ]] && [ ! -f "${dest}/SKILL.md" ]; then
        rm -f "${entry}"
        echo "  -> Pruned stale skill symlink: ${entry} (pointed to ${dest})"
      fi
    fi
  done
}

echo "[codingcat-toolkit] Pruning stale symlinks pointing into ${REPO_ROOT}/skills/ ..."
prune_stale_repo_links "${GLOBAL_GEMINI_SKILLS}"
prune_stale_repo_links "${GLOBAL_CONFIG_SKILLS}"

echo "[codingcat-toolkit] Linking skills from ${REPO_ROOT}/skills ..."
for skill_dir in "${REPO_ROOT}/skills"/*; do
  if [ -d "${skill_dir}" ] && [ -f "${skill_dir}/SKILL.md" ]; then
    skill_name="$(basename "${skill_dir}")"
    ln -sfn "${skill_dir}" "${GLOBAL_GEMINI_SKILLS}/${skill_name}"
    ln -sfn "${skill_dir}" "${GLOBAL_CONFIG_SKILLS}/${skill_name}"
    echo "  -> Linked skill: ${skill_name}"
  fi
done

echo "[codingcat-toolkit] Syncing standalone toolkit to ${STANDALONE_TOOLKIT} ..."
rm -rf "${STANDALONE_TOOLKIT}/skills" "${STANDALONE_TOOLKIT}/assets"
mkdir -p "${STANDALONE_TOOLKIT}/tokens" \
         "${STANDALONE_TOOLKIT}/assets" \
         "${STANDALONE_TOOLKIT}/skills" \
         "${STANDALONE_TOOLKIT}/scripts" \
         "${STANDALONE_TOOLKIT}/mcp-server" \
         "${STANDALONE_TOOLKIT}/.agents"

if [ ! -d "${STANDALONE_TOOLKIT}/.git" ]; then
  git -C "${STANDALONE_TOOLKIT}" init -q
fi

for root_file in AGENTS.md GEMINI.md DESIGN.md .cursorrules plugin.json mcp.json; do
  if [ -f "${REPO_ROOT}/${root_file}" ]; then
    cp -f "${REPO_ROOT}/${root_file}" "${STANDALONE_TOOLKIT}/${root_file}"
  fi
done

if [ -f "${REPO_ROOT}/.agents/skills.json" ]; then
  cp -f "${REPO_ROOT}/.agents/skills.json" "${STANDALONE_TOOLKIT}/.agents/skills.json"
fi

cp -rf "${REPO_ROOT}/tokens/." "${STANDALONE_TOOLKIT}/tokens/"
cp -rf "${REPO_ROOT}/assets/." "${STANDALONE_TOOLKIT}/assets/"
cp -rf "${REPO_ROOT}/skills/." "${STANDALONE_TOOLKIT}/skills/"
cp -f "${REPO_ROOT}/scripts/sync-local-antigravity.sh" "${STANDALONE_TOOLKIT}/scripts/sync-local-antigravity.sh"
cp -f "${REPO_ROOT}/scripts/bundle-gemini-skills.ts" "${STANDALONE_TOOLKIT}/scripts/bundle-gemini-skills.ts"
chmod +x "${STANDALONE_TOOLKIT}/scripts/sync-local-antigravity.sh"

if [ -d "${REPO_ROOT}/apps/mcp-server" ]; then
  cp -rf "${REPO_ROOT}/apps/mcp-server/." "${STANDALONE_TOOLKIT}/mcp-server/"
fi

cat > "${STANDALONE_TOOLKIT}/package.json" << 'EOF'
{
  "name": "@codingcatdev/agent-toolkit",
  "version": "2.0.0",
  "private": true,
  "type": "module",
  "description": "CodingCat.dev 2027 Design System, Brand Studio (-40 lbs likeness + Torn-Paper crisp foam), Google/Cloudflare Growth Marketing, Podcast Story Editor, and @alex.patterson Voice Toolkit.",
  "scripts": {
    "sync": "./scripts/sync-local-antigravity.sh",
    "bundle": "node --experimental-strip-types ./scripts/bundle-gemini-skills.ts",
    "dev:mcp": "pnpm --dir mcp-server dev",
    "deploy:mcp": "pnpm --dir mcp-server deploy",
    "typecheck:mcp": "pnpm --dir mcp-server typecheck"
  }
}
EOF

cat > "${STANDALONE_TOOLKIT}/README.md" << 'EOF'
# CodingCat.dev Agent Toolkit & 2027 Crew System (6 Canonical Skills)

Unified Dual-Theme Design System, Brand Studio (Torn-Paper Option A2 + crisp generated acoustic foam + -40 lbs 16-Pose Likeness Pack + Figma MCP + Stitch + Diagrams), Google & Cloudflare Growth Marketing, Podcast Story Editor, and **Alex Patterson (`@alex.patterson`)** Voice Toolkit across **Google Antigravity (`agy`)**, **Gemini App**, **Claude Code**, and **Cursor**.

## Quick Commands

- Sync skills to `~/.gemini/skills/` and `~/.gemini/config/skills/`:
  ```bash
  ./scripts/sync-local-antigravity.sh
  ```
- Bundle skills into single-file Markdown and ZIP exports for Gemini App Saved Skills:
  ```bash
  node --experimental-strip-types ./scripts/bundle-gemini-skills.ts
  ```
- Run the Cloudflare Worker MCP Server (`list_codingcat_rules`, `get_codingcat_rules`, `get_codingcat_tokens`):
  ```bash
  cd mcp-server && pnpm dev
  ```
EOF

echo "[codingcat-toolkit] Sync complete!"
