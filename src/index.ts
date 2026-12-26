#!/usr/bin/env node

import { runServer } from "./runtime.js";

try {
  await runServer({ argv: process.argv, env: process.env });
} catch (error: unknown) {
  console.error("Server error:", error);
  process.exit(1);
}
