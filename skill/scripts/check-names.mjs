#!/usr/bin/env node

/**
 * Namewrecker deterministic checker CLI (no LLM, no API key).
 * Logic lives in namewrecker-check.mjs, shared with namewrecker.com.
 *
 * Usage:
 *   node scripts/check-names.mjs "DeadDrop" "NovaPipe" "Plumbify"
 *   node scripts/check-names.mjs --json "DeadDrop"
 */

import { checkName, comparePhonetics } from "./namewrecker-check.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const names = args.filter((a) => a !== "--json");

if (names.length === 0) {
  console.error("Usage: node scripts/check-names.mjs [--json] <name1> [name2 ...]");
  process.exit(1);
}

const results = names.map(checkName);

if (asJson) {
  console.log(JSON.stringify(results.map(({ words, hitWords, ...r }) => ({ ...r, words: words.length })), null, 2));
} else {
  for (const r of results) {
    const radio = r.mouthfeel?.phoneticCode ? ` | radio: ${r.mouthfeel.phoneticCode}` : "";
    console.log(`\n${r.name}  [slug: ${r.slug} | ${r.chars} chars | ~${r.estimatedSyllables} syl${radio}]`);
    if (r.flags.length === 0) {
      console.log("  ok: no deterministic slop or friction flags.");
    } else {
      for (const f of r.flags) console.log(`  [${f.severity}] ${f.rule}: ${f.detail}`);
    }
    for (const note of r.mouthfeel?.notes || []) {
      console.log(`  [craft] mouthfeel: ${note}`);
    }
  }
  if (results.length >= 2) {
    for (let i = 0; i < results.length; i++) {
      for (let j = i + 1; j < results.length; j++) {
        const cmp = comparePhonetics(results[i].name, results[j].name);
        if (cmp.identicalSound) {
          console.log(
            `\n[radio-collision] "${results[i].name}" and "${results[j].name}" share identical spoken skeleton (${cmp.codeA}).`
          );
        }
      }
    }
  }
  console.log("\nFlags are hygiene checks, not a verdict on brand strength, availability or legal clearance.");
}
