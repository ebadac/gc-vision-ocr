const test = require("node:test");
const assert = require("node:assert/strict");

const { WINDOW_OPTIONS } = require("../src/main/window-options");

test("window minimum size allows narrower widths than legacy layout", () => {
  assert.equal(typeof WINDOW_OPTIONS.minWidth, "number");
  assert.equal(typeof WINDOW_OPTIONS.minHeight, "number");
  assert.equal(WINDOW_OPTIONS.minWidth <= 640, true);
  assert.equal(WINDOW_OPTIONS.minHeight <= 560, true);
});
