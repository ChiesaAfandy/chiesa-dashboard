# Figma MCP Bridge, patched (based on @gethopp/figma-mcp-bridge v0.0.29)

Same bridge and Figma plugin as upstream, with three server changes (`changes.diff`):

1. Screenshots come back as real images (no huge base64 text).
2. A screenshot that stalls gives up after 45 s with a clear message instead of hanging.
   Cause of stalls: Figma pauses rendering while its window is minimized or covered.
3. Files are read/saved inside FIGMA_BRIDGE_WORKSPACE (the project folder) instead of C:\Windows.

v0.0.29 adds `create_component_from_node`, `combine_as_variants` (Figma variants), `set_reactions`
(prototype interactions) and a safer image download.

## Use it (Claude desktop app)
Settings → Developer → Edit Config, the "figma-bridge" entry:

    "figma-bridge": {
      "command": "node",
      "args": ["D:/Project/Personal Dashboard/app/tools/figma-bridge/figma-bridge.mjs"],
      "env": {
        "FIGMA_BRIDGE_ENABLE_RUN_SCRIPT": "1",
        "FIGMA_BRIDGE_WORKSPACE": "D:/Project/Personal Dashboard"
      }
    }

Save, quit the Claude app fully (tray icon → Quit), open it again. If Claude lists the bridge as
"failed", check the entry for a missing comma or a path that moved (the 13 Dec move into `app\` broke it once).

## The Figma plugin
`../figma-mcp-bridge/bridge.zip` holds the built plugin (`plugin/dist` is not in git). Unzip its `plugin/dist`
next to `plugin/manifest.json`, then in Figma: Plugins → Development → Import plugin from manifest →
`D:\Project\Personal Dashboard\app\tools\figma-mcp-bridge\plugin\manifest.json`. After an update, close the
plugin and run it again (Ctrl+Alt+P); it should say "WebSocket Connected".
If the plugin was first imported from an older path (before 13 Dec it was `D:\Project\Personal Dashboard\tools\...`),
Figma keeps running that old copy: remove the old "Figma MCP Bridge" development plugin (Plugins → Development →
Manage plugins in development) and import it again from the path above. Needs Node 20 or newer.

Optional: FIGMA_BRIDGE_SCREENSHOT_TIMEOUT_MS (default 45000).

## Updating to a newer upstream version
1. `git clone https://github.com/gethopp/figma-mcp-bridge` and `git switch -c patched v<new>`.
2. `git apply --3way "D:/Project/Personal Dashboard/app/tools/figma-bridge/changes.diff"` (this repo's copy) (fix any conflicts in `server/src/tools.ts`).
3. Server: `cd server && bun install && bunx tsc -p .`, then set `dist/version.js` to
   `export const VERSION = "<new>";` and bundle into one file:
   `npx esbuild dist/index.js --bundle --platform=node --format=esm --target=node20 --outfile=figma-bridge.mjs --banner:js="import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);"`
4. Plugin: `cd plugin && bun install && bun run build`; zip `README.md`, `LICENSE.md`, `plugin/manifest.json`
   and `plugin/dist/` as `bridge.zip`.
5. Check: pipe an MCP `initialize` + `tools/list` into `node figma-bridge.mjs` and count the tools.
6. Regenerate `changes.diff` with `git diff v<new> -- server/src/tools.ts`.

## Known limit (upstream)
Image reads and screenshot saves check the workspace by path text only, so a link or junction inside the
workspace could point outside it (saves never overwrite). Fine for a one-person PC; worth raising upstream.

## Undo
Check out the previous `tools/figma-bridge/` and `tools/figma-mcp-bridge/` from git, or use the
unpatched upstream: "command": "npx", "args": ["-y", "@gethopp/figma-mcp-bridge"].
