const test = require("node:test");
const assert = require("node:assert/strict");

const { createRunJob } = require("../src/main/queue/worker");

test("runJob passes config to OCR service and returns metadata", async () => {
  const seen = {
    ocrConfig: null,
    writeArgs: null,
    moveArgs: null
  };

  const runJob = createRunJob({
    ocrProcessFile: async (_filePath, config) => {
      seen.ocrConfig = config;
      return { text: "mocked text" };
    },
    writeOutputText: (outputDir, sourcePath, text) => {
      seen.writeArgs = { outputDir, sourcePath, text };
      return "/output/file.txt";
    },
    moveFileToDir: (sourcePath, targetDir) => {
      seen.moveArgs = { sourcePath, targetDir };
      return "/processed/file.png";
    }
  });

  const config = {
    unprocessedDir: "/input",
    processedDir: "/processed",
    outputDir: "/output",
    credentialJsonPath: "/cred.json"
  };

  const result = await runJob({ filePath: "/input/file.png" }, config);

  assert.equal(seen.ocrConfig, config);
  assert.deepEqual(seen.writeArgs, {
    outputDir: "/output",
    sourcePath: "/input/file.png",
    text: "mocked text"
  });
  assert.deepEqual(seen.moveArgs, {
    sourcePath: "/input/file.png",
    targetDir: "/processed"
  });
  assert.equal(result.outputPath, "/output/file.txt");
  assert.equal(result.movedPath, "/processed/file.png");
  assert.equal(result.fileName, "file.png");
});
