import { drawTestLabel } from "./label.js";
import { bluetoothAvailable, client, connect, print } from "./printer.js";

const $ = (id) => document.getElementById(id);
const lines = [];

function log(text) {
  lines.push(`${new Date().toLocaleTimeString("hu-HU")} ${text}`);
  $("log").textContent = lines.join("\n");
}

function status(text, kind = "") {
  $("status").textContent = text;
  $("status").className = kind;
  log(text);
}

let busy = false;
function refresh() {
  const connected = client.isConnected();
  $("connect").disabled = $("connectAll").disabled = busy || connected || !bluetoothAvailable();
  $("printA").disabled = $("printB").disabled = busy || !connected;
}

async function run(action) {
  if (busy) return;
  busy = true;
  refresh();
  try {
    await action();
  } catch (e) {
    status(e?.name === "NotFoundError" ? "Nem választottál nyomtatót." : `Hiba: ${e?.message ?? e}`, "error");
  } finally {
    busy = false;
    refresh();
  }
}

const doConnect = (showAll) =>
  run(async () => {
    status("Csatlakozás…");
    const info = await connect({ showAll });
    // Sorozatszám és Bluetooth-cím szándékosan nem kerül a naplóba.
    log(
      `modell=${info.modelId} protokoll=${info.protocolVersion} fej=${info.printheadWidth ?? "?"} ` +
        `fw=${info.softwareVersion ?? "?"} hw=${info.hardwareVersion ?? "?"} akku=${info.batteryPercents ?? "?"} ` +
        `ajánlott=${client.getPrintTaskType() ?? "?"}`,
    );
    status("Csatlakozva. Jöhet az A próba.", "ok");
  });

const doPrint = (letter, mode) =>
  run(async () => {
    drawTestLabel($("preview"), "Próba", letter);
    status(`${letter} próba nyomtatása…`);
    await print($("preview"), mode);
    status(`${letter} próba elküldve, a nyomtató szerint elkészült.`, "ok");
  });

client.on("disconnect", () => {
  status("A nyomtató lecsatlakozott.");
  refresh();
});

$("connect").onclick = () => doConnect(false);
$("connectAll").onclick = () => doConnect(true);
$("printA").onclick = () => doPrint("A", "D110M_V4");
$("printB").onclick = () => doPrint("B", "B1");
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    $("copy").textContent = "Kimásolva";
  } catch {
    $("copy").textContent = "Nem sikerült, készíts képernyőképet";
  }
};

drawTestLabel($("preview"), "Próba", "A");
if (bluetoothAvailable()) status("Kapcsold be a nyomtatót, majd csatlakozz.");
else status("Ez a böngésző nem tud nyomtatóhoz csatlakozni. Nyisd meg az oldalt a Bluefy appban.", "error");
refresh();
