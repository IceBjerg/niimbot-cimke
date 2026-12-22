import { drawIcon } from "./icons.js";

// 50x30 mm-es címke a B2 Pro 300 dpi-s, 576 képpontos (48 mm-es) nyomtatófején.
// A fej középen van, ezért a címke bal és jobb szélén kb. 1 mm nem nyomtatható.
export const LABEL_WIDTH = 576;
export const LABEL_HEIGHT = 354;

const LINE_HEIGHT = 1.16;
const MIN_FONT = 26;

export const FRAMES = {
  nincs: "Nincs",
  vekony: "Vékony",
  dupla: "Dupla",
  szaggatott: "Szaggatott",
  diszes: "Díszes",
  csipkes: "Csipkés",
  sarok: "Sarkok",
};

export const LAYOUTS = { bal: "Bal oldalt", felul: "Felül", ketoldalt: "Két oldalt" };

export const FONTS = {
  sima: { name: "Sima", style: "", family: '-apple-system, "Helvetica Neue", Arial, sans-serif' },
  klasszikus: { name: "Klasszikus", style: "", family: 'Georgia, "Times New Roman", serif' },
  dolt: { name: "Dőlt", style: "italic", family: 'Georgia, "Times New Roman", serif' },
};

const topLine = { id: "caption", label: "Felső sor (elhagyható)", placeholder: "Házi", max: 40 };

/** A címketípusok és a kitölthető mezőik. */
export const TYPES = {
  etel: {
    fields: [{ id: "text", label: "Mi van benne?", placeholder: "Baracklekvár", max: 60 }, topLine],
    date: true,
    decor: true,
  },
  felirat: {
    fields: [{ id: "text", label: "Felirat", placeholder: "Varródoboz", max: 80 }, topLine],
    decor: true,
  },
  sorok: {
    fields: [{ id: "text", label: "Szöveg, soronként", placeholder: "Minta Mária\nPécs", max: 200, rows: 5 }],
  },
  ajandek: {
    fields: [
      { id: "text", label: "Kié az ajándék?", placeholder: "Írd be a nevet", max: 40, names: true },
      { id: "caption", label: "Üzenet (elhagyható)", placeholder: "Boldog karácsonyt!", max: 40 },
      { id: "from", label: "Kitől? (elhagyható)", placeholder: "Nagyi", max: 40 },
    ],
    decor: true,
  },
};

export function todayIso(now = new Date()) {
  const two = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

const formatDate = (iso) => `${iso.split("-").join(". ")}.`;

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
  }
  return lines;
}

/** A legnagyobb betűmérettel írja a szöveget a dobozba. Hamis, ha a legkisebb méretben sem fér el. */
function drawText(ctx, text, box, { max = 130, weight = "bold", align = "center", font = "sima" } = {}) {
  const { style, family } = FONTS[font] ?? FONTS.sima;
  let size = max;
  let lines;
  let fits;
  do {
    ctx.font = `${style} ${weight} ${size}px ${family}`;
    lines = wrap(ctx, text.trim(), box.w);
    fits =
      lines.length * size * LINE_HEIGHT <= box.h && lines.every((line) => ctx.measureText(line).width <= box.w);
  } while (!fits && (size -= 2) >= MIN_FONT);

  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const step = Math.max(size, MIN_FONT) * LINE_HEIGHT;
  const x = align === "center" ? box.x + box.w / 2 : box.x;
  const top = box.y + (box.h - lines.length * step) / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, top + step * (i + 0.5)));
  return fits;
}

function drawFrame(ctx, frame) {
  const rect = (inset, width, radius) => {
    ctx.lineWidth = width;
    const [x, y, r, b] = [inset, inset, LABEL_WIDTH - inset, LABEL_HEIGHT - inset];
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(r, y, r, b, radius);
    ctx.arcTo(r, b, x, b, radius);
    ctx.arcTo(x, b, x, y, radius);
    ctx.arcTo(x, y, r, y, radius);
    ctx.closePath();
    ctx.stroke();
  };
  if (frame === "vekony") rect(16, 4, 18);
  if (frame === "dupla") {
    rect(14, 6, 18);
    rect(26, 2, 10);
  }
  if (frame === "szaggatott") {
    ctx.setLineDash([18, 12]);
    rect(16, 5, 18);
    ctx.setLineDash([]);
  }
  if (frame === "sarok") {
    const [i, len] = [16, 60];
    ctx.lineWidth = 6;
    for (const [x, y, dx, dy] of [
      [i, i, 1, 1], [LABEL_WIDTH - i, i, -1, 1], [i, LABEL_HEIGHT - i, 1, -1], [LABEL_WIDTH - i, LABEL_HEIGHT - i, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();
    }
  }
  if (frame === "csipkes") {
    // Félkörök körben, oldalanként egész számú, így a sarkoknál is összeérnek.
    const i = 26;
    const [w, h] = [LABEL_WIDTH - 2 * i, LABEL_HEIGHT - 2 * i];
    const [nx, ny] = [16, 9];
    const [sx, sy] = [w / nx, h / ny];
    ctx.lineWidth = 3;
    const bump = (x, y, r, start) => {
      ctx.beginPath();
      ctx.arc(x, y, r, start, start + Math.PI);
      ctx.stroke();
    };
    for (let n = 0; n < nx; n++) {
      bump(i + sx * (n + 0.5), i, sx / 2, Math.PI);
      bump(i + sx * (n + 0.5), i + h, sx / 2, 0);
    }
    for (let n = 0; n < ny; n++) {
      bump(i, i + sy * (n + 0.5), sy / 2, Math.PI / 2);
      bump(i + w, i + sy * (n + 0.5), sy / 2, -Math.PI / 2);
    }
    ctx.lineWidth = 2;
    ctx.strokeRect(i + 6, i + 6, w - 12, h - 12);
  }
  if (frame === "diszes") {
    const [i, c] = [16, 34];
    const [r, b] = [LABEL_WIDTH - i, LABEL_HEIGHT - i];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(i + c, i);
    ctx.lineTo(r - c, i);
    ctx.arc(r, i, c, Math.PI, Math.PI / 2, true);
    ctx.lineTo(r, b - c);
    ctx.arc(r, b, c, -Math.PI / 2, Math.PI, true);
    ctx.lineTo(i + c, b);
    ctx.arc(i, b, c, 0, -Math.PI / 2, true);
    ctx.lineTo(i, i + c);
    ctx.arc(i, i, c, Math.PI / 2, 0, true);
    ctx.closePath();
    ctx.stroke();
    for (const [x, y] of [[i + 8, i + 8], [r - 8, i + 8], [r - 8, b - 8], [i + 8, b - 8]]) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

/** Szürke élsimítás helyett tiszta fekete-fehér kép, mert a nyomtató csak ezt ismeri. */
function toBlackAndWhite(ctx) {
  const image = ctx.getImageData(0, 0, LABEL_WIDTH, LABEL_HEIGHT);
  const px = image.data;
  for (let i = 0; i < px.length; i += 4) {
    const luminance = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    px[i] = px[i + 1] = px[i + 2] = luminance < 140 ? 0 : 255;
    px[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

/** Elhelyezi a rajzot, és a szövegnek maradó helyre szűkíti a dobozt. */
function placeIcon(ctx, { icon, layout }, box) {
  const middle = (size) => box.y + (box.h - size) / 2;
  if (layout === "felul") {
    const size = 84;
    drawIcon(ctx, icon, box.x + (box.w - size) / 2, box.y - 4, size);
    box.y += size;
    box.h -= size;
  } else if (layout === "ketoldalt") {
    const size = 88;
    drawIcon(ctx, icon, box.x, middle(size), size);
    drawIcon(ctx, icon, box.x + box.w - size, middle(size), size);
    box.x += size + 10;
    box.w -= 2 * (size + 10);
  } else {
    const size = 120;
    drawIcon(ctx, icon, box.x, middle(size), size);
    box.x += size + 16;
    box.w -= size + 16;
  }
}

/** Kirajzolja a címkét. Hamisat ad vissza, ha a szöveg nem fér el rajta. */
export function drawLabel(canvas, label) {
  canvas.width = LABEL_WIDTH;
  canvas.height = LABEL_HEIGHT;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);
  ctx.strokeStyle = ctx.fillStyle = "#000";

  const framed = label.frame && label.frame !== "nincs";
  if (framed) drawFrame(ctx, label.frame);
  const pad = framed ? 44 : 20;
  const box = { x: pad, y: pad, w: LABEL_WIDTH - 2 * pad, h: LABEL_HEIGHT - 2 * pad };
  const font = label.font;
  let fits = true;
  const text = (value, area, options) => {
    if (value) fits = drawText(ctx, value, area, { font, ...options }) && fits;
  };

  if (label.icon && label.type !== "sorok") placeIcon(ctx, label, box);
  if (label.date) {
    const h = 50;
    text(formatDate(label.date), { ...box, y: box.y + box.h - h, h }, { max: 42, weight: "600" });
    box.h -= h + 4;
  }

  if (label.type === "sorok") {
    text(label.text.trim(), box, { max: 80, weight: "600", align: "left" });
  } else {
    // Ha nincs fő szöveg (például név nélküli ajándékkísérő), a felső sor lesz a nagy felirat.
    const main = label.text?.trim() || label.caption?.trim();
    const caption = label.text?.trim() ? label.caption?.trim() : "";
    const from = label.type === "ajandek" ? label.from?.trim() : "";
    if (caption) {
      const h = Math.round(box.h * 0.32);
      text(caption, { ...box, h }, { max: 46, weight: "normal" });
      box.y += h;
      box.h -= h;
    }
    if (from) {
      const h = Math.round(box.h * 0.36);
      text(from, { ...box, y: box.y + box.h - h, h }, { max: 46, weight: "normal" });
      box.h -= h;
    }
    text(main, box);
  }

  toBlackAndWhite(ctx);
  return fits;
}
