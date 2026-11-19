# Figma MCP Bridge, patched (based on @gethopp/figma-mcp-bridge v0.0.27)

Same bridge and same Figma plugin as before. Only the server part changed:

1. Screenshots come back as real images (no more huge base64 text).
2. A screenshot that stalls gives up after 45 s with a clear message instead of hanging.
   Cause of stalls: Figma pauses rendering while its window is minimized or covered.
3. Files are read/saved inside FIGMA_BRIDGE_WORKSPACE (this project folder) instead of C:\Windows.

## Use it (Claude desktop app)
Settings → Developer → Edit Config, replace the "figma-bridge" entry with:

    "figma-bridge": {
      "command": "node",
      "args": ["D:/Project/Personal Dashboard/tools/figma-bridge/figma-bridge.mjs"],
      "env": {
        "FIGMA_BRIDGE_ENABLE_RUN_SCRIPT": "1",
        "FIGMA_BRIDGE_WORKSPACE": "D:/Project/Personal Dashboard"
      }
    }

Save, quit the Claude app fully (tray icon → Quit), open it again.
The Figma plugin stays the same: just run it again in Figma.

Optional: FIGMA_BRIDGE_SCREENSHOT_TIMEOUT_MS (default 45000).

## Undo
Put the old entry back:  "command": "npx", "args": ["-y", "@gethopp/figma-mcp-bridge"]
(keep the FIGMA_BRIDGE_ENABLE_RUN_SCRIPT env line you had).

changes.diff = the exact code changes (can be sent upstream to gethopp or to your friend).
