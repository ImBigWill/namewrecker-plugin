![Namewrecker by Lovable Gazelle. Should you keep the name or kill it?](assets/namewrecker.png)

<p align="center">
  <a href="#start-here"><b>Start here</b></a> ·
  <a href="#claude-code-plugin">Claude Code plugin</a> ·
  <a href="#codex-plugin">Codex plugin</a> ·
  <a href="https://x.ai/bot/xdYxn9tiYtYA-EHkRDX02">Grok Bot</a> ·
  <a href="#standalone-skill">Agent skill</a> ·
  <a href="https://github.com/ImBigWill/namewrecker-plugin/issues/new/choose">Feedback</a> ·
  <a href="LICENSE">MIT</a>
</p>

# Namewrecker

**Your favorite name deserves a second opinion before you put it on a truck.**

Namewrecker is a naming coach for your own AI assistant. Bring a business, a product, a shortlist, or a name you’ve already paid to put on the truck. Get a recommendation, the best argument against it, and a cheap way to find out who’s right.

## Start here

Just want to check a name? [Ask the 8 ball](https://namewrecker.com/). Nothing to install.

Want the coach in your own AI? Pick the one you use.

| You use | Do this | What you get |
| --- | --- | --- |
| ChatGPT, Claude or any chat | Copy the [coaching guide](skill/SKILL.md) into a new chat | Coaching in that conversation |
| Claude Code | [Run two commands](#claude-code-plugin) | The coach and four local tools. Poster directions arrive as text |
| Codex | [Run two commands](#codex-plugin) | The coach and four local tools, including a comparison of three poster concepts |
| Grok Bot | [Add the bot](https://x.ai/bot/xdYxn9tiYtYA-EHkRDX02) | Coaching in chat, with No filter if you ask |
| Cursor or another agent that reads SKILL.md | [Install the skill](#standalone-skill) | The same coaching, reference guides and optional command-line checks |

You only need one. Then say what you’re naming.

## What it sounds like

Here’s a fictional brief to try.

> I’m starting a mobile tire repair service called Slow Leak. People call us from the shoulder of the highway. Should I keep it?

**My call** · Change it. “Slow” describes the puncture. A driver waiting on the shoulder could just as easily hear it as your arrival time.

**Try this** · Say “I called Slow Leak. They’re on their way.” Ask a friend what they think you just told them about the wait.

<details>
<summary><b>Same brief, No filter on</b> · Strong language</summary>

> **FUCK NO.** I’ve got a flat on the interstate and the first thing your dispatcher said was “Slow.”

Ask for a roast or say “No filter” in the chat. Say “keep it clean” to switch back. The joke belongs in the critique. The customer copy stays clean unless you ask otherwise.

</details>

These are sample answers. Your assistant writes its own. Sometimes the best fix costs less than a new sign. [Meet the café with a hidden hours sign.](examples/night-shift.md)

## Install

Each plugin already includes the skill, so don’t add the standalone skill to the same assistant.

### Claude Code plugin

Use Claude Code and Node.js 24 or newer. Run these in your terminal.

```sh
claude plugin marketplace add ImBigWill/namewrecker-plugin
claude plugin install namewrecker@namewrecker-community
```

Start a new session and describe what you’re naming, or run `/namewrecker:namewrecker`. If you installed the standalone skill in Claude Code before, remove it first so you don’t have two copies.

Claude Code asks before it uses each tool. To approve all four at once, open `/permissions` and allow `mcp__plugin_namewrecker_namewrecker`. They run on your computer and make no network calls.

The terminal shows poster directions as text. To see them as posters, ask for a workshop file and open it at [namewrecker.com](https://namewrecker.com/#home).

To update later, run these and start a new session.

```sh
claude plugin marketplace update namewrecker-community
claude plugin update namewrecker@namewrecker-community
```

### Codex plugin

Use Node.js 24 or newer and a Codex CLI with plugin support. Run these in your terminal.

```sh
codex plugin marketplace add ImBigWill/namewrecker-plugin
codex plugin add namewrecker@namewrecker-community
```

Open a fresh local Codex chat and select Namewrecker from the **@** menu. If it’s missing, check that the plugin is enabled and your desktop app can find Node. Restart Codex after installation if needed.

Installed from a ZIP before? Remove that copy first, then run the two commands above.

```sh
codex plugin remove namewrecker@namewrecker-community
codex plugin marketplace remove namewrecker-community
```

To update a GitHub install later, run these and start a new chat.

```sh
codex plugin marketplace upgrade namewrecker-community
codex plugin add namewrecker@namewrecker-community
```

Need an offline copy? Each [release](https://github.com/ImBigWill/namewrecker-plugin/releases) includes a Codex ZIP. Extract it, keep the folder in place and use its `Namewrecker` folder as the marketplace source.

### Standalone skill

From a checkout with Node.js 20 or newer, preview the install location first. A normal install replaces an existing copy at that location. Back up any local changes.

```sh
node skill/scripts/install.mjs --agent=codex --dry-run
node skill/scripts/install.mjs --agent=codex
```

For other agents, see [installation options](skill/README.md). You can also copy the `skill/` directory into your agent’s skills directory under the name `namewrecker`.

## Take it past the first verdict

| What you’re stuck on | Try saying |
| --- | --- |
| Everything sounds like a software company | “Give me three directions for a bike repair class after the last bus leaves. Make one so simple it feels obvious.” |
| You’ve narrowed it down to two | “Put both names in a voicemail. Which one will someone spell right tomorrow?” |
| The name is locked | “Keep Last Bus exactly. Make it obvious on a street poster that I teach bike repair.” |
| You need to show a partner | “Give me three finished directions with a line, a visual idea and a test for each.” |

The [local server](interactive/desktop.mjs) provides `coaching_guide`, `leap`, `check_piece` and `compare_directions`. The [workshop format](skill/references/workshop.md) lets you move a decision between tools by hand.

## Your data and your account

- Namewrecker requires no API key or separate account. Your assistant’s usage limits, charges and data settings apply.
- The plugin tools run locally. Your assistant still receives the material you share with it. Check exported drafts before sending them anywhere. Read the [privacy policy](https://namewrecker.com/privacy/).
- The optional domain checker contacts external services. A lookup cannot establish trademark clearance, and a model’s hunch cannot tell you what customers remember.

## Contribute

[Report a bug, suggest an improvement or pitch an idea](https://github.com/ImBigWill/namewrecker-plugin/issues/new/choose). Fictional examples are especially helpful. Keep real client briefs, credentials and transcripts out of issues.

<details>
<summary>Build and test from source</summary>

Use Node.js 24+, npm and Python 3.11+ from the repository root.

```sh
npm ci --prefix interactive --ignore-scripts
node --test skill/tests/*.test.mjs evaluations/*.test.mjs
python3 -m unittest discover -s evaluations
npm test --prefix interactive
python3 tools/plugin.py
python3 tools/desktop.py
python3 tools/claude.py
node interactive/smoke.mjs
```

See [contributing](CONTRIBUTING.md), [how we evaluate names](EVALUATION.md) and the [roadmap](ROADMAP.md).

</details>

---

A product by [Lovable Gazelle](https://lovablegazelle.com/). The plugin and skill are [MIT licensed](LICENSE).

The MIT license covers the code. It does not grant rights to the Namewrecker or Lovable Gazelle names or logos. If you publish a modified version, please give it your own name.
