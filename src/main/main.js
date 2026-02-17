const path = require("path");
const { app, BrowserWindow } = require("electron");
const { buildAppMenu } = require("./menu");
const { registerIpc } = require("./ipc");
const { QueueManager } = require("./queue/queue-manager");
const { readConfig, writeConfig } = require("./config/config-store");
const { WINDOW_OPTIONS } = require("./window-options");

let mainWindow;
let config = readConfig();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WINDOW_OPTIONS.width,
    height: WINDOW_OPTIONS.height,
    minWidth: WINDOW_OPTIONS.minWidth,
    minHeight: WINDOW_OPTIONS.minHeight,
    title: "GC Vision OCR",
    webPreferences: {
      preload: path.join(__dirname, "..", "preload", "index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
}

const queueManager = new QueueManager(
  () => config,
  (type, payload) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(`queue:${type}`, payload);
    }
  }
);

app.whenReady().then(() => {
  createWindow();
  buildAppMenu();

  registerIpc({
    mainWindow,
    queueManager,
    readConfig: () => config,
    writeConfig: (nextConfig) => {
      config = writeConfig(nextConfig);
      return config;
    }
  });

  queueManager.enqueueFromUnprocessedDir();
  queueManager.startAutoQueue();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("before-quit", () => {
  queueManager.stopAutoQueue();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
