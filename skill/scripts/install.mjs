#!/usr/bin/env node

/**
 * Namewrecker cross-agent local installer (zero dependencies, zero network calls).
 *
 * Installs or symlinks the `namewrecker` skill into detected coding agents
 * (Claude Code, Codex, Agents, Cursor, Gemini/Antigravity, OpenClaw, Hermes)
 * or into a project workspace (--project) or explicit --target=<dir>.
 *
 * Usage:
 *   node scripts/install.mjs                  # copy into detected agent skill dirs
 *   node scripts/install.mjs --symlink        # symlink instead of copy
 *   node scripts/install.mjs --project        # install into ./.claude/skills, ./.agents/skills, ./.cursor/skills
 *   node scripts/install.mjs --target=/path   # install into /path/namewrecker
 *   node scripts/install.mjs --dry-run        # preview targets without writing
 *   node scripts/install.mjs --uninstall      # remove installed namewrecker skill
 */

import { realpathSync, cpSync, existsSync, lstatSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_SLUG = "namewrecker";
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const SKILL_ROOT = path.resolve(SCRIPT_DIR, "..");

export function detectAgentSkillDirs(homeDir = os.homedir()) {
  const candidates = [
    { id: "claude", label: "Claude Code", root: path.join(homeDir, ".claude"), skillsDir: path.join(homeDir, ".claude", "skills"), alwaysDefault: true },
    { id: "agents", label: "Agents (Codex / Universal)", root: path.join(homeDir, ".agents"), skillsDir: path.join(homeDir, ".agents", "skills"), alwaysDefault: true },
    { id: "codex", label: "OpenAI Codex", root: path.join(homeDir, ".codex"), skillsDir: path.join(homeDir, ".codex", "skills"), alwaysDefault: false },
    { id: "cursor", label: "Cursor", root: path.join(homeDir, ".cursor"), skillsDir: path.join(homeDir, ".cursor", "skills"), alwaysDefault: false },
    { id: "gemini", label: "Gemini / Antigravity", root: path.join(homeDir, ".gemini"), skillsDir: path.join(homeDir, ".gemini", "skills"), alwaysDefault: false },
    { id: "openclaw", label: "OpenClaw", root: path.join(homeDir, ".openclaw"), skillsDir: path.join(homeDir, ".openclaw", "skills"), alwaysDefault: false },
    { id: "hermes", label: "Hermes", root: path.join(homeDir, ".hermes"), skillsDir: path.join(homeDir, ".hermes", "skills"), alwaysDefault: false },
  ];

  const existing = candidates.filter((c) => existsSync(c.root));
  if (existing.length > 0) return existing;
  return candidates.filter((c) => c.alwaysDefault);
}

export function installSkill({
  skillRoot = SKILL_ROOT,
  homeDir = os.homedir(),
  cwd = process.cwd(),
  mode = "copy",
  project = false,
  targetDir = null,
  agents = null,
  dryRun = false,
  uninstall = false,
} = {}) {
  let targets = [];

  if (targetDir) {
    targets = [{ id: "custom", label: "Custom target", skillsDir: path.resolve(cwd, targetDir) }];
  } else if (project) {
    targets = [
      { id: "project-claude", label: "Project (.claude/skills)", skillsDir: path.join(cwd, ".claude", "skills") },
      { id: "project-agents", label: "Project (.agents/skills)", skillsDir: path.join(cwd, ".agents", "skills") },
      { id: "project-cursor", label: "Project (.cursor/skills)", skillsDir: path.join(cwd, ".cursor", "skills") },
    ];
  } else {
    const detected = detectAgentSkillDirs(homeDir);
    targets = agents?.length
      ? detected.filter((d) => agents.includes(d.id))
      : detected;
  }

  const actions = [];

  for (const t of targets) {
    const dest = path.join(t.skillsDir, SKILL_SLUG);
    const legacyDest = path.join(t.skillsDir, "namewreckr");

    // A copied installer can be run from inside the very directory it targets.
    // Resolve the parent, but never follow the destination symlink when removing it.
    const source = realpathSync(skillRoot);
    const directory = existsSync(t.skillsDir) ? realpathSync(t.skillsDir) : path.resolve(t.skillsDir);
    const overlaps = candidate => source === candidate ||
      source.startsWith(candidate + path.sep) || candidate.startsWith(source + path.sep);
    if (overlaps(path.join(directory, SKILL_SLUG)) || overlaps(path.join(directory, "namewreckr"))) {
      actions.push({ agent: t.id, label: t.label, dest, action: "skipped-source" });
      continue;
    }

    if (uninstall) {
      const existed = existsSync(dest) || lstatSafe(dest);
      if (!dryRun && existed) {
        rmSync(dest, { recursive: true, force: true });
      }
      actions.push({ agent: t.id, label: t.label, dest, action: existed ? "removed" : "absent" });
      continue;
    }

    if (!dryRun) {
      mkdirSync(t.skillsDir, { recursive: true });
      if (lstatSafe(legacyDest)) {
        rmSync(legacyDest, { recursive: true, force: true });
      }
      if (lstatSafe(dest)) {
        rmSync(dest, { recursive: true, force: true });
      }
      if (mode === "symlink") {
        symlinkSync(skillRoot, dest, "dir");
      } else {
        cpSync(skillRoot, dest, {
          recursive: true,
          filter: (src) => {
            const rel = path.relative(skillRoot, src);
            if (!rel) return true;
            const top = rel.split(path.sep)[0];
            return top !== "tests" && top !== ".git" && top !== "node_modules" && !rel.endsWith(".DS_Store");
          },
        });
      }
    }

    actions.push({
      agent: t.id,
      label: t.label,
      dest,
      action: mode === "symlink" ? "linked" : "copied",
    });
  }

  return actions;
}

function lstatSafe(p) {
  try {
    return lstatSync(p);
  } catch {
    return null;
  }
}

function printHelp() {
  console.log(`Namewrecker Skill Installer (zero network calls)

Usage:
  node scripts/install.mjs [install] [options]

Options:
  --symlink            Symlink skill directory instead of copying files
  --project            Install into current repo (.claude/skills, .agents/skills, .cursor/skills)
  --target=<dir>       Install into <dir>/namewrecker
  --agent=<ids>        Comma-separated filter: claude,agents,codex,cursor,gemini,openclaw,hermes
  --dry-run            Show planned paths without modifying disk
  --uninstall          Remove installed namewrecker skill from target(s)
  -h, --help           Show this help
`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const args = process.argv.slice(2).filter((a) => a !== "install");
  if (args.includes("-h") || args.includes("--help")) {
    printHelp();
    process.exit(0);
  }

  const mode = args.includes("--symlink") ? "symlink" : "copy";
  const project = args.includes("--project");
  const dryRun = args.includes("--dry-run");
  const uninstall = args.includes("--uninstall");
  const targetArg = args.find((a) => a.startsWith("--target="));
  const agentArg = args.find((a) => a.startsWith("--agent="));

  const actions = installSkill({
    mode,
    project,
    dryRun,
    uninstall,
    targetDir: targetArg ? targetArg.slice("--target=".length) : null,
    agents: agentArg ? agentArg.slice("--agent=".length).split(",").map((s) => s.trim()).filter(Boolean) : null,
  });

  const prefix = dryRun ? "[dry-run] " : "";
  for (const a of actions) {
    console.log(`${prefix}${a.action.padEnd(8)} ${a.label.padEnd(28)} -> ${a.dest}`);
  }
  if (!uninstall) {
    console.log(`\nReady. Invoke /namewrecker (Claude Code / Cursor / Gemini) or $namewrecker (Codex).`);
  }
}
