const fs = require("fs");
const path = require("path");

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff"]);

function isSupported(extension) {
  return IMAGE_EXTENSIONS.has(extension);
}

function createOcrService({
  visionClient,
  createVisionClient = defaultCreateVisionClient,
  fsDeps = {
    existsSync: fs.existsSync,
    readFileSync: fs.readFileSync
  }
} = {}) {
  let cachedVisionClient = null;
  let cachedCredentialPath = "";

  async function processFile(filePath, config = {}) {
    const extension = path.extname(filePath).toLowerCase();
    if (!isSupported(extension)) {
      throw new Error(`Unsupported file type: ${extension || "unknown"}`);
    }

    validateCredentials(config, fsDeps);

    return processImageFile(filePath, config);
  }

  async function processImageFile(filePath, config) {
    const client = getVisionClient(config);
    const fileBuffer = fsDeps.readFileSync(filePath);
    const [response] = await client.documentTextDetection({
      image: { content: fileBuffer }
    });

    const text =
      response?.fullTextAnnotation?.text ??
      response?.textAnnotations?.find((entry) => entry?.description)?.description ??
      "";

    return { text };
  }

  function getVisionClient(config) {
    if (visionClient) {
      return visionClient;
    }

    const credentialPath = config?.credentialJsonPath || "";
    if (!cachedVisionClient || cachedCredentialPath !== credentialPath) {
      cachedVisionClient = createVisionClient(credentialPath);
      cachedCredentialPath = credentialPath;
    }

    return cachedVisionClient;
  }

  return {
    processFile
  };
}

function validateCredentials(config, fsDeps) {
  if (!config.credentialJsonPath) {
    throw new Error("Credential JSON path is required.");
  }

  if (!fsDeps.existsSync(config.credentialJsonPath)) {
    throw new Error(`Credential JSON file does not exist: ${config.credentialJsonPath}`);
  }
}

const defaultService = createOcrService();

async function processFile(filePath, config) {
  return defaultService.processFile(filePath, config);
}

module.exports = {
  createOcrService,
  processFile,
  isSupported
};

/* c8 ignore start */
function defaultCreateVisionClient(credentialJsonPath) {
  const vision = require("@google-cloud/vision");
  return new vision.ImageAnnotatorClient({
    keyFilename: credentialJsonPath
  });
}
/* c8 ignore stop */
