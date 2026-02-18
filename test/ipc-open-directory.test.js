const test = require("node:test");
const assert = require("node:assert/strict");

const { openDirectoryInFinder } = require("../src/main/ipc");

test("openDirectoryInFinder returns error for empty path", async () => {
  const result = await openDirectoryInFinder(
    {
      openPath: async () => ""
    },
    ""
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /empty/i);
});

test("openDirectoryInFinder returns ok when shell opens path", async () => {
  let captured = null;
  const result = await openDirectoryInFinder(
    {
      openPath: async (dirPath) => {
        captured = dirPath;
        return "";
      }
    },
    "/tmp/demo"
  );

  assert.equal(captured, "/tmp/demo");
  assert.deepEqual(result, { ok: true, error: "" });
});

test("openDirectoryInFinder returns error when shell fails", async () => {
  const result = await openDirectoryInFinder(
    {
      openPath: async () => "not found"
    },
    "/tmp/demo"
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /not found/i);
});
