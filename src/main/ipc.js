const { ipcMain, dialog, shell } = require("electron");
const { validateConfigPayload, validateFilePathList } = require("./ipc/validators");
const { validateVisionConnection } = require("./vision/connection-check");

const OPEN_FILE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "tif", "tiff"];

function registerIpc({ mainWindow, queueManager, readConfig, writeConfig }) {
  ipcMain.handle("config:get", () => {
    return readConfig();
  });

  ipcMain.handle("config:set", (_event, nextConfig) => {
    const validated = validateConfigPayload(nextConfig);
    const saved = writeConfig(validated);
    queueManager.enqueueFromUnprocessedDir();
    return saved;
  });

  ipcMain.handle("dialog:pick-directory", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openDirectory", "createDirectory"]
    });

    return result.canceled ? "" : result.filePaths[0];
  });

  ipcMain.handle("dialog:pick-credential", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openFile"],
      filters: [{ name: "JSON", extensions: ["json"] }]
    });

    return result.canceled ? "" : result.filePaths[0];
  });

  ipcMain.handle("dialog:open-files", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openFile", "multiSelections"],
      filters: [
        {
          name: "Image Files",
          extensions: OPEN_FILE_EXTENSIONS
        }
      ]
    });

    return result.canceled ? [] : result.filePaths;
  });

  ipcMain.handle("directory:open-in-finder", async (_event, dirPath) => {
    return openDirectoryInFinder(shell, dirPath);
  });

  ipcMain.handle("vision:check-connection", async () => {
    return validateVisionConnection(readConfig());
  });

  ipcMain.handle("queue:add-files", (_event, filePaths) => {
    const validated = validateFilePathList(filePaths);
    queueManager.enqueueFiles(validated, "dropzone");
    return queueManager.getSnapshot();
  });

  ipcMain.handle("queue:get", () => {
    return queueManager.getSnapshot();
  });
}

module.exports = {
  OPEN_FILE_EXTENSIONS,
  openDirectoryInFinder,
  registerIpc
};

async function openDirectoryInFinder(shellApi, dirPath) {
  if (!dirPath || typeof dirPath !== "string" || dirPath.trim().length === 0) {
    return {
      ok: false,
      error: "Directory path is empty."
    };
  }

  const error = await shellApi.openPath(dirPath);
  if (error) {
    return {
      ok: false,
      error
    };
  }

  return {
    ok: true,
    error: ""
  };
}
