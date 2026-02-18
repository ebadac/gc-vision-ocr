const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  if (!dirPath) return;
  fs.mkdirSync(dirPath, { recursive: true });
}

function formatOutputTimestamp(date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  const second = String(date.getSeconds()).padStart(2, "0");
  return `${year}${month}${day}-${hour}${minute}${second}`;
}

function outputTextPath(outputDir, sourcePath, date = new Date()) {
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const timestamp = formatOutputTimestamp(date);
  return path.join(outputDir, `${baseName}-${timestamp}.txt`);
}

function writeOutputText(outputDir, sourcePath, text, deps = {}) {
  ensureDir(outputDir);
  const now = typeof deps.now === "function" ? deps.now() : new Date();
  const baseTargetPath = outputTextPath(outputDir, sourcePath, now);
  const targetPath = createUniqueTargetPath(outputDir, path.basename(baseTargetPath));
  fs.writeFileSync(targetPath, text, "utf-8");
  return targetPath;
}

function createUniqueTargetPath(targetDir, fileName) {
  const parsed = path.parse(fileName);
  let candidate = path.join(targetDir, fileName);
  let index = 1;

  while (fs.existsSync(candidate)) {
    candidate = path.join(targetDir, `${parsed.name}-${index}${parsed.ext}`);
    index += 1;
  }

  return candidate;
}

function moveFileToDir(sourcePath, targetDir) {
  if (!targetDir) return null;
  ensureDir(targetDir);
  const destination = createUniqueTargetPath(targetDir, path.basename(sourcePath));
  fs.renameSync(sourcePath, destination);
  return destination;
}

function isPathInsideDir(filePath, dirPath) {
  if (!filePath || !dirPath) {
    return false;
  }

  const normalizedFilePath = path.resolve(filePath);
  const normalizedDirPath = path.resolve(dirPath);
  const relativePath = path.relative(normalizedDirPath, normalizedFilePath);

  return relativePath === "" || (!relativePath.startsWith("..") && !path.isAbsolute(relativePath));
}

module.exports = {
  formatOutputTimestamp,
  outputTextPath,
  writeOutputText,
  moveFileToDir,
  isPathInsideDir
};
