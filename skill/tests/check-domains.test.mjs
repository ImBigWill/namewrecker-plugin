import test from "node:test";
import assert from "node:assert/strict";
import {
  slugifyName,
  expandDomains,
  expandModifierDomains,
  classifyRdapStatus,
  classifyDohPayload,
  checkDomain,
} from "../scripts/check-domains.mjs";

test("slugifyName strips spaces and punctuation cleanly", () => {
  assert.equal(slugifyName("The Greatful Plumber"), "thegreatfulplumber");
  assert.equal(slugifyName("IronMark"), "ironmark");
  assert.equal(slugifyName("  Boots-Off! "), "bootsoff");
});

test("expandDomains keeps explicit domains and expands bare names", () => {
  assert.deepEqual(expandDomains("ironmark.com"), ["ironmark.com"]);
  assert.deepEqual(expandDomains("IronMark", ["com", "app"]), ["ironmark.com", "ironmark.app"]);
  assert.deepEqual(expandDomains(""), []);
});

test("expandModifierDomains builds clean non-slop .com fallbacks", () => {
  const mods = expandModifierDomains("DeadDrop", "com");
  assert.ok(mods.includes("getdeaddrop.com"));
  assert.ok(mods.includes("deaddrophq.com"));
  assert.ok(mods.every((m) => !/ify|ly\./.test(m)));
});

test("classifyRdapStatus and classifyDohPayload map responses conservatively", () => {
  assert.equal(classifyRdapStatus(200), "registered");
  assert.equal(classifyRdapStatus(404), "unregistered");
  assert.equal(classifyRdapStatus(429), "unknown");
  assert.equal(classifyRdapStatus(500), "unknown");

  assert.equal(classifyDohPayload({ Status: 3 }), "unknown");
  assert.equal(classifyDohPayload({ Status: 0, Answer: [{ type: 2, data: "ns1.example.com." }] }), "registered");
  assert.equal(classifyDohPayload({ Status: 0, Answer: [] }), "unknown");
});

test("checkDomain falls back to DoH when RDAP returns 403/429 or TLD has no RDAP map", async () => {
  const fakeFetcher = async (url) => {
    if (url.includes("rdap")) return { ok: false, status: 429 };
    return {
      ok: true,
      status: 200,
      json: async () => ({ Status: 3 }),
    };
  };
  const r = await checkDomain("nightjar-test-999.co", { fetcher: fakeFetcher });
  assert.equal(r.status, "unknown");
  assert.equal(r.httpStatus, 429);
});

test("only registry evidence supports a missing registration", async () => {
  const lookup = (status, body) => checkDomain("example.com", {
    fetcher: async url => url.includes("dns-query")
      ? Response.json({ Status: 3 })
      : new Response(body, { status }),
  });
  assert.equal((await lookup(404, "<html>not found</html>")).status, "unknown");
  assert.equal((await lookup(404, '{"errorCode":404}')).status, "unregistered");
  assert.equal((await lookup(200, '{"objectClassName":"domain","ldhName":"OTHER.COM"}')).status, "unknown");
  assert.equal((await lookup(200, '{"objectClassName":"domain","ldhName":"EXAMPLE.COM"}')).status, "registered");
  assert.equal(classifyDohPayload({ Status: 0, Answer: [{ type: 5, data: "alias." }] }), "unknown");
});
