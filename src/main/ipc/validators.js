function ensureObject(value, message) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(message);
  }
}

function ensureString(value, fieldName) {
  if (typeof value !== "string") {
    throw new Error(`${fieldName} must be a string.`);
  }
}

function validateConfigPayload(payload) {
  ensureObject(payload, "Invalid config payload.");

  const fields = ["unprocessedDir", "processedDir", "outputDir", "failedDir", "credentialJsonPath"];
  for (const field of fields) {
    ensureString(payload[field] ?? "", field);
  }

  return {
    unprocessedDir: payload.unprocessedDir || "",
    processedDir: payload.processedDir || "",
    outputDir: payload.outputDir || "",
    failedDir: payload.failedDir || "",
    credentialJsonPath: payload.credentialJsonPath || ""
  };
}

function validateFilePathList(payload) {
  if (!Array.isArray(payload)) {
    throw new Error("File path list must be an array.");
  }

  const cleaned = payload.filter((value) => typeof value === "string" && value.trim().length > 0);

  if (cleaned.length !== payload.length) {
    throw new Error("All file paths must be non-empty strings.");
  }

  return cleaned;
}

module.exports = {
  validateConfigPayload,
  validateFilePathList
};
