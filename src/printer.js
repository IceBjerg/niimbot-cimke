import {
  ImageEncoder,
  LabelType,
  NiimbotBluetoothClient,
  PageColorType,
} from "@mmote/niimbluelib";

const MAX_PRINT_MS = 45_000;

export const client = new NiimbotBluetoothClient();
// A tekercs adatait nem használjuk, a lekérdezésük csak lassítaná a következő nyomtatást.
client.setFetchRfidOnPrintEnd(false);

export const bluetoothAvailable = () => NiimbotBluetoothClient.isAvailable();

export async function connect({ showAll = false } = {}) {
  const optionalServices = client.getServiceUuidFilter();
  // A saját eszközválasztó szűkebb a könyvtárénál, így nem jelenik meg minden környékbeli eszköz.
  const device = await navigator.bluetooth.requestDevice(
    showAll
      ? { acceptAllDevices: true, optionalServices }
      : { filters: [{ namePrefix: "B2" }], optionalServices },
  );
  await client.connect({ authorizedDevice: device });
  return client.getPrinterInfo();
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("A nyomtató nem jelezte, hogy elkészült.")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** @param {"D110M_V4" | "B1"} mode a nyomtatási parancssor neve a niimbluelib könyvtárban */
export async function print(canvas, mode, quantity = 1) {
  const image = ImageEncoder.encodeCanvas(canvas, PageColorType.SingleColor, "top");
  const task = client.protocol.newPrintTask(mode, {
    totalPages: quantity,
    density: 3,
    labelType: LabelType.WithGaps,
  });

  client.stopHeartbeat();
  try {
    await task.printInit();
    await task.printPage(image, quantity);
    await withTimeout(task.waitForFinished(), MAX_PRINT_MS);
  } finally {
    client.protocol.cancelStatusPoll();
    if (client.isConnected()) {
      // A lezárás hibája ne takarja el az eredeti nyomtatási hibát.
      await task.printEnd().catch((e) => console.warn("PrintEnd", e));
      client.startHeartbeat();
    }
  }
}
