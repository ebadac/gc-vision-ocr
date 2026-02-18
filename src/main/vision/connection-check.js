const fs = require("fs");

const ONE_BY_ONE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7ZfU8AAAAASUVORK5CYII=";

async function validateVisionConnection(config, deps = {}) {
  const fsDeps = deps.fsDeps || fs;
  const createVisionClient = deps.createVisionClient || defaultCreateVisionClient;

  if (!config?.credentialJsonPath || config.credentialJsonPath.trim().length === 0) {
    return {
      ok: false,
      code: "CREDENTIAL_PATH_MISSING",
      message: "Credential JSON path is not configured."
    };
  }

  if (!fsDeps.existsSync(config.credentialJsonPath)) {
    return {
      ok: false,
      code: "CREDENTIAL_FILE_MISSING",
      message: "Credential JSON file does not exist."
    };
  }

  let client;
  try {
    client = createVisionClient(config.credentialJsonPath);
  } catch (error) {
    return {
      ok: false,
      code: "VISION_CLIENT_INIT_FAILED",
      message: `Could not initialize Vision client: ${error.message}`
    };
  }

  try {
    await client.documentTextDetection({
      image: {
        content: Buffer.from(ONE_BY_ONE_PNG_BASE64, "base64")
      }
    });

    return {
      ok: true,
      code: "OK",
      message: "Vision API connection is available."
    };
  } catch (error) {
    return {
      ok: false,
      code: "VISION_API_UNAVAILABLE",
      message: `Vision API check failed: ${error.message}`
    };
  }
}

function defaultCreateVisionClient(credentialJsonPath) {
  const vision = require("@google-cloud/vision");
  return new vision.ImageAnnotatorClient({
    keyFilename: credentialJsonPath
  });
}

module.exports = {
  validateVisionConnection
};
