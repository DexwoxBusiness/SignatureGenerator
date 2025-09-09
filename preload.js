const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  generateFingerprint: () => ipcRenderer.invoke("generate-fingerprint"),
});
