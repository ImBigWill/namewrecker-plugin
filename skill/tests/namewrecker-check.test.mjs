import { test } from "node:test";
import assert from "node:assert/strict";
import { checkName, estimateSyllables, phoneticCode, comparePhonetics, smashCompound } from "../scripts/namewrecker-check.mjs";

const rules = (name) => checkName(name).flags.map((f) => f.rule);

test("PLMbr is vowel-starved and needs spelling aloud", () => {
  const r = rules("PLMbr");
  assert.ok(r.includes("vowel-starved"));
  assert.ok(r.includes("dropped-vowel-ending"));
  assert.deepEqual(checkName("PLMbr").hitWords, [0]);
});

test("Greatful Plumber gets an info-only sound-alike note, never a warning", () => {
  const r = checkName("The Greatful Plumber");
  assert.deepEqual(r.flags.map((f) => f.rule), ["sound-alike"]);
  assert.ok(r.flags.every((f) => f.severity === "info"));
  assert.match(r.flags[0].detail, /Fine if the spelling is the point/);
  assert.deepEqual(r.hitWords, []);
});

test("Quality Home Services and Quality Drain & Sewer Solutions flag descriptive-only without false plosive praise", () => {
  const r = checkName("Quality Home Services");
  assert.ok(r.flags.some((f) => f.rule === "descriptive-only" && f.severity === "warn"));
  assert.ok(r.flags.some((f) => f.rule === "initialism-risk" && /QHS/.test(f.detail)));
  assert.deepEqual(r.hitWords, [0, 1, 2]);
  assert.ok(r.flags.every((f) => f.detail), "no empty-detail flags leak out");

  const sewer = checkName("Quality Drain & Sewer Solutions");
  assert.ok(sewer.flags.some((f) => f.rule === "descriptive-only" && f.severity === "warn"));
  assert.deepEqual(sewer.mouthfeel.notes, [], "bloated descriptive name gets no craft praise");
});

test("SmartFlow Pro and Elevate Studio flag slop stems without false -io on Studio", () => {
  const r = rules("SmartFlow Pro");
  assert.ok(r.includes("ai-slop-stem"));
  assert.ok(r.includes("empty-modifier"));
  assert.ok(!r.includes("spelling-friction"));

  const studio = rules("Elevate Studio");
  assert.ok(studio.includes("ai-slop-stem"), "Elevate is flagged as slop stem");
  assert.ok(!studio.includes("lazy-suffix"), "Studio is not falsely flagged for -io");
  assert.ok(!rules("Nightjar Radio").includes("lazy-suffix"), "Radio is not falsely flagged for -io");
});

test("lexicalized physical compounds like Cinderblock and Sparkplug bypass ai-slop-stem", () => {
  assert.ok(!rules("Cinderblock").includes("ai-slop-stem"));
  assert.ok(!rules("Sparkplug").includes("ai-slop-stem"));
  assert.equal(checkName("CinderBlock").mouthfeel.crispCompound, true);

  // Synthetic AI mashups still flag
  assert.ok(rules("CinderAI").includes("ai-slop-stem"));
  assert.ok(rules("SpiceCraft").includes("ai-slop-stem"));
});

test("a single category word is not descriptive-only", () => {
  assert.ok(!rules("Plumbing").includes("descriptive-only"));
  assert.ok(!rules("Second Shift").length);
});

test("stopwords don't count toward descriptive-only or initials", () => {
  assert.ok(rules("The Home Company").includes("descriptive-only"));
  assert.ok(!rules("The Home Company").includes("initialism-risk"));
});

test("z-for-s and respellings are information only", () => {
  const r = checkName("Kwik Toolz");
  assert.equal(r.flags.filter((f) => f.rule === "sound-alike").length, 2);
  assert.ok(r.flags.every((f) => f.severity === "info"));
  assert.ok(!rules("Jazz Waltz").includes("sound-alike"));
});

test("empty and whitespace input is safe", () => {
  assert.deepEqual(checkName("   ").flags, []);
  assert.equal(checkName(undefined).name, "");
});

test("latinate-bloat flags abstract corporate nouns without hitting concrete words", () => {
  assert.ok(rules("Synergization").includes("latinate-bloat"));
  assert.ok(rules("Apex Transformation").includes("latinate-bloat"));
  assert.ok(!rules("Station").includes("latinate-bloat"));
});

test("syllables and mouthfeel handle SpaceFast, TailScale, and vowel+le words accurately", () => {
  assert.equal(estimateSyllables("scale"), 1);
  assert.equal(estimateSyllables("table"), 2);
  assert.equal(checkName("SpaceFast").estimatedSyllables, 2);
  assert.equal(checkName("TailScale").estimatedSyllables, 2);

  const wp = checkName("WordPress");
  assert.equal(wp.mouthfeel.crispCompound, true);
  assert.deepEqual(wp.mouthfeel.beats, [1, 1]);
  assert.ok(wp.mouthfeel.phoneticCode.length > 0);
  assert.ok(wp.mouthfeel.notes.some((n) => /2-part cadence/.test(n)));

  const kc = checkName("KickCharge");
  assert.equal(kc.mouthfeel.plosives, 2);
  assert.ok(kc.mouthfeel.notes.some((n) => /plosive snap/.test(n)));

  const slop = checkName("SmartFlow");
  assert.equal(slop.mouthfeel.crispCompound, false);
  assert.deepEqual(slop.mouthfeel.notes, []);
});

test("seam-collision catches cross-word lowercase domain traps without false-positiving single words", () => {
  assert.ok(rules("Experts Exchange").includes("seam-collision"));
  assert.ok(rules("ExpertsExchange").includes("seam-collision"));
  assert.ok(rules("Speed of Art").includes("seam-collision"));
  assert.ok(rules("Pen Island").includes("seam-collision"));
  assert.ok(rules("Classic Rap").includes("seam-collision"));

  assert.ok(!rules("Sussex County").includes("seam-collision"));
  assert.ok(!rules("Middlesex Electric").includes("seam-collision"));
  assert.ok(!rules("Scrap Metal").includes("seam-collision"));
  assert.ok(!rules("Peacock Studio").includes("seam-collision"));
});

test("phoneticCode preserves sh/ch distinct from x (ks) and detects true sound-alikes", () => {
  assert.equal(phoneticCode("ShearPin"), "XRPN");
  assert.notEqual(phoneticCode("Box"), phoneticCode("Bosh"));
  assert.equal(phoneticCode("Quick Tools"), phoneticCode("Kwik Toolz"));
  assert.equal(phoneticCode("Nightjar"), phoneticCode("KnightJar"));

  const cmp = comparePhonetics("Quick Tools", "Kwik Toolz");
  assert.equal(cmp.identicalSound, true);
  assert.equal(cmp.differentSpelling, true);

  const smashed = smashCompound("Dead", "Drop");
  assert.equal(smashed.camel, "DeadDrop");
  assert.equal(smashed.mouthfeel.crispCompound, true);
});
