const { app, BrowserWindow, ipcMain } = require("electron");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");

app.disableHardwareAcceleration();

// Function to get WMIC value
function getWmicValue(command) {
  try {
    const output = execSync(command, { encoding: "utf8" });
    const lines = output.trim().split("\n");
    return lines[1]?.trim() || "";
  } catch (err) {
    return "";
  }
}

// Function to generate the fingerprint
function generateFingerprint() {
  const hostname = os.hostname();
  const mac = getWmicValue(
    "wmic nic where (MACAddress is not null) get MACAddress"
  );
  const cpu = getWmicValue("wmic cpu get processorid");
  const mb = getWmicValue("wmic baseboard get serialnumber");
  const hdd = getWmicValue("wmic diskdrive get serialnumber");

  const raw = `${hostname}-${mac}-${cpu}-${mb}-${hdd}`;
  const hash = crypto.createHash("sha256").update(raw).digest("hex");

  return hash.toUpperCase();
}

// Create the Electron window
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 400,
    height: 200,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false, // Allows using Node.js in renderer process
      contextIsolation: true,
    },
  });

  win.loadFile("index.html"); // Load the HTML file for the frontend
}

// When the Electron app is ready
app.whenReady().then(() => {
  createWindow();

  // Respond to a request to generate a fingerprint from the renderer process
  ipcMain.handle("generate-fingerprint", () => {
    return generateFingerprint();
  });

  // Quit the app when all windows are closed (macOS doesn't quit when windows are closed by default)
  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
});

// Recreate the window if the app is activated (macOS)
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
