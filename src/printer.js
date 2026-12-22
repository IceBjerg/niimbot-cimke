import {
  ConnectionClosedError,
  ImageEncoder,
  LabelType,
  NiimbotBluetoothClient,
  PageColorType,
  PrintError,
} from "@mmote/niimbluelib";

// A B2 Pro ezzel a parancssorral nyomtat helyesen, ezt valódi nyomtatón próbáltuk ki.
const PRINT_TASK = "D110M_V4";
const DENSITY = 3;

const ERRORS = {
  1: "Nyitva van a nyomtató fedele. Csukd be, és próbáld újra.",
  2: "Kifogyott vagy rosszul áll a címketekercs.",
  3: "Lemerült a nyomtató. Tedd töltőre.",
  4: "Gond van a nyomtató akkumulátorával. Tedd töltőre.",
  5: "A nyomtatást leállították a nyomtatón.",
  7: "Túlmelegedett a nyomtató. Várj néhány percet.",
  8: "Kifogyott vagy rosszul áll a címketekercs.",
  9: "A nyomtató még dolgozik. Várj egy kicsit.",
  11: "Túl hideg a nyomtató. Vidd melegebb helyre.",
  16: "Nem megfelelő címketekercs van a nyomtatóban.",
};

export const client = new NiimbotBluetoothClient();
// A tekercs adatait nem használjuk, a lekérdezésük csak lassítaná a következő nyomtatást.
client.setFetchRfidOnPrintEnd(false);

let device;

export const bluetoothAvailable = () => NiimbotBluetoothClient.isAvailable();
export const isConnected = () => client.isConnected();

/** Közvetlenül gombnyomásból kell hívni, különben a böngésző nem nyitja meg az eszközválasztót. */
export async function connect({ showAll = false } = {}) {
  if (showAll) device = undefined;
  const known = device !== undefined;
  if (!known) {
    const optionalServices = client.getServiceUuidFilter();
    device = await navigator.bluetooth.requestDevice(
      showAll
        ? { acceptAllDevices: true, optionalServices }
        : { filters: [{ namePrefix: "B2" }], optionalServices },
    );
  }
  try {
    await client.connect({ authorizedDevice: device });
  } catch (e) {
    device = undefined; // legközelebb újra lehessen választani
    throw e;
  }
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("A nyomtató nem jelezte, hogy elkészült.")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function print(canvas, quantity) {
  const image = ImageEncoder.encodeCanvas(canvas, PageColorType.SingleColor, "top");
  const task = client.protocol.newPrintTask(PRINT_TASK, {
    totalPages: quantity,
    density: DENSITY,
    labelType: LabelType.WithGaps,
  });

  client.stopHeartbeat();
  try {
    await task.printInit();
    await task.printPage(image, quantity);
    await withTimeout(task.waitForFinished(), 30_000 + quantity * 10_000);
  } finally {
    client.protocol.cancelStatusPoll();
    if (client.isConnected()) {
      // A lezárás hibája ne takarja el az eredeti nyomtatási hibát.
      await task.printEnd().catch((e) => console.warn("PrintEnd", e));
      client.startHeartbeat();
    }
  }
}

export function describeError(e) {
  if (e?.name === "NotFoundError") return "Nem választottál nyomtatót.";
  if (e instanceof PrintError && ERRORS[e.reasonId]) return ERRORS[e.reasonId];
  if (e instanceof ConnectionClosedError || e?.name === "NetworkError" || !client.isConnected())
    return "Nem érem el a nyomtatót. Nézd meg, hogy be van-e kapcsolva, és a közelben van-e.";
  return "Nem sikerült a nyomtatás. Kapcsold ki és be a nyomtatót, majd próbáld újra.";
}
