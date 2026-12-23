# Namewrecker

Bring a rough idea, a name you’re unsure about, or a shortlist. Namewrecker helps you decide what to keep, what to fix and when a rename is worth the cost. It runs in your own assistant. That assistant’s account, data and history settings apply.

## Try it

> My company is called Quality Home Services. We coordinate three trades so homeowners only have to make one call. What would make us easier to remember?

> The spelling is deliberate and customers already refer us. Assess the name only. What evidence would justify a change?

> I like the rhythm of the second idea but it sounds too aggressive. Keep the rhythm and make it warmer.

Attach a Namewrecker draft JSON file or paste a copied brief to resume. The skill can use your answers, shortlist, test marks and visual choices. A draft is plain text and may contain private material. Share only what you want the assistant to see.

## Install

Extract the ZIP and open the namewrecker folder. With Node 20 or later, preview the destination and then run the installer. A normal installation replaces earlier copies at the selected destinations. Keep a backup of local edits.

```sh
node scripts/install.mjs --dry-run
node scripts/install.mjs
```

Use `--agent=claude` or `--agent=codex` to narrow the detected destinations, or `--target=/path/to/skills` to choose a directory. Start a fresh session and ask to use Namewrecker. Without Node, copy the extracted folder into your agent’s skills directory or use **Copy playbook** on the website.

## Work in your own assistant

Use challenge to prepare a shuffled review for a fresh chat. Ask for a critique, a leap into another direction, a bolder or quieter variation, or a shorter name with distill. Use stretch to test growth and world to see the name in use. Ask for brand, specimen or brief to turn a decision into a usable deliverable. You can stop at any point.

## Optional tools

```sh
node scripts/check-names.mjs "Nightjar" "KnightJar"
node scripts/check-domains.mjs --tlds=com,app "Nightjar"
node scripts/check-domains.mjs --fallbacks "nightjar.com"
```

The first command runs locally. Spelling and sound checks are approximate and English-oriented. The other commands send candidate domains to registry services and may use Cloudflare DNS. A missing DNS record is inconclusive. Verify exact names and pricing with a registrar. These checks do not establish legal clearance.

MIT license. The downloadable package includes the skill, references and scripts. Run the test suite from the source repository with `npm test`.
