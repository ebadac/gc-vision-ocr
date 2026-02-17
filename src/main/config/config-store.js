const fs = require("fs");
const path = require("path");
const { app } = require("electron");

const DEFAULT_CONFIG = {
  unprocessedDir: "",
  processedDir: "",
  outputDir: "",
  failedDir: "",
  credentialJsonPath: ""
};

function getConfigPath() {
  return path.join(app.getPath("userData"), "config.json");
}

function readConfig() {
  const configPath = getConfigPath();

  if (!fs.existsSync(configPath)) {
    return { ...DEFAULT_CONFIG };
  }

  try {
    const file = fs.readFileSync(configPath, "utf-8");
    const parsed = JSON.parse(file);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function writeConfig(nextConfig) {
  const configPath = getConfigPath();
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(nextConfig, null, 2), "utf-8");
  return nextConfig;
}

module.exports = {
  DEFAULT_CONFIG,
  readConfig,
  writeConfig
};
