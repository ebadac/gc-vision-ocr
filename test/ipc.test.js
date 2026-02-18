const test = require("node:test");
const assert = require("node:assert/strict");

const { OPEN_FILE_EXTENSIONS } = require("../src/main/ipc");

test("open file extensions are image-only", () => {
  assert.deepEqual(OPEN_FILE_EXTENSIONS, ["png", "jpg", "jpeg", "webp", "tif", "tiff"]);
  assert.equal(OPEN_FILE_EXTENSIONS.includes("pdf"), false);
});
