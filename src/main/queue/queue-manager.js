const fs = require("fs");
const path = require("path");
const { runJob } = require("./worker");
const { isSupported } = require("../ocr/ocr-service");
const { moveFileToDir, isPathInsideDir } = require("../file/file-lifecycle");

class QueueManager {
  constructor(getConfig, onEvent) {
    this.getConfig = getConfig;
    this.onEvent = onEvent;
    this.items = [];
    this.isProcessing = false;
    this.queuedOrCompletedFilePaths = new Set();
    this.unprocessedScanInterval = null;
  }

  pathKey(filePath) {
    return path.resolve(filePath);
  }

  getSnapshot() {
    return this.items.map((item) => ({ ...item }));
  }

  enqueueFiles(filePaths, source = "manual") {
    const nextItems = filePaths
      .filter((filePath) => Boolean(filePath))
      .filter((filePath) => !this.queuedOrCompletedFilePaths.has(this.pathKey(filePath)))
      .filter((filePath) => isSupported(path.extname(filePath).toLowerCase()))
      .map((filePath) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        filePath,
        source,
        state: "queued",
        startedAt: null,
        finishedAt: null,
        error: ""
      }));

    nextItems.forEach((item) => {
      this.queuedOrCompletedFilePaths.add(this.pathKey(item.filePath));
    });

    this.items.push(...nextItems);
    this.emit("queue-updated", this.getSnapshot());
    this.processNext();
  }

  enqueueFromUnprocessedDir() {
    const config = this.getConfig();

    if (!config.unprocessedDir || !fs.existsSync(config.unprocessedDir)) {
      return;
    }

    const files = fs
      .readdirSync(config.unprocessedDir)
      .map((name) => path.join(config.unprocessedDir, name))
      .filter((filePath) => {
        try {
          return fs.statSync(filePath).isFile();
        } catch {
          return false;
        }
      });

    this.enqueueFiles(files, "unprocessedDir");
  }

  startAutoQueue(intervalMs = 5000) {
    if (this.unprocessedScanInterval) {
      return;
    }

    this.unprocessedScanInterval = setInterval(() => {
      this.enqueueFromUnprocessedDir();
    }, intervalMs);
  }

  stopAutoQueue() {
    if (!this.unprocessedScanInterval) {
      return;
    }

    clearInterval(this.unprocessedScanInterval);
    this.unprocessedScanInterval = null;
  }

  async processNext() {
    if (this.isProcessing) {
      return;
    }

    const nextItem = this.items.find((item) => item.state === "queued");
    if (!nextItem) {
      return;
    }

    this.isProcessing = true;
    nextItem.state = "processing";
    nextItem.startedAt = new Date().toISOString();
    this.emit("queue-updated", this.getSnapshot());

    try {
      const result = await runJob(nextItem, this.getConfig());
      nextItem.state = "done";
      nextItem.finishedAt = new Date().toISOString();
      this.queuedOrCompletedFilePaths.delete(this.pathKey(nextItem.filePath));
      this.emit("job-done", { id: nextItem.id, ...result });
    } catch (error) {
      const config = this.getConfig();
      if (isPathInsideDir(nextItem.filePath, config.unprocessedDir) && config.failedDir) {
        try {
          moveFileToDir(nextItem.filePath, config.failedDir);
          this.queuedOrCompletedFilePaths.delete(this.pathKey(nextItem.filePath));
        } catch {
          // Keep original OCR error as the primary failure reason.
        }
      }

      nextItem.state = "failed";
      nextItem.finishedAt = new Date().toISOString();
      nextItem.error = error.message;
      this.emit("job-failed", { id: nextItem.id, error: error.message });
    } finally {
      this.isProcessing = false;
      this.emit("queue-updated", this.getSnapshot());
      this.processNext();
    }
  }

  emit(type, payload) {
    if (typeof this.onEvent === "function") {
      this.onEvent(type, payload);
    }
  }
}

module.exports = {
  QueueManager
};
