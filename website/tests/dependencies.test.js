import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// GHSA-37g9-w4hg-h9qr: ws 8.0.0 to 8.22.x answers pings without bound and can exhaust memory.
test("the locked ws release is not affected by GHSA-37g9-w4hg-h9qr", async () => {
  const lock = JSON.parse(
    await readFile(new URL("../package-lock.json", import.meta.url), "utf8"),
  );
  const versions = Object.entries(lock.packages)
    .filter(([path]) => path === "node_modules/ws" || path.endsWith("/node_modules/ws"))
    .map(([, entry]) => entry.version);
  assert.ok(versions.length > 0, "wrangler's local runtime depends on ws");
  for (const version of versions) {
    const [major, minor] = version.split(".").map(Number);
    assert.ok(
      major > 8 || (major === 8 && minor >= 23),
      `ws ${version} is in the vulnerable range 8.0.0 - 8.22.x`,
    );
  }
});
