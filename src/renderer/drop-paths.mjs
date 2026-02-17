function uniquePaths(paths) {
  return Array.from(new Set(paths));
}

function isAbsolutePath(value) {
  return value.startsWith("/") || /^[a-zA-Z]:[\\/]/.test(value);
}

export function fileUriToPath(value) {
  if (typeof value !== "string" || !value.startsWith("file://")) {
    return "";
  }

  try {
    const url = new globalThis.URL(value);
    if (url.protocol !== "file:") {
      return "";
    }

    return decodeURIComponent(url.pathname || "");
  } catch {
    return "";
  }
}

function parseTextPayload(payload) {
  if (typeof payload !== "string" || payload.trim().length === 0) {
    return [];
  }

  const lines = payload
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  return lines
    .map((line) => {
      if (line.startsWith("file://")) {
        return fileUriToPath(line);
      }
      return isAbsolutePath(line) ? line : "";
    })
    .filter((line) => line.length > 0);
}

export function extractDroppedFilePaths(dataTransfer, resolveFilePath = () => "") {
  const files = Array.from(dataTransfer?.files || []);
  const fromFiles = files
    .map((file) => {
      const directPath = typeof file?.path === "string" ? file.path.trim() : "";
      if (directPath.length > 0) {
        return directPath;
      }

      const resolvedPath =
        typeof resolveFilePath === "function" ? String(resolveFilePath(file) || "").trim() : "";
      return resolvedPath;
    })
    .filter((value) => value.length > 0);

  if (fromFiles.length > 0) {
    return uniquePaths(fromFiles);
  }

  const uriListPayload =
    typeof dataTransfer?.getData === "function" ? dataTransfer.getData("text/uri-list") : "";
  const plainPayload =
    typeof dataTransfer?.getData === "function" ? dataTransfer.getData("text/plain") : "";

  return uniquePaths([...parseTextPayload(uriListPayload), ...parseTextPayload(plainPayload)]);
}
