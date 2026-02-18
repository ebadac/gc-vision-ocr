import { evaluateConfigReadiness, pickInitialMissingField } from "./config-readiness.mjs";
import { extractDroppedFilePaths } from "./drop-paths.mjs";
import {
  CONNECTION_SUCCESS_AUTO_HIDE_MS,
  getQueueDisplayItems,
  shouldAutoHideConnectionBanner
} from "./view-models.mjs";

const elements = {
  workspaceTab: document.getElementById("tab-workspace"),
  settingsTab: document.getElementById("tab-settings"),
  connectionBanner: document.getElementById("connection-banner"),
  workspaceView: document.getElementById("workspace-view"),
  settingsView: document.getElementById("settings-view"),
  dropzone: document.getElementById("dropzone"),
  openFilesButton: document.getElementById("open-files-button"),
  goSettingsButton: document.getElementById("go-settings-button"),
  goWorkspaceButton: document.getElementById("go-workspace-button"),
  testConnectionButton: document.getElementById("test-connection-button"),
  queueBody: document.getElementById("queue-body"),
  refreshQueueButton: document.getElementById("refresh-queue"),
  saveSettingsButton: document.getElementById("save-settings"),
  pickCredentialButton: document.getElementById("pickCredential"),
  logList: document.getElementById("log-list"),
  unprocessedDir: document.getElementById("unprocessedDir"),
  processedDir: document.getElementById("processedDir"),
  outputDir: document.getElementById("outputDir"),
  failedDir: document.getElementById("failedDir"),
  credentialJsonPath: document.getElementById("credentialJsonPath")
};

const state = {
  queue: [],
  connectionBannerTimer: null
};

function appendLog(message) {
  if (!elements.logList) return;
  const item = document.createElement("li");
  item.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  elements.logList.prepend(item);
}

function switchTab(target) {
  const isWorkspace = target === "workspace";
  elements.workspaceTab.classList.toggle("active", isWorkspace);
  elements.settingsTab.classList.toggle("active", !isWorkspace);
  elements.workspaceView.classList.toggle("hidden", !isWorkspace);
  elements.settingsView.classList.toggle("hidden", isWorkspace);
}

function showConnectionStatus(result) {
  if (!elements.connectionBanner) {
    return;
  }

  if (state.connectionBannerTimer) {
    clearTimeout(state.connectionBannerTimer);
    state.connectionBannerTimer = null;
  }

  elements.connectionBanner.classList.remove("hidden", "is-error");
  elements.connectionBanner.textContent = result.message;

  if (shouldAutoHideConnectionBanner(result)) {
    state.connectionBannerTimer = setTimeout(() => {
      elements.connectionBanner.classList.add("hidden");
      state.connectionBannerTimer = null;
    }, CONNECTION_SUCCESS_AUTO_HIDE_MS);
  } else {
    elements.connectionBanner.classList.add("is-error");
  }
}

function formatConfigFieldLabel(field) {
  return field.replace(/([A-Z])/g, " $1").replace(/^./, (value) => value.toUpperCase());
}

function buildMissingConfigMessage(missingFields) {
  const labels = missingFields.map(formatConfigFieldLabel).join(", ");
  return `Please complete required settings: ${labels}`;
}

function focusInitialMissingField(missingFields) {
  const fieldId = pickInitialMissingField(missingFields);
  const target = fieldId ? elements[fieldId] : null;
  if (!target || typeof target.focus !== "function") {
    return;
  }

  requestAnimationFrame(() => {
    target.focus();
  });
}

function formatStatus(status) {
  return `<span class="status-pill status-${status}">${status}</span>`;
}

function renderQueue(items) {
  state.queue = items;
  elements.queueBody.innerHTML = getQueueDisplayItems(items)
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(item.filePath)}</td>
        <td>${formatStatus(item.state)}</td>
        <td>${escapeHtml(item.outputPath || item.error || "-")}</td>
      </tr>
    `
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getConfigFormValue() {
  return {
    unprocessedDir: elements.unprocessedDir.value,
    processedDir: elements.processedDir.value,
    outputDir: elements.outputDir.value,
    failedDir: elements.failedDir.value,
    credentialJsonPath: elements.credentialJsonPath.value
  };
}

function setConfigFormValue(config) {
  elements.unprocessedDir.value = config.unprocessedDir || "";
  elements.processedDir.value = config.processedDir || "";
  elements.outputDir.value = config.outputDir || "";
  elements.failedDir.value = config.failedDir || "";
  elements.credentialJsonPath.value = config.credentialJsonPath || "";
}

async function handleDrop(event) {
  event.preventDefault();
  elements.dropzone.classList.remove("is-drag-over");

  const filePaths = extractDroppedFilePaths(event.dataTransfer, (file) =>
    window.appApi.getPathForFile(file)
  );
  if (filePaths.length === 0) {
    appendLog("No valid file path detected from drop payload.");
    return;
  }

  try {
    await window.appApi.addFilesToQueue(filePaths);
    appendLog(`${filePaths.length} file(s) added from dropzone.`);
  } catch (error) {
    appendLog(`Dropzone add failed: ${error.message}`);
  }
}

async function init() {
  const config = await window.appApi.getConfig();
  const readiness = evaluateConfigReadiness(config);

  setConfigFormValue(config);
  renderQueue(await window.appApi.getQueue());

  if (readiness.ready) {
    switchTab("workspace");
    showConnectionStatus(await window.appApi.checkVisionConnection());
  } else {
    switchTab("settings");
    focusInitialMissingField(readiness.missingFields);
    const message = buildMissingConfigMessage(readiness.missingFields);
    showConnectionStatus({ ok: false, message });
    appendLog(message);
  }

  window.appApi.onQueueUpdated((items) => {
    renderQueue(items);
  });

  window.appApi.onJobDone((result) => {
    appendLog(`Done: ${result.fileName} -> ${result.outputPath}`);
  });

  window.appApi.onJobFailed((result) => {
    appendLog(`Failed: ${result.id} (${result.error})`);
  });

  elements.workspaceTab.addEventListener("click", () => switchTab("workspace"));
  elements.settingsTab.addEventListener("click", () => switchTab("settings"));
  elements.goSettingsButton.addEventListener("click", () => switchTab("settings"));
  elements.goWorkspaceButton.addEventListener("click", () => switchTab("workspace"));

  elements.dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.dropzone.classList.add("is-drag-over");
  });

  elements.dropzone.addEventListener("dragleave", () => {
    elements.dropzone.classList.remove("is-drag-over");
  });

  elements.dropzone.addEventListener("drop", handleDrop);

  elements.openFilesButton.addEventListener("click", async () => {
    const filePaths = await window.appApi.openFilesDialog();
    if (!filePaths || filePaths.length === 0) {
      return;
    }
    await window.appApi.addFilesToQueue(filePaths);
    appendLog(`${filePaths.length} file(s) added from open dialog.`);
  });

  if (elements.refreshQueueButton) {
    elements.refreshQueueButton.addEventListener("click", async () => {
      renderQueue(await window.appApi.getQueue());
      appendLog("Queue refreshed.");
    });
  }

  elements.saveSettingsButton.addEventListener("click", async () => {
    const saved = await window.appApi.setConfig(getConfigFormValue());
    const readiness = evaluateConfigReadiness(saved);
    setConfigFormValue(saved);
    appendLog("Settings saved.");

    if (!readiness.ready) {
      focusInitialMissingField(readiness.missingFields);
      const message = buildMissingConfigMessage(readiness.missingFields);
      showConnectionStatus({ ok: false, message });
      appendLog(message);
      return;
    }

    const status = await window.appApi.checkVisionConnection();
    showConnectionStatus(status);
    appendLog(status.message);
  });

  elements.testConnectionButton.addEventListener("click", async () => {
    const readiness = evaluateConfigReadiness(getConfigFormValue());
    if (!readiness.ready) {
      focusInitialMissingField(readiness.missingFields);
      const message = buildMissingConfigMessage(readiness.missingFields);
      showConnectionStatus({ ok: false, message });
      appendLog(message);
      return;
    }

    const status = await window.appApi.checkVisionConnection();
    showConnectionStatus(status);
    appendLog(status.message);
  });

  elements.pickCredentialButton.addEventListener("click", async () => {
    const filePath = await window.appApi.pickCredential();
    if (filePath) {
      elements.credentialJsonPath.value = filePath;
    }
  });

  document.querySelectorAll("button[data-pick]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-pick");
      const dirPath = await window.appApi.pickDirectory();
      if (dirPath && targetId && elements[targetId]) {
        elements[targetId].value = dirPath;
      }
    });
  });

  document.querySelectorAll("button[data-open]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-open");
      if (!targetId || !elements[targetId]) {
        return;
      }

      const dirPath = elements[targetId].value;
      const result = await window.appApi.openDirectoryInFinder(dirPath);
      if (result.ok) {
        appendLog(`Opened directory: ${dirPath}`);
      } else {
        appendLog(`Could not open directory: ${result.error}`);
      }
    });
  });
}

init().catch((error) => {
  appendLog(`Initialization error: ${error.message}`);
});
