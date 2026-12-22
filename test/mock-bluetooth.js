// Szimulált B2 Pro: a Web Bluetooth API-t helyettesíti, és visszafejti a kapott képet.
(() => {
  const listeners = {};
  const state = (window.mockPrinter = { rows: {}, commands: [], errors: [], size: null, polls: 0 });
  const frame = (cmd, data) => {
    const body = [cmd, data.length, ...data];
    return new Uint8Array([0x55, 0x55, ...body, body.reduce((a, b) => a ^ b, 0), 0xaa, 0xaa]);
  };
  const reply = (cmd, data) =>
    setTimeout(() => {
      characteristic.value = new DataView(frame(cmd, data).buffer);
      listeners.characteristicvaluechanged?.({ target: characteristic });
    }, 1);
  const simple = { 0x21: 0x31, 0x23: 0x33, 0x01: 0x02, 0x03: 0x04, 0x13: 0x14, 0xe3: 0xe4, 0xf3: 0xf4 };
  const info = { 8: [0x1b, 0x00], 9: [3, 1], 10: [4], 12: [3, 1], 7: [1], 11: [0x54, 0x45, 0x53, 0x54] };

  function setRows(start, repeat, bytes) {
    for (let r = start; r < start + repeat; r++) state.rows[r] = bytes;
  }
  function handle(b) {
    if (b[0] === 3) b = b.slice(1);
    const [cmd, len] = [b[2], b[3]];
    const data = [...b.slice(4, 4 + len)];
    if (b.length !== len + 7 || (b.slice(2, 4 + len).reduce((a, x) => a ^ x, 0) !== b[4 + len])) state.errors.push(cmd);
    state.commands.push(cmd);
    if (cmd === 0xc1) return reply(0xc2, [3]);
    if (cmd === 0xa5) return reply(0xb5, [0x30, 0x30, 3, 0x20, 0, 0xc8, 0, 0, 0, 0x0f, 1, 3, 1]);
    if (cmd === 0x40 && info[data[0]]) return reply(0x40 + data[0], info[data[0]]);
    if (cmd === 0xdc && data[0] === 1) return reply(0xdd, [3, 1, 0, 100, 0, 100, 50, 50, 1, 3]);
    if (cmd === 0xdc && data[0] === 4) return reply(0xd9, [0x20, 0x41, 4, 0x4d, 0, 0, 1, 0, 0]);
    if (cmd === 0x01) state.total = data[0] * 256 + data[1], state.polls = 0;
    if (cmd === 0x13) state.copies = data[4] * 256 + data[5];
    if (cmd === 0x01 && state.failWith) return reply(0xdb, [state.failWith]);
    if (cmd === 0xa3) return reply(0xb3, [0, Math.min(state.total, Math.floor(++state.polls / 2)), 50, 50]);
    if (cmd === 0x84) return setRows(data[0] * 256 + data[1], data[2], []);
    if (cmd === 0x85) return setRows(data[0] * 256 + data[1], data[5], data.slice(6));
    if (cmd === 0x83) {
      const row = new Array(72).fill(0);
      for (let i = 6; i < data.length; i += 2) {
        const x = data[i] * 256 + data[i + 1];
        row[x >> 3] |= 128 >> (x & 7);
      }
      return setRows(data[0] * 256 + data[1], data[5], row);
    }
    if (cmd === 0x13) state.size = [data[0] * 256 + data[1], data[2] * 256 + data[3]];
    if (simple[cmd]) return reply(simple[cmd], [1]);
    reply(0, [1]);
  }
  const characteristic = {
    uuid: "mock", properties: { notify: true, writeWithoutResponse: true }, value: null,
    addEventListener: (n, f) => (listeners[n] = f),
    startNotifications: async () => {},
    writeValueWithoutResponse: async (buf) => handle(new Uint8Array(buf)),
  };
  const service = { uuid: "e7810a71-mock", getCharacteristics: async () => [characteristic] };
  const server = { getPrimaryServices: async () => [service], disconnect() {} };
  const device = { name: "B2_Pro-TEST", gatt: { connect: async () => server, disconnect() {} }, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(navigator, "bluetooth", { configurable: true, value: { requestDevice: async () => device } });

  /** Összeveti a „kinyomtatott” képet az előnézettel. */
  state.diff = (canvas) => {
    const px = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let wrong = 0, black = 0;
    for (let y = 0; y < canvas.height; y++)
      for (let x = 0; x < canvas.width; x++) {
        const want = px[(y * canvas.width + x) * 4] === 0;
        const got = !!((state.rows[y]?.[x >> 3] ?? 0) & (128 >> (x & 7)));
        black += want;
        wrong += want !== got;
      }
    return { wrong, black, rows: Object.keys(state.rows).length };
  };
})();
