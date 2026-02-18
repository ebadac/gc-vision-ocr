const test = require("node:test");
const assert = require("node:assert/strict");

const { validateVisionConnection } = require("../src/main/vision/connection-check");

test("returns config error when credential path is empty", async () => {
  const result = await validateVisionConnection({
    credentialJsonPath: ""
  });

  assert.equal(result.ok, false);
  assert.equal(result.code, "CREDENTIAL_PATH_MISSING");
});

test("returns config error when credential file does not exist", async () => {
  const result = await validateVisionConnection(
    { credentialJsonPath: "/tmp/missing.json" },
    {
      fsDeps: {
        existsSync: () => false
      }
    }
  );

  assert.equal(result.ok, false);
  assert.equal(result.code, "CREDENTIAL_FILE_MISSING");
});

test("returns auth error when vision client initialization fails", async () => {
  const result = await validateVisionConnection(
    { credentialJsonPath: "/tmp/cred.json" },
    {
      fsDeps: {
        existsSync: () => true
      },
      createVisionClient: () => {
        throw new Error("bad credential");
      }
    }
  );

  assert.equal(result.ok, false);
  assert.equal(result.code, "VISION_CLIENT_INIT_FAILED");
});

test("returns api error when lightweight detection call fails", async () => {
  const result = await validateVisionConnection(
    { credentialJsonPath: "/tmp/cred.json" },
    {
      fsDeps: {
        existsSync: () => true
      },
      createVisionClient: () => ({
        async documentTextDetection() {
          throw new Error("api disabled");
        }
      })
    }
  );

  assert.equal(result.ok, false);
  assert.equal(result.code, "VISION_API_UNAVAILABLE");
});

test("returns success when lightweight detection call succeeds", async () => {
  const result = await validateVisionConnection(
    { credentialJsonPath: "/tmp/cred.json" },
    {
      fsDeps: {
        existsSync: () => true
      },
      createVisionClient: () => ({
        async documentTextDetection() {
          return [{}];
        }
      })
    }
  );

  assert.deepEqual(result, {
    ok: true,
    code: "OK",
    message: "Vision API connection is available."
  });
});
