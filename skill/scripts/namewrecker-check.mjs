/**
 * Namewrecker deterministic checker — the single source of truth.
 *
 * Pure ES module: no Node built-ins, no network, no LLM. The skill CLI
 * (check-names.mjs) imports it, and the Namewrecker homebase (namewrecker.com)
 * serves a byte-identical copy in the browser. Edit here, then sync to homebase.
 *
 * Flags are hygiene checks, not a verdict on brand strength, availability,
 * uniqueness or legal clearance.
 */

export const SLOP_STEMS = [
  "nova", "lumina", "aether", "nexus", "velo", "pulse", "spark", "forge",
  "craft", "flow", "zen", "aura", "prism", "apex", "vertex", "strata",
  "helix", "cinder", "kinetix", "vanguard", "synergy", "elevate", "amplify",
  "ignite", "catalyst",
];

/**
 * Established physical English compounds that happen to start or end with one
 * of the stems above ("cinderblock", "sparkplug", "woodcraft", "overflow") —
 * never flag these as synthetic AI mashups.
 */
export const LEXICAL_COMPOUND_ALLOWLIST = [
  "cinderblock", "cinderblocks", "cinderella", "sparkplug", "sparkplugs",
  "sparkler", "sparklers", "witchcraft", "woodcraft", "bushcraft", "handicraft",
  "hovercraft", "spacecraft", "aircraft", "watercraft", "stagecraft", "statecraft",
  "needlecraft", "leathercraft", "overflow", "backflow", "airflow", "underflow",
  "inflow", "outflow", "sunflower", "wildflower", "wallflower", "cornflower",
  "mayflower", "stratagem", "citizen", "dozen", "frozen", "brazen", "horizon",
];

export const LAZY_SUFFIXES = ["ify", "ly", "io", "able", "scape", "wise", "verse", "base"];

/**
 * Ordinary English words whose natural spelling ends in -io, -ly, -able, -base,
 * -scape, -wise, or -verse (not startup suffix coinages like "Convertio" or "Plumbify").
 */
export const NATURAL_SUFFIX_WORDS = [
  "studio", "studios", "radio", "radios", "patio", "patios", "audio", "folio",
  "portfolio", "pistachio", "scenario", "ontario", "trio", "brio", "curio",
  "family", "supply", "rally", "belly", "tally", "jelly", "holly", "folly",
  "early", "daily", "italy", "anomaly", "monopoly", "firefly", "dragonfly",
  "butterfly", "gadfly", "mayfly", "horsefly", "reply", "apply", "multiply",
  "comply", "imply", "ally", "bully", "gully", "hilly", "chilly", "silly",
  "table", "stable", "cable", "fable", "gable", "sable", "maple", "turntable",
  "vegetable", "parable", "syllable", "constable", "barnacle", "timely",
  "wheelbase", "airbase", "database", "codebase", "homebase", "fanbase",
  "clockwise", "lengthwise", "otherwise", "likewise", "streetwise", "crosswise",
  "landscape", "seascape", "cityscape", "moonscape", "escape", "fireescape",
  "universe", "converse", "reverse", "diverse", "adverse", "traverse", "inverse",
];

export const EMPTY_MODIFIERS = ["smart", "pro", "ultra", "hyper", "nextgen", "meta", "omni", "true"];

/** Words that say what a business does or how good it claims to be, not who it is. */
export const CATEGORY_WORDS = [
  "quality", "home", "homes", "service", "services", "solution", "solutions", "group",
  "company", "co", "inc", "llc", "ltd", "professional", "professionals", "best", "premier",
  "premium", "plumbing", "plumber", "plumbers", "drain", "drains", "sewer", "sewers",
  "rooter", "pipe", "pipes", "septic", "water", "trenchless", "electric", "electrical",
  "electrician", "hvac", "heating", "cooling", "air", "repair", "repairs", "construction",
  "contractor", "contractors", "contracting", "cleaning", "cleaners", "roofing", "landscaping",
  "lawn", "tree", "pest", "garage", "door", "solar", "moving", "auto", "systems",
  "tech", "technology", "technologies", "digital", "media", "marketing", "consulting",
  "partners", "agency", "studio", "studios", "labs", "creative", "design", "ventures",
  "collective", "kitchen", "pantry", "provisions", "global", "national", "local",
  "express", "plus", "care", "management", "ai", "software", "app", "apps", "platform",
  "network", "works", "supply", "center", "office", "business", "data", "cloud", "online",
  "smart", "pro", "first", "united", "american", "general", "total", "complete", "reliable",
  "affordable", "trusted", "elite",
];

const STOPWORDS = ["the", "a", "an", "and", "of", "&", "for", "by", "at", "to", "my", "our", "your"];

/**
 * Unintended substrings that only trigger when formed ACROSS a word or
 * CamelCase boundary in the concatenated lowercase domain slug (e.g.
 * "Experts Exchange" -> expertsexchange, "Speed of Art" -> speedofart,
 * "Pen Island" -> penisland, "Mole Station" -> molestation).
 */
export const SEAM_TRAPS = [
  "penis", "genital", "molest", "slaughter", "rapist", "hitler",
  "whore", "slut", "shit", "fart", "crap", "turd", "piss", "anus",
  "rape", "porn", "boob", "cock", "dick", "butt", "poop", "sex",
];

/**
 * Words whose spoken form has a well-known other spelling. Information only:
 * an intentional spelling (e.g. "Greatful") can be the whole point.
 */
export const SOUND_ALIKES = {
  great: "grate", grate: "great", greatful: "grateful", right: "write/rite", write: "right",
  rite: "right", sole: "soul", soul: "sole", peak: "peek/pique", peek: "peak", pique: "peak",
  pair: "pear/pare", pear: "pair", main: "mane", mane: "main", knight: "night", night: "knight",
  whole: "hole", hole: "whole", brake: "break", break: "brake", plum: "plumb", plumb: "plum",
  tow: "toe", toe: "tow", son: "sun", sun: "son", dew: "due/do", due: "dew", blue: "blew",
  blew: "blue", hire: "higher", pane: "pain", pain: "pane", steel: "steal", steal: "steel",
  sight: "site/cite", site: "sight/cite", cite: "site", flour: "flower", flower: "flour",
  wood: "would", knot: "not", wholesome: "holesome", lite: "light", nite: "night",
  thru: "through", kwik: "quick", kool: "cool", kleen: "clean", xpress: "express",
};

function bare(word) {
  return word.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function estimateSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const keepSyllabicLe = /[^aeiouy]le$/.test(clean);
  const trimmed = (keepSyllabicLe ? clean : clean.replace(/(?:[^laeiouy]es|ed|[^aeiouy]e)$/, "")).replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Compute a compact spoken-English phonetic skeleton ("radio code") so names
 * can be compared for phone/bar sound-alike collisions (e.g. "Quick Tools" and
 * "Kwik Toolz" -> "KWKTLS", "Nightjar" and "KnightJar" -> "NTJR").
 */
export function phoneticCode(raw) {
  const tokens = String(raw ?? "")
    .trim()
    .split(/\s+/)
    .flatMap((w) => w.split(/(?<=[a-z])(?=[A-Z])/))
    .map((w) => w.toLowerCase().replace(/[^a-z]/g, ""))
    .filter(Boolean);
  if (!tokens.length) return "";

  const encodeToken = (t) => {
    let s = t
      .replace(/^(?:kn|gn|pn|wr|ae)/, (m) => m[1])
      .replace(/^wh/, "w")
      .replace(/^x/, "s")
      .replace(/x/g, "ks")
      .replace(/mb(?:er|$)/g, (m) => (m === "mber" ? "mer" : "m"))
      .replace(/tch/g, "x")
      .replace(/sch/g, "sk")
      .replace(/ch/g, "x")
      .replace(/sh/g, "x")
      .replace(/th/g, "0")
      .replace(/ph/g, "f")
      .replace(/dg(?=[eiy])/g, "j")
      .replace(/ck/g, "k")
      .replace(/qu/g, "kw")
      .replace(/q/g, "k")
      .replace(/z/g, "s")
      .replace(/c(?=[eiy])/g, "s")
      .replace(/c/g, "k")
      .replace(/g(?=[eiy])/g, "j")
      .replace(/gh(?![aeiouy])/g, "")
      .replace(/([bcdfgjklmnprstvwx0])\1+/g, "$1");
    if (!s) return "";
    const head = /^[aeiouy]/.test(s) ? "A" : s[0].toUpperCase();
    const tail = s
      .slice(1)
      .replace(/[aeiouyhw]/g, "")
      .toUpperCase();
    return head + tail;
  };

  return tokens.map(encodeToken).join("").replace(/([A-Z0])\1+/g, "$1");
}

/**
 * Compare two candidate names for radio/phone phonetic collision.
 */
export function comparePhonetics(a, b) {
  const codeA = phoneticCode(a);
  const codeB = phoneticCode(b);
  const slugA = bare(String(a ?? ""));
  const slugB = bare(String(b ?? ""));
  const identicalSound = Boolean(codeA && codeA === codeB);
  return {
    codeA,
    codeB,
    identicalSound,
    differentSpelling: identicalSound && slugA !== slugB,
  };
}

/**
 * Smash two root words into a CamelCase + spaced pair and return deterministic
 * craft & hygiene diagnostics for the Compound Shaper Lab.
 */
export function smashCompound(leftRaw, rightRaw) {
  const left = String(leftRaw ?? "").trim().replace(/[^a-zA-Z0-9]/g, "");
  const right = String(rightRaw ?? "").trim().replace(/[^a-zA-Z0-9]/g, "");
  if (!left || !right) return null;
  const cap = (s) => s[0].toUpperCase() + s.slice(1).toLowerCase();
  const camel = `${cap(left)}${cap(right)}`;
  const spaced = `${cap(left)} ${cap(right)}`;
  const report = checkName(camel);
  return {
    camel,
    spaced,
    ...report,
  };
}

/**
 * @param {string} raw
 * @returns {{name: string, slug: string, words: string[], chars: number,
 *   estimatedSyllables: number, flags: Array<{rule: string, severity: "warn"|"info",
 *   detail: string, word?: number}>, hitWords: number[],
 *   mouthfeel: {plosives: number, beats: number[], crispCompound: boolean, phoneticCode: string, notes: string[]}}}
 */
export function checkName(raw) {
  const name = String(raw ?? "").trim().replace(/\s+/g, " ");
  const words = name ? name.split(" ") : [];
  const lower = words.map(bare);
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const allSplitParts = words.flatMap((orig) => orig.split(/(?<=[a-z])(?=[A-Z])/));
  const syllables = allSplitParts.reduce((sum, part) => sum + estimateSyllables(part), 0);
  const flags = [];
  const add = (rule, severity, detail, word) => flags.push(word === undefined ? { rule, severity, detail } : { rule, severity, detail, word });

  lower.forEach((w, i) => {
    if (!w) return;
    // Split camelCase compounds ("SmartFlow") so a seam between parts isn't read as a consonant cluster.
    const parts = words[i].split(/(?<=[a-z])(?=[A-Z])/).map(bare);
    if (!LEXICAL_COMPOUND_ALLOWLIST.includes(w)) {
      for (const stem of SLOP_STEMS) {
        if (w === stem || (w.length > stem.length && (w.startsWith(stem) || w.endsWith(stem)))) {
          add("ai-slop-stem", "warn", `Contains overused AI brand stem "${stem}" in "${w}".`, i);
        }
      }
    }
    if (!NATURAL_SUFFIX_WORDS.includes(w)) {
      for (const suffix of LAZY_SUFFIXES) {
        if (w.length > suffix.length + 2 && w.endsWith(suffix)) {
          add("lazy-suffix", "info", `Ends with common startup suffix "-${suffix}" ("${w}")—verify it feels earned.`, i);
        }
      }
    }
    if (EMPTY_MODIFIERS.includes(w)) {
      add("empty-modifier", "warn", `Uses generic modifier "${w}".`, i);
    }
    if (w.length >= 4 && !/[aeiouy]/.test(w) && /[a-z]/.test(w)) {
      add("vowel-starved", "warn", `"${w}" has no vowels—test whether a listener can pronounce and spell it.`, i);
    } else if (parts.some((p) => /[bcdfghjklmnpqrstvwxz]{4,}/.test(p))) {
      add("spelling-friction", "warn", `Long consonant cluster in "${w}" may be hard to spell or pronounce aloud.`, i);
    }
    if (w.length >= 5 && /[bcdfghjklmnpqrstvwxz]{2}r$/.test(w) && !/(?:rr|str|thr)$/.test(w)) {
      add("dropped-vowel-ending", "info", `"${w}" uses a dropped-vowel "-r" ending—needs spelling out aloud.`, i);
    }
    if (Object.prototype.hasOwnProperty.call(SOUND_ALIKES, w)) {
      add("sound-alike", "info", `"${w}" sounds like "${SOUND_ALIKES[w]}"—said aloud, people may type the other one. Fine if the spelling is the point.`, i);
    } else if (w.length >= 4 && /[bdglmnrsy]z$/.test(w)) {
      add("sound-alike", "info", `"${w}" swaps an "s" for a "z"—said aloud, listeners may type the "s". Fine if the spelling is the point.`, i);
    }
    if (
      (w.length >= 9 && /(?:ization|isation|ability|ibility|ativity|ement|ance|ence)s?$/.test(w)) ||
      (w.length >= 10 && /(?:tion|sion|ment)s?$/.test(w))
    ) {
      add("latinate-bloat", "info", `"${w}" leans on abstract corporate suffixing—concrete, drawable words stick faster.`, i);
    }
  });

  const meaningful = lower.map((w, i) => [w, i]).filter(([w]) => w && !STOPWORDS.includes(w));
  if (meaningful.length >= 2 && meaningful.every(([w]) => CATEGORY_WORDS.includes(w))) {
    add("descriptive-only", "warn", "Every word is a category or quality word—it says what you do, not who you are, and competitors can say the same thing.");
    for (const [, i] of meaningful) if (!flags.some((f) => f.word === i)) flags.push({ rule: "descriptive-only", severity: "warn", detail: "", word: i });
  }
  if (meaningful.length >= 3) {
    const initials = meaningful.map(([w]) => w[0].toUpperCase()).join("");
    add("initialism-risk", "info", `${meaningful.length} working words—someone might shorten it to "${initials}". Decide whether you'd want that.`);
  }

  if (/[0-9\-_]/.test(name)) {
    add("punctuation-or-digit", "info", "Contains digits, hyphens, or underscores—adds friction when spoken aloud.");
  }
  if (slug.length > 18 || words.length > 4) {
    add("length-friction", "info", `Long for a domain/handle (${slug.length} chars, ${words.length} words).`);
  }
  if (syllables > 5) {
    add("syllable-friction", "info", `~${syllables} syllables—may feel mouthy in casual referrals.`);
  }
  for (let i = 0; i < lower.length - 1; i++) {
    const a = lower[i];
    const b = lower[i + 1];
    if (a && b && a[a.length - 1] === b[0]) {
      add("domain-letter-collision", "info", `Adjacent words share "${b[0]}" ("${a}" + "${b}"), which can blur together in a domain slug.`);
    }
  }

  // Lowercase domain seam trap: check whether concatenating multiple words or
  // CamelCase parts forms an unintended word strictly across a seam boundary.
  const seamParts = allSplitParts.map(bare).filter(Boolean);
  if (seamParts.length >= 2) {
    const seams = [];
    let cursor = 0;
    for (let i = 0; i < seamParts.length - 1; i++) {
      cursor += seamParts[i].length;
      seams.push(cursor);
    }
    const caught = new Set();
    for (const trap of SEAM_TRAPS) {
      let from = 0;
      while (from < slug.length) {
        const idx = slug.indexOf(trap, from);
        if (idx === -1) break;
        const end = idx + trap.length;
        if (seams.some((seam) => idx < seam && end > seam) && !caught.has(trap)) {
          caught.add(trap);
          add(
            "seam-collision",
            "warn",
            `Lowercase domain "${slug}.com" spells "${trap}" across the word seam—check how it reads concatenated.`
          );
        }
        from = idx + 1;
      }
    }
  }

  const hitWords = [...new Set(flags.filter((f) => f.word !== undefined && f.severity === "warn").map((f) => f.word))].sort((x, y) => x - y);
  const cleanFlags = flags.filter((f) => f.detail);
  const hasWarn = cleanFlags.some((f) => f.severity === "warn");

  // Phonetic & cadence mouthfeel profile (sub-parts split across spaces and camelCase)
  const subParts = allSplitParts
    .map(bare)
    .filter((p) => p && !STOPWORDS.includes(p));
  const beats = subParts.map(estimateSyllables);
  const plosives = subParts.filter((p) => /^(?:[bpdtkg]|c(?![eiy])|qu)/.test(p)).length;
  const totalBeats = beats.reduce((a, b) => a + b, 0);
  const radioCode = phoneticCode(name);
  const crispCompound =
    !hasWarn &&
    subParts.length === 2 &&
    totalBeats >= 2 &&
    totalBeats <= 3 &&
    slug.length >= 6 &&
    slug.length <= 14;
  const mouthfeelNotes = [];
  if (crispCompound) {
    mouthfeelNotes.push(`Crisp 2-part cadence (${beats.join("+")} syl)—tight, balanced compound shape.`);
  }
  if (!hasWarn && plosives >= 2 && subParts.length <= 3 && syllables <= 4 && slug.length <= 16) {
    mouthfeelNotes.push("Strong plosive snap—hard consonant starts cut through room noise.");
  }

  return {
    name,
    slug,
    words,
    chars: slug.length,
    estimatedSyllables: syllables,
    flags: cleanFlags,
    hitWords,
    mouthfeel: {
      plosives,
      beats,
      crispCompound,
      phoneticCode: radioCode,
      notes: mouthfeelNotes,
    },
  };
}
