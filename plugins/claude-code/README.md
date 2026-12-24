# Namewrecker

Your favorite name deserves a second opinion before you put it on a truck.

Bring Claude a business, a product, a shortlist or a name you already like a little too much. Namewrecker coaches it to give you a recommendation, the best argument against it and a cheap way to find out who’s right.

## Try it

Start a new session and describe what you’re naming, or run `/namewrecker:namewrecker`. These work as written.

- **Get a verdict.** “I’m starting a mobile tire repair service called Slow Leak. People call us from the shoulder of the highway. Should I keep the name?”
- **See three directions.** “Give me three finished brand directions for an evening bike repair class for people who get off work after the last bus.”
- **Keep a name you’re stuck with.** “The name Last Bus is locked. Write a street poster that makes it obvious I teach bike repair.”
- **Turn the manners off.** “No filter. Roast the name Synergy Plumbing Solutions, then tell me how to test it.”

Namewrecker keeps it clean unless you ask for a roast or No filter, which adds strong language. Say “keep it clean” to switch back.

## What’s inside

- **A skill** with the naming method and its reference guides.
- **A local server** with four tools. `coaching_guide` opens the method. `leap` compares name ideas without their sales pitch. `check_piece` checks that finished copy kept the facts from your brief. `compare_directions` lines up three poster concepts.

The server is plain JavaScript that you can read in `server.mjs` and `lib`. It has no dependencies and installs nothing. It needs Node.js 24 or newer on your PATH.

The terminal shows poster directions as text. To see them as posters, ask for a workshop file and choose **Open workshop** at [namewrecker.com](https://namewrecker.com/#home).

## Your data

The four tools run on your computer. They make no network calls, save nothing and collect nothing. Claude still receives what you type, under your own account’s data settings. Read the [privacy policy](https://namewrecker.com/privacy/).

Namewrecker can’t clear a trademark. Talk to a lawyer before you commit to a name.

## If something’s off

- **No Namewrecker tools?** Run `node --version`. If it’s missing or older than 24, install a current version and start a new session. `/mcp` shows whether the server is connected.
- **Claude keeps asking permission?** Open `/permissions` and allow `mcp__plugin_namewrecker_namewrecker` to approve all four tools.
- **Two copies answering?** Remove the standalone Namewrecker skill if you installed it earlier.

Still stuck? [Get support](https://namewrecker.com/support/).

## Install from GitHub

```sh
claude plugin marketplace add ImBigWill/namewrecker-plugin
claude plugin install namewrecker@namewrecker-community
```

A product by [Lovable Gazelle](https://lovablegazelle.com/). MIT licensed. `tools/claude.py` generates this folder from the [source files](https://github.com/ImBigWill/namewrecker-plugin).
