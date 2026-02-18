export const REQUIRED_CONFIG_FIELDS = [
  "unprocessedDir",
  "processedDir",
  "outputDir",
  "failedDir",
  "credentialJsonPath"
];

export function evaluateConfigReadiness(config = {}) {
  const missingFields = REQUIRED_CONFIG_FIELDS.filter((field) => {
    const value = config[field];
    return typeof value !== "string" || value.trim().length === 0;
  });

  return {
    ready: missingFields.length === 0,
    missingFields
  };
}

export function pickInitialMissingField(missingFields = []) {
  if (missingFields.includes("credentialJsonPath")) {
    return "credentialJsonPath";
  }

  return missingFields[0] || null;
}
