# Build the plugins

The standard skill works by itself. Both plugins include a conversational copy of the skill and a local Node server. Use one installation at a time in the same agent.

From the repository root with Node 24, npm and Python 3.11 or newer, run

```sh
npm ci --prefix interactive --ignore-scripts
python3 tools/plugin.py
python3 tools/desktop.py
python3 tools/claude.py
```

The first script prepares the portable skill. The second copies the local server’s source files and the three-poster widget into the desktop ZIP under `runs/`. The shipped server has no dependencies. The npm packages are only for building the widget and testing. Extract it with hidden directories preserved. The folder called Namewrecker contains the local marketplace manifest. It also writes `plugins/codex`, and the third writes `plugins/claude-code`. Codex and Claude Code install those folders straight from this repository. Commit both with every release. The checks fail if either is out of date. Claude Code only offers an update when the version in `skill/package.json` changes. The desktop transport uses stdio. The optional development HTTP demo runs separately.

The guide and reference files are read from the installed package. Creative checks run locally. The host assistant still processes messages through its configured model. When testing a build, start a new conversation, request a clarifying question, then give the creative brief. Check the guide call on turn one and the Leap and copy checks on turn two. Test a fixed name as well as a new name.
