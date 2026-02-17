const path = require("path");
const { processFile } = require("../ocr/ocr-service");
const { writeOutputText, moveFileToDir, isPathInsideDir } = require("../file/file-lifecycle");

function createRunJob({
  ocrProcessFile = processFile,
  writeOutputText: writeOutputTextFn = writeOutputText,
  moveFileToDir: moveFileToDirFn = moveFileToDir
} = {}) {
  return async function runJob(job, config) {
    const result = await ocrProcessFile(job.filePath, config);

    const outputPath = writeOutputTextFn(config.outputDir, job.filePath, result.text);

    let movedPath = null;
    if (isPathInsideDir(job.filePath, config.unprocessedDir)) {
      movedPath = moveFileToDirFn(job.filePath, config.processedDir);
    }

    return {
      outputPath,
      movedPath,
      fileName: path.basename(job.filePath)
    };
  };
}

const runJob = createRunJob();

module.exports = {
  createRunJob,
  runJob
};
