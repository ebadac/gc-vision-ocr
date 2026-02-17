const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  if (!dirPath) return;
  fs.mkdirSync(dirPath, { recursive: true });
}

function outputTextPath(outputDir, sourcePath) {
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  return path.join(outputDir, `${baseName}.txt`);
}

function writeOutputText(outputDir, sourcePath, text) {
  ensureDir(outputDir);
  const targetPath = outputTextPath(outputDir, sourcePath);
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
  writeOutputText,
  moveFileToDir,
  isPathInsideDir
};
