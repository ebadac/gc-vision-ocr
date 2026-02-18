const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { writeOutputText } = require("../src/main/file/file-lifecycle");

test("writeOutputText includes timestamp suffix in output filename", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gc-vision-output-"));

  try {
    const outputPath = writeOutputText(tempDir, "/tmp/sample image.png", "hello", {
      now: () => new Date("2026-02-18T12:34:56Z")
    });

    assert.match(path.basename(outputPath), /^sample image-\d{8}-\d{6}\.txt$/);
    assert.equal(fs.readFileSync(outputPath, "utf-8"), "hello");
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("writeOutputText avoids overwrite by adding numeric suffix on collision", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gc-vision-output-collision-"));
  const fixedNow = () => new Date("2026-02-18T12:34:56Z");

  try {
    const firstPath = writeOutputText(tempDir, "/tmp/dup.png", "first", { now: fixedNow });
    const secondPath = writeOutputText(tempDir, "/tmp/dup.png", "second", { now: fixedNow });

    assert.notEqual(firstPath, secondPath);
    assert.match(path.basename(firstPath), /^dup-\d{8}-\d{6}\.txt$/);
    assert.match(path.basename(secondPath), /^dup-\d{8}-\d{6}-1\.txt$/);
    assert.equal(fs.readFileSync(firstPath, "utf-8"), "first");
    assert.equal(fs.readFileSync(secondPath, "utf-8"), "second");
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
