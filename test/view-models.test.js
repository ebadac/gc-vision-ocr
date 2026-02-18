const test = require("node:test");
const assert = require("node:assert/strict");

test("getQueueDisplayItems returns newest items first", async () => {
  const { getQueueDisplayItems } = await import("../src/renderer/view-models.mjs");
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];

  const display = getQueueDisplayItems(items);
  assert.deepEqual(
    display.map((item) => item.id),
    ["c", "b", "a"]
  );
  assert.deepEqual(
    items.map((item) => item.id),
    ["a", "b", "c"]
  );
});

test("shouldAutoHideConnectionBanner returns true only for success", async () => {
  const { shouldAutoHideConnectionBanner } = await import("../src/renderer/view-models.mjs");

  assert.equal(shouldAutoHideConnectionBanner({ ok: true, message: "ok" }), true);
  assert.equal(shouldAutoHideConnectionBanner({ ok: false, message: "error" }), false);
  assert.equal(shouldAutoHideConnectionBanner(null), false);
});
