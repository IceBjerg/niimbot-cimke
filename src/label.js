// 50x30 mm-es címke a B2 Pro 300 dpi-s, 576 képpontos (48 mm-es) nyomtatófején.
// A fej középen van, ezért a címke bal és jobb szélén kb. 1 mm nem nyomtatható.
export const LABEL_WIDTH = 576;
export const LABEL_HEIGHT = 354;

const FONT = '-apple-system, "Helvetica Neue", Arial, sans-serif';

function fitFont(ctx, text, maxWidth, size, weight = "bold") {
  do {
    ctx.font = `${weight} ${size}px ${FONT}`;
    size -= 2;
  } while (ctx.measureText(text).width > maxWidth && size > 12);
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

export function drawTestLabel(canvas, title, mode) {
  canvas.width = LABEL_WIDTH;
  canvas.height = LABEL_HEIGHT;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);

  // A keretből látszik, ha a kép elcsúszik vagy lelóg a címkéről.
  ctx.strokeStyle = ctx.fillStyle = "#000";
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, LABEL_WIDTH - 32, LABEL_HEIGHT - 32);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFont(ctx, title, LABEL_WIDTH - 72, 110);
  ctx.fillText(title, LABEL_WIDTH / 2, 130);
  fitFont(ctx, "árvíztűrő tükörfúrógép", LABEL_WIDTH - 72, 48, "normal");
  ctx.fillText("árvíztűrő tükörfúrógép", LABEL_WIDTH / 2, 225);
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(`${mode} mód`, LABEL_WIDTH / 2, 290);

  toBlackAndWhite(ctx);
}
