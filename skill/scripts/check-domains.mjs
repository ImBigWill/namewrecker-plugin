#!/usr/bin/env node

/**
 * Namewrecker deterministic domain checker (no API key, zero dependencies).
 * Queries official registry RDAP servers directly, with DNS-over-HTTPS (NS)
 * fallback for TLDs whose RDAP endpoint is unavailable or rate-limited, plus
 * optional clean .com modifier checks (--fallbacks) when exact .com is taken.
 *
 * Usage:
 *   node scripts/check-domains.mjs "DeadDrop" "Nightjar"
 *   node scripts/check-domains.mjs --fallbacks "DeadDrop"
 *   node scripts/check-domains.mjs --tlds=com,app,ai,co "DeadDrop"
 *   node scripts/check-domains.mjs --json "deaddrop.com"
 */

import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const DEFAULT_TLDS = ["com", "co", "ai", "app", "io", "dev", "org"];

export const CLEAN_MODIFIERS = {
  prefixes: ["get", "try", "use", "hey"],
  suffixes: ["hq", "co", "works", "studio"],
};

export function slugifyName(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function expandDomains(input, tlds = DEFAULT_TLDS) {
  const trimmed = String(input || "").trim().toLowerCase();
  if (!trimmed) return [];
  if (/^[a-z0-9-]+(\.[a-z]{2,})+$/.test(trimmed)) {
    return [trimmed];
  }
  const slug = slugifyName(trimmed);
  if (!slug) return [];
  return tlds.map((t) => `${slug}.${t.replace(/^\./, "").toLowerCase()}`);
}

export function expandModifierDomains(input, tld = "com") {
  const slug = slugifyName(input);
  if (!slug) return [];
  const cleanTld = tld.replace(/^\./, "").toLowerCase();
  return [
    ...CLEAN_MODIFIERS.prefixes.map((p) => `${p}${slug}.${cleanTld}`),
    ...CLEAN_MODIFIERS.suffixes.map((s) => `${slug}${s}.${cleanTld}`),
  ];
}

export function classifyRdapStatus(httpStatus) {
  if (httpStatus === 200) return "registered";
  if (httpStatus === 404) return "unregistered";
  return "unknown";
}

export function classifyDohPayload(payload) {
  if (!payload || typeof payload.Status !== "number") return "unknown";
  // A registered domain can have no DNS delegation.
  if (payload.Status === 0 && Array.isArray(payload.Answer) && payload.Answer.some(record => record?.type === 2 && record.data)) {
    return "registered";
  }
  return "unknown";
}

export const RDAP_SERVERS = {
  com: "https://rdap.verisign.com/com/v1/domain/",
  net: "https://rdap.verisign.com/net/v1/domain/",
  org: "https://rdap.publicinterestregistry.org/rdap/domain/",
  app: "https://pubapi.registry.google/rdap/domain/",
  dev: "https://pubapi.registry.google/rdap/domain/",
  io: "https://rdap.identitydigital.services/rdap/domain/",
  ai: "https://rdap.identitydigital.services/rdap/domain/",
  co: "https://rdap.registry.co/domain/",
};

export function rdapUrlFor(domain) {
  const tld = domain.split(".").pop()?.toLowerCase() || "";
  const base = RDAP_SERVERS[tld] || null;
  if (!base) return null;
  return { url: `${base}${encodeURIComponent(domain)}`, source: new URL(base).hostname };
}

export async function checkDomainDoh(domain, { timeoutMs = 5000, fetcher = fetch } = {}) {
  const checkedAt = new Date().toISOString();
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=NS`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetcher(url, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/dns-json" },
    });
    if (!res.ok) {
      return {
        domain,
        status: "unknown",
        httpStatus: res.status,
        source: "cloudflare-dns.com (DoH)",
        checkedAt,
        porkbunUrl: `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
      };
    }
    const payload = await res.json();
    return {
      domain,
      status: classifyDohPayload(payload),
      httpStatus: res.status,
      source: "cloudflare-dns.com (DoH)",
      checkedAt,
      porkbunUrl: `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    };
  } catch (err) {
    return {
      domain,
      status: "unknown",
      httpStatus: null,
      error: err?.name === "AbortError" ? "timeout" : String(err?.message || err),
      source: "cloudflare-dns.com (DoH)",
      checkedAt,
      porkbunUrl: `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkDomain(domain, { timeoutMs = 6000, fetcher = fetch } = {}) {
  const checkedAt = new Date().toISOString();
  const rdap = rdapUrlFor(domain);
  if (!rdap) {
    return checkDomainDoh(domain, { timeoutMs, fetcher });
  }
  const { url, source } = rdap;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetcher(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "application/rdap+json, application/json",
        "User-Agent": "namewrecker-domain-check/1.0",
      },
    });
    let status = classifyRdapStatus(res.status);
    if (status !== "unknown") {
      // An HTML error page or a redirected landing page is not registry evidence.
      const record = await res.json().catch(() => null);
      if (status === "unregistered" && record?.errorCode !== 404) status = "unknown";
      if (status === "registered" && (record?.objectClassName !== "domain" ||
          record?.ldhName?.toLowerCase() !== domain.toLowerCase())) status = "unknown";
    }
    if (status === "unknown") {
      const doh = await checkDomainDoh(domain, { timeoutMs: 4000, fetcher });
      if (doh.status !== "unknown") return doh;
    }
    return {
      domain,
      status,
      httpStatus: res.status,
      source,
      checkedAt,
      porkbunUrl: `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    };
  } catch (err) {
    const doh = await checkDomainDoh(domain, { timeoutMs: 4000, fetcher });
    if (doh.status !== "unknown") return doh;
    return {
      domain,
      status: "unknown",
      httpStatus: null,
      error: err?.name === "AbortError" ? "timeout" : String(err?.message || err),
      source,
      checkedAt,
      porkbunUrl: `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const withFallbacks = args.includes("--fallbacks");
  const tldArg = args.find((a) => a.startsWith("--tlds="));
  const tlds = tldArg
    ? tldArg.slice("--tlds=".length).split(",").map((t) => t.trim()).filter(Boolean)
    : DEFAULT_TLDS;
  const inputs = args.filter((a) => !a.startsWith("--"));

  if (!inputs.length) {
    console.error("Usage: node scripts/check-domains.mjs [--json] [--fallbacks] [--tlds=com,co,ai,app] <name-or-domain ...>");
    process.exit(1);
  }

  const report = [];
  for (const raw of inputs) {
    const domains = expandDomains(raw, tlds);
    const checks = await Promise.all(domains.map((d) => checkDomain(d)));
    const slug = slugifyName(raw.trim().replace(/\.com$/i, ""));
    const comTaken = checks.some((c) => c.domain === `${slug}.com` && c.status === "registered");
    const modifierChecks =
      withFallbacks && slug && comTaken
        ? await Promise.all(expandModifierDomains(slug, "com").map((d) => checkDomain(d)))
        : [];
    report.push({
      input: raw,
      slug,
      checkedAt: new Date().toISOString(),
      source: "registry-rdap+doh",
      searchUrl: slug ? `https://instantdomainsearch.com/?q=${encodeURIComponent(slug)}` : null,
      checks,
      modifierChecks,
    });
  }

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  for (const item of report) {
    console.log(`\n${item.input}  [checked: ${item.checkedAt}]`);
    for (const c of item.checks) {
      const tag = c.status === "unregistered" ? "OPEN?" : c.status === "registered" ? "TAKEN" : "UNK  ";
      const extra = c.error ? ` (${c.error})` : c.status === "unregistered" ? ` — verify price/premium (${c.source})` : ` (${c.source})`;
      console.log(`  [${tag}] ${c.domain}${extra}`);
    }
    if (item.modifierChecks.length) {
      console.log("  Clean .com modifiers:");
      for (const m of item.modifierChecks) {
        const tag = m.status === "unregistered" ? "OPEN?" : m.status === "registered" ? "TAKEN" : "UNK  ";
        console.log(`    [${tag}] ${m.domain}`);
      }
    }
    if (item.searchUrl) console.log(`  Verify & pricing: ${item.searchUrl}`);
  }
  console.log("\nNote: RDAP/DoH reports registry/DNS status only, not aftermarket listings, premium pricing, or trademark clearance.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  main();
}
