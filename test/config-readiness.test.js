const test = require("node:test");
const assert = require("node:assert/strict");

test("required config fields are defined", async () => {
  const { REQUIRED_CONFIG_FIELDS } = await import("../src/renderer/config-readiness.mjs");
  assert.deepEqual(REQUIRED_CONFIG_FIELDS, [
    "unprocessedDir",
    "processedDir",
    "outputDir",
    "failedDir",
    "credentialJsonPath"
  ]);
});

test("config readiness is true when all required fields are non-empty", async () => {
  const { evaluateConfigReadiness } = await import("../src/renderer/config-readiness.mjs");
  const result = evaluateConfigReadiness({
    unprocessedDir: "/a",
    processedDir: "/b",
    outputDir: "/c",
    failedDir: "/d",
    credentialJsonPath: "/e.json"
  });

  assert.equal(result.ready, true);
  assert.deepEqual(result.missingFields, []);
});

test("config readiness lists missing required fields", async () => {
  const { evaluateConfigReadiness } = await import("../src/renderer/config-readiness.mjs");
  const result = evaluateConfigReadiness({
    unprocessedDir: "",
    processedDir: "/b",
    outputDir: "",
    failedDir: "/d",
    credentialJsonPath: ""
  });

  assert.equal(result.ready, false);
  assert.deepEqual(result.missingFields, ["unprocessedDir", "outputDir", "credentialJsonPath"]);
});

test("pickInitialMissingField prioritizes credential when missing", async () => {
  const { pickInitialMissingField } = await import("../src/renderer/config-readiness.mjs");
  const result = pickInitialMissingField(["unprocessedDir", "credentialJsonPath", "outputDir"]);
  assert.equal(result, "credentialJsonPath");
});

test("pickInitialMissingField falls back to first missing field", async () => {
  const { pickInitialMissingField } = await import("../src/renderer/config-readiness.mjs");
  const result = pickInitialMissingField(["unprocessedDir", "outputDir"]);
  assert.equal(result, "unprocessedDir");
});
