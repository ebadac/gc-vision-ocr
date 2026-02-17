const test = require("node:test");
const assert = require("node:assert/strict");

const { createOcrService, processFile, isSupported } = require("../src/main/ocr/ocr-service");

test("isSupported validates image extensions and rejects pdf", () => {
  assert.equal(isSupported(".png"), true);
  assert.equal(isSupported(".jpg"), true);
  assert.equal(isSupported(".pdf"), false);
  assert.equal(isSupported(".txt"), false);
});

test("image OCR returns fullTextAnnotation text", async () => {
  const mockVision = {
    async documentTextDetection() {
      return [
        {
          fullTextAnnotation: {
            text: "hello vision"
          }
        }
      ];
    }
  };

  const service = createOcrService({
    visionClient: mockVision,
    fsDeps: {
      existsSync: () => true,
      readFileSync: () => Buffer.from("fake")
    }
  });

  const result = await service.processFile("/tmp/demo.png", {
    credentialJsonPath: "/tmp/cred.json"
  });

  assert.equal(result.text, "hello vision");
});

test("image OCR falls back to textAnnotations when full text is missing", async () => {
  const mockVision = {
    async documentTextDetection() {
      return [
        {
          textAnnotations: [{ description: "fallback text" }]
        }
      ];
    }
  };

  const service = createOcrService({
    visionClient: mockVision,
    fsDeps: {
      existsSync: () => true,
      readFileSync: () => Buffer.from("fake")
    }
  });

  const result = await service.processFile("/tmp/demo.jpg", {
    credentialJsonPath: "/tmp/cred.json"
  });

  assert.equal(result.text, "fallback text");
});

test("image OCR throws without credential path", async () => {
  const service = createOcrService({
    visionClient: {
      async documentTextDetection() {
        return [{}];
      }
    },
    fsDeps: {
      existsSync: () => false,
      readFileSync: () => Buffer.from("fake")
    }
  });

  await assert.rejects(
    () => service.processFile("/tmp/demo.png", {}),
    /credential json path is required/i
  );
});

test("pdf is rejected as unsupported in this version", async () => {
  const service = createOcrService({
    fsDeps: {
      existsSync: () => true,
      readFileSync: () => Buffer.from("%PDF")
    }
  });

  await assert.rejects(
    () =>
      service.processFile("/tmp/demo.pdf", {
        credentialJsonPath: "/tmp/cred.json"
      }),
    /unsupported file type/i
  );
});

test("credential file path must exist", async () => {
  const service = createOcrService({
    fsDeps: {
      existsSync: () => false,
      readFileSync: () => Buffer.from("")
    }
  });

  await assert.rejects(
    () =>
      service.processFile("/tmp/demo.png", {
        credentialJsonPath: "/tmp/missing.json"
      }),
    /does not exist/i
  );
});

test("default exported processFile validates unsupported extension", async () => {
  await assert.rejects(
    () =>
      processFile("/tmp/file.md", {
        credentialJsonPath: "/tmp/cred.json"
      }),
    /unsupported file type/i
  );
});

test("credential path change reinitializes vision client and surfaces init failure", async () => {
  let createCalls = 0;
  const service = createOcrService({
    createVisionClient: (credentialPath) => {
      createCalls += 1;
      if (credentialPath.includes("invalid")) {
        throw new Error("invalid credential");
      }

      return {
        async documentTextDetection() {
          return [{ fullTextAnnotation: { text: "ok" } }];
        }
      };
    },
    fsDeps: {
      existsSync: () => true,
      readFileSync: () => Buffer.from("fake")
    }
  });

  const first = await service.processFile("/tmp/demo.png", {
    credentialJsonPath: "/tmp/valid.json"
  });
  assert.equal(first.text, "ok");

  await assert.rejects(
    () =>
      service.processFile("/tmp/demo.png", {
        credentialJsonPath: "/tmp/invalid.json"
      }),
    /invalid credential/i
  );

  assert.equal(createCalls, 2);
});
