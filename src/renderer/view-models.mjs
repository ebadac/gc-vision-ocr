export const CONNECTION_SUCCESS_AUTO_HIDE_MS = 2500;

export function getQueueDisplayItems(items = []) {
  return [...items].reverse();
}

export function shouldAutoHideConnectionBanner(result) {
  return Boolean(result?.ok);
}
