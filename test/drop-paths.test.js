const test = require("node:test");
const assert = require("node:assert/strict");

test("extractDroppedFilePaths prefers file.path when available", async () => {
  const { extractDroppedFilePaths } = await import("../src/renderer/drop-paths.mjs");
  const dataTransfer = {
    files: [{ path: "/tmp/a.png" }, { path: "/tmp/b.jpg" }],
    getData: () => ""
  };

  const result = extractDroppedFilePaths(dataTransfer);
  assert.deepEqual(result, ["/tmp/a.png", "/tmp/b.jpg"]);
});

test("extractDroppedFilePaths uses resolver when file.path is empty", async () => {
  const { extractDroppedFilePaths } = await import("../src/renderer/drop-paths.mjs");
  const dataTransfer = {
    files: [
      { name: "a.png", path: "" },
      { name: "b.jpg", path: "" }
    ],
    getData: () => ""
  };

  const result = extractDroppedFilePaths(dataTransfer, (file) => `/tmp/${file.name}`);
  assert.deepEqual(result, ["/tmp/a.png", "/tmp/b.jpg"]);
});

test("extractDroppedFilePaths falls back to text/uri-list", async () => {
  const { extractDroppedFilePaths } = await import("../src/renderer/drop-paths.mjs");
  const dataTransfer = {
    files: [{ path: "" }],
    getData: (type) =>
      type === "text/uri-list"
        ? "file:///Users/test/input%20file.png\n#comment\nfile:///Users/test/b.jpg"
        : ""
  };

  const result = extractDroppedFilePaths(dataTransfer);
  assert.deepEqual(result, ["/Users/test/input file.png", "/Users/test/b.jpg"]);
});

test("extractDroppedFilePaths falls back to plain absolute paths", async () => {
  const { extractDroppedFilePaths } = await import("../src/renderer/drop-paths.mjs");
  const dataTransfer = {
    files: [],
    getData: (type) => (type === "text/plain" ? "/Users/test/c.webp\nrelative/path" : "")
  };

  const result = extractDroppedFilePaths(dataTransfer);
  assert.deepEqual(result, ["/Users/test/c.webp"]);
});

test("fileUriToPath returns empty on invalid uri", async () => {
  const { fileUriToPath } = await import("../src/renderer/drop-paths.mjs");
  assert.equal(fileUriToPath("https://example.com/a.png"), "");
  assert.equal(fileUriToPath("file://%"), "");
});
