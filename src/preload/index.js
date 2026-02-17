const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("appApi", {
  getConfig: () => ipcRenderer.invoke("config:get"),
  setConfig: (nextConfig) => ipcRenderer.invoke("config:set", nextConfig),
  pickDirectory: () => ipcRenderer.invoke("dialog:pick-directory"),
  pickCredential: () => ipcRenderer.invoke("dialog:pick-credential"),
  openFilesDialog: () => ipcRenderer.invoke("dialog:open-files"),
  getPathForFile: (file) => {
    if (!file) {
      return "";
    }

    try {
      return webUtils.getPathForFile(file);
    } catch {
      return "";
    }
  },
  openDirectoryInFinder: (dirPath) => ipcRenderer.invoke("directory:open-in-finder", dirPath),
  checkVisionConnection: () => ipcRenderer.invoke("vision:check-connection"),
  addFilesToQueue: (filePaths) => ipcRenderer.invoke("queue:add-files", filePaths),
  getQueue: () => ipcRenderer.invoke("queue:get"),
  onQueueUpdated: (listener) =>
    ipcRenderer.on("queue:queue-updated", (_event, payload) => listener(payload)),
  onJobDone: (listener) => ipcRenderer.on("queue:job-done", (_event, payload) => listener(payload)),
  onJobFailed: (listener) =>
    ipcRenderer.on("queue:job-failed", (_event, payload) => listener(payload))
});
