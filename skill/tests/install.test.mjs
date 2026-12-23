import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { detectAgentSkillDirs, installSkill } from "../scripts/install.mjs";

test("installSkill copies, replaces legacy namewreckr, links, and uninstalls cleanly", () => {
  const tmpHome = mkdtempSync(path.join(os.tmpdir(), "nw-install-test-"));
  try {
    mkdirSync(path.join(tmpHome, ".claude", "skills", "namewreckr"), { recursive: true });
    writeFileSync(path.join(tmpHome, ".claude", "skills", "namewreckr", "SKILL.md"), "old");
    mkdirSync(path.join(tmpHome, ".cursor"), { recursive: true });

    const detected = detectAgentSkillDirs(tmpHome).map((d) => d.id);
    assert.deepEqual(detected, ["claude", "cursor"]);

    const dry = installSkill({ homeDir: tmpHome, dryRun: true });
    assert.equal(dry.length, 2);
    assert.equal(existsSync(path.join(tmpHome, ".claude", "skills", "namewrecker", "SKILL.md")), false);

    const copied = installSkill({ homeDir: tmpHome, mode: "copy" });
    assert.equal(copied.length, 2);
    assert.equal(existsSync(path.join(tmpHome, ".claude", "skills", "namewreckr")), false, "legacy namewreckr removed");
    assert.equal(existsSync(path.join(tmpHome, ".claude", "skills", "namewrecker", "SKILL.md")), true);
    assert.equal(existsSync(path.join(tmpHome, ".claude", "skills", "namewrecker", "tests")), false, "tests excluded from copy");

    const linked = installSkill({ homeDir: tmpHome, mode: "symlink" });
    assert.equal(linked[0].action, "linked");
    assert.equal(lstatSync(path.join(tmpHome, ".cursor", "skills", "namewrecker")).isSymbolicLink(), true);

    const removed = installSkill({ homeDir: tmpHome, uninstall: true });
    assert.ok(removed.every((r) => r.action === "removed"));
    assert.equal(existsSync(path.join(tmpHome, ".claude", "skills", "namewrecker")), false);
  } finally {
    rmSync(tmpHome, { recursive: true, force: true });
  }
});

test("running from a copied installation preserves its source and local edits", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "nw copied skill "));
  try {
    const source = path.join(dir, "namewrecker");
    mkdirSync(source);
    writeFileSync(path.join(source, "SKILL.md"), "edited");
    const [action] = installSkill({ skillRoot: source, targetDir: dir });
    assert.equal(action.action, "skipped-source");
    assert.ok(existsSync(path.join(source, "SKILL.md")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
