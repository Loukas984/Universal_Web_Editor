// Electron entrypoint (CommonJS wrapper)
const path = require("node:path");
const { app } = require("electron");

// Ensure dist exists in production builds
require(path.join(__dirname, "dist/main/main.cjs"));
