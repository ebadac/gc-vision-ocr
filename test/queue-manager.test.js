const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

function withQueueManager(mockRunJob, overrides = {}) {
  const worker = require("../src/main/queue/worker");
  const fileLifecycle = require("../src/main/file/file-lifecycle");
  const originalRunJob = worker.runJob;
  const originalMoveFileToDir = fileLifecycle.moveFileToDir;
  const originalIsPathInsideDir = fileLifecycle.isPathInsideDir;

  worker.runJob = mockRunJob;
  if (overrides.moveFileToDir) {
    fileLifecycle.moveFileToDir = overrides.moveFileToDir;
  }
  if (overrides.isPathInsideDir) {
    fileLifecycle.isPathInsideDir = overrides.isPathInsideDir;
  }

  delete require.cache[require.resolve("../src/main/queue/queue-manager")];
  const { QueueManager } = require("../src/main/queue/queue-manager");

  return {
    QueueManager,
    restore: () => {
      worker.runJob = originalRunJob;
      fileLifecycle.moveFileToDir = originalMoveFileToDir;
      fileLifecycle.isPathInsideDir = originalIsPathInsideDir;
      delete require.cache[require.resolve("../src/main/queue/queue-manager")];
    }
  };
}

test("QueueManager enqueues only supported image files", async () => {
  const { QueueManager, restore } = withQueueManager(async () => ({ outputPath: "/tmp/a.txt" }));

  try {
    const events = [];
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      (type, payload) => {
        events.push({ type, payload });
      }
    );

    queueManager.processNext = async () => {};

    queueManager.enqueueFiles([
      "/tmp/a.png",
      "/tmp/b.jpg",
      "/tmp/c.pdf",
      "/tmp/d.txt",
      "/tmp/e.tiff"
    ]);

    const snapshot = queueManager.getSnapshot();
    assert.equal(snapshot.length, 3);
    assert.equal(
      snapshot.some((item) => item.filePath.endsWith(".pdf")),
      false
    );

    const updatedEvent = events.find((event) => event.type === "queue-updated");
    assert.equal(Boolean(updatedEvent), true);
  } finally {
    restore();
  }
});

test("QueueManager marks job done and emits job-done", async () => {
  const { QueueManager, restore } = withQueueManager(async (job) => ({
    outputPath: `/out/${path.basename(job.filePath)}.txt`,
    movedPath: null,
    fileName: path.basename(job.filePath)
  }));

  try {
    const events = [];
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      (type, payload) => {
        events.push({ type, payload });
      }
    );

    queueManager.enqueueFiles(["/tmp/sample.png"]);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const snapshot = queueManager.getSnapshot();
    assert.equal(snapshot[0].state, "done");
    assert.equal(
      events.some((event) => event.type === "job-done"),
      true
    );
  } finally {
    restore();
  }
});

test("QueueManager can enqueue same file path again after successful completion", async () => {
  const { QueueManager, restore } = withQueueManager(async (job) => ({
    outputPath: `/out/${path.basename(job.filePath)}.txt`,
    movedPath: null,
    fileName: path.basename(job.filePath)
  }));

  try {
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      () => {}
    );

    queueManager.enqueueFiles(["/tmp/repeat.png"]);
    await new Promise((resolve) => setTimeout(resolve, 10));

    queueManager.enqueueFiles(["/tmp/repeat.png"]);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const snapshot = queueManager.getSnapshot();
    assert.equal(snapshot.length, 2);
    assert.equal(
      snapshot.every((item) => item.state === "done"),
      true
    );
  } finally {
    restore();
  }
});

test("QueueManager marks job failed and emits job-failed", async () => {
  const { QueueManager, restore } = withQueueManager(async () => {
    throw new Error("mock failure");
  });

  try {
    const events = [];
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      (type, payload) => {
        events.push({ type, payload });
      }
    );

    queueManager.enqueueFiles(["/tmp/fail.png"]);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const snapshot = queueManager.getSnapshot();
    assert.equal(snapshot[0].state, "failed");
    assert.equal(snapshot[0].error, "mock failure");
    assert.equal(
      events.some((event) => event.type === "job-failed"),
      true
    );
  } finally {
    restore();
  }
});

test("enqueueFromUnprocessedDir reads files and enqueues them", async () => {
  const { QueueManager, restore } = withQueueManager(async () => ({
    outputPath: "/tmp/out.txt",
    movedPath: null,
    fileName: "ok.png"
  }));

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gc-vision-ocr-"));
  const imagePath = path.join(tempDir, "ok.png");
  const textPath = path.join(tempDir, "ignore.txt");
  fs.writeFileSync(imagePath, "x");
  fs.writeFileSync(textPath, "x");

  try {
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: tempDir, processedDir: "" }),
      () => {}
    );

    queueManager.enqueueFromUnprocessedDir();
    await new Promise((resolve) => setTimeout(resolve, 10));

    const snapshot = queueManager.getSnapshot();
    assert.equal(snapshot.length, 1);
    assert.equal(snapshot[0].filePath, imagePath);
  } finally {
    restore();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("enqueueFromUnprocessedDir returns early when directory is missing", () => {
  const { QueueManager, restore } = withQueueManager(async () => ({ outputPath: "/tmp/out.txt" }));

  try {
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "/tmp/not-found-path", processedDir: "" }),
      () => {}
    );

    queueManager.enqueueFromUnprocessedDir();
    assert.equal(queueManager.getSnapshot().length, 0);
  } finally {
    restore();
  }
});

test("enqueueFromUnprocessedDir skips files that fail stat", () => {
  const { QueueManager, restore } = withQueueManager(async () => ({ outputPath: "/tmp/out.txt" }));
  const originalStatSync = fs.statSync;

  try {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gc-vision-ocr-stat-"));
    const imagePath = path.join(tempDir, "ok.png");
    fs.writeFileSync(imagePath, "x");

    fs.statSync = (targetPath) => {
      if (targetPath === imagePath) {
        throw new Error("mock stat error");
      }
      return originalStatSync(targetPath);
    };

    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: tempDir, processedDir: "" }),
      () => {}
    );

    queueManager.enqueueFromUnprocessedDir();
    assert.equal(queueManager.getSnapshot().length, 0);

    fs.rmSync(tempDir, { recursive: true, force: true });
  } finally {
    fs.statSync = originalStatSync;
    restore();
  }
});

test("startAutoQueue is idempotent and stopAutoQueue is safe", () => {
  const { QueueManager, restore } = withQueueManager(async () => ({ outputPath: "/tmp/out.txt" }));

  try {
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      () => {}
    );

    queueManager.startAutoQueue(1000);
    const firstInterval = queueManager.unprocessedScanInterval;
    queueManager.startAutoQueue(1000);
    const secondInterval = queueManager.unprocessedScanInterval;

    assert.equal(Boolean(firstInterval), true);
    assert.equal(firstInterval, secondInterval);

    queueManager.stopAutoQueue();
    assert.equal(queueManager.unprocessedScanInterval, null);

    queueManager.stopAutoQueue();
    assert.equal(queueManager.unprocessedScanInterval, null);
  } finally {
    restore();
  }
});

test("processNext returns when already processing or queue is empty", async () => {
  const { QueueManager, restore } = withQueueManager(async () => ({ outputPath: "/tmp/out.txt" }));

  try {
    const queueManager = new QueueManager(
      () => ({ outputDir: "/tmp", unprocessedDir: "", processedDir: "" }),
      () => {}
    );

    queueManager.isProcessing = true;
    await queueManager.processNext();
    queueManager.isProcessing = false;

    await queueManager.processNext();
    assert.equal(queueManager.getSnapshot().length, 0);
  } finally {
    restore();
  }
});

test("failed job moves unprocessed file to failedDir and keeps OCR error", async () => {
  let moved = false;
  const { QueueManager, restore } = withQueueManager(
    async () => {
      throw new Error("ocr failure");
    },
    {
      isPathInsideDir: () => true,
      moveFileToDir: () => {
        moved = true;
        throw new Error("move failed");
      }
    }
  );

  try {
    const queueManager = new QueueManager(
      () => ({
        outputDir: "/tmp",
        unprocessedDir: "/tmp/in",
        failedDir: "/tmp/failed",
        processedDir: ""
      }),
      () => {}
    );

    queueManager.enqueueFiles(["/tmp/in/fail.png"]);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const snapshot = queueManager.getSnapshot();
    assert.equal(moved, true);
    assert.equal(snapshot[0].state, "failed");
    assert.equal(snapshot[0].error, "ocr failure");
  } finally {
    restore();
  }
});
