/**
 * 把測驗結果畫成 1080×1920 的圖文卡片（IG 限動比例），輸出 PNG。
 * 角色依 <Character> 實際的圖層順序逐層畫到 canvas，不需要額外套件。
 */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

const SANS = '"Noto Sans TC", system-ui, sans-serif';
const DISPLAY = '"Huninn", "Noto Sans TC", system-ui, sans-serif';
const INK = '#111827';
const MUTED = '#4b5563';
const SITE = 'bubblove.bubblove.workers.dev';
const FONT_TIMEOUT = 3000;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('圖片載入失敗'));
    image.src = src;
  });
}

async function loadFonts(text) {
  if (!document.fonts?.load) return;
  const fonts = [`700 48px ${SANS}`, `500 48px ${SANS}`, `400 48px ${DISPLAY}`];
  const timeout = new Promise((resolve) => {
    setTimeout(resolve, FONT_TIMEOUT);
  });
  await Promise.race([Promise.allSettled(fonts.map((f) => document.fonts.load(f, text))), timeout]);
}

/** 元素相對於 root 的位置與變形（位移、旋轉、縮放） */
function getMatrix(element, root) {
  let matrix = new DOMMatrix();
  let node = element;
  while (node && node !== root) {
    const { transform, transformOrigin } = getComputedStyle(node);
    let local = new DOMMatrix().translate(node.offsetLeft, node.offsetTop);
    if (transform !== 'none') {
      const [ox, oy] = transformOrigin.split(' ').map(parseFloat);
      local = local.translate(ox, oy).multiply(new DOMMatrix(transform)).translate(-ox, -oy);
    }
    matrix = local.multiply(matrix);
    node = node.offsetParent;
  }
  return matrix;
}

/** 手腳線條與手部圓點 */
function drawLimbs(ctx, svg, scale) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  for (const shape of svg.children) {
    const attr = (name) => shape.getAttribute(name);
    const path = new Path2D(shape.tagName === 'path' ? attr('d') : undefined);
    if (shape.tagName === 'line') {
      path.moveTo(Number(attr('x1')), Number(attr('y1')));
      path.lineTo(Number(attr('x2')), Number(attr('y2')));
    } else if (shape.tagName === 'circle') {
      path.arc(Number(attr('cx')), Number(attr('cy')), Number(attr('r')), 0, Math.PI * 2);
    }
    const fill = attr('fill');
    const stroke = attr('stroke');
    if (fill && fill !== 'none') {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Number(attr('stroke-width'));
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

async function drawCharacter(ctx, root, x, y, size) {
  const rootSize = parseFloat(getComputedStyle(root).width);
  const sources = [...new Set([...root.querySelectorAll('img')].map((img) => img.src))];
  const images = new Map(
    await Promise.all(sources.map(async (src) => [src, await loadImage(src)])),
  );

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / rootSize, size / rootSize);
  // <Character> 的子元素順序就是由下到上的圖層順序
  for (const layer of root.children) {
    if (layer.tagName.toLowerCase() === 'svg') {
      drawLimbs(ctx, layer, rootSize / 200);
      continue;
    }
    for (const img of layer.querySelectorAll('img')) {
      const image = images.get(img.src);
      const style = getComputedStyle(img);
      const boxW = parseFloat(style.width);
      const boxH = parseFloat(style.height);
      const ratio = Math.min(boxW / image.naturalWidth, boxH / image.naturalHeight);
      const w = image.naturalWidth * ratio;
      const h = image.naturalHeight * ratio;
      const m = getMatrix(img, root);
      ctx.save();
      ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      ctx.drawImage(image, (boxW - w) / 2, (boxH - h) / 2, w, h);
      ctx.restore();
    }
  }
  ctx.restore();
}

function fillPill(ctx, x, y, w, h) {
  const r = h / 2;
  ctx.beginPath();
  ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
}

/** 置中的一排白色標籤；太寬時整排縮小 */
function drawPills(ctx, labels, y, color) {
  const gap = 20;
  const padding = 34;
  const maxWidth = CARD_WIDTH - 120;
  let fontSize = 38;
  let widths = [];
  let total = 0;
  do {
    ctx.font = `700 ${fontSize}px ${SANS}`;
    widths = labels.map((label) => ctx.measureText(label).width + padding * 2);
    total = widths.reduce((sum, w) => sum + w, 0) + gap * (labels.length - 1);
    fontSize -= 2;
  } while (total > maxWidth && fontSize > 20);

  let x = (CARD_WIDTH - total) / 2;
  labels.forEach((label, i) => {
    ctx.fillStyle = '#ffffff';
    fillPill(ctx, x, y, widths[i], 78);
    ctx.fillStyle = color;
    ctx.fillText(label, x + widths[i] / 2, y + 40);
    x += widths[i] + gap;
  });
}

const NO_LINE_START = '，。、！？」；：';

function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const char of text) {
    if (line && ctx.measureText(line + char).width > maxWidth && !NO_LINE_START.includes(char)) {
      lines.push(line);
      line = char;
    } else {
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * @param {{ report: object, quizTitle: string, characterNode: HTMLElement }} options
 * @returns {Promise<Blob>}
 */
export async function drawShareCard({ report, quizTitle, characterNode }) {
  const { from, to, accent, divider } = report.heroTheme;
  await loadFonts(
    `戀愛魔鏡泡泡我是${quizTitle}${report.name}${report.subtitle}${report.quote}${report.catchphrase}${report.hashtags.join('')}`,
  );

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  const centerX = CARD_WIDTH / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 背景
  const background = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  background.addColorStop(0, from);
  background.addColorStop(1, to);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 標題
  ctx.fillStyle = accent;
  ctx.font = `400 64px ${DISPLAY}`;
  ctx.fillText('戀愛魔鏡泡泡', centerX, 200);
  ctx.font = `700 36px ${SANS}`;
  ctx.fillText(quizTitle, centerX, 278);

  // 角色背後的圓
  const stageY = 735;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.arc(centerX, stageY, 345, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(centerX, stageY, 392, 0, Math.PI * 2);
  ctx.stroke();

  const characterSize = 660;
  await drawCharacter(
    ctx,
    characterNode,
    centerX - characterSize / 2,
    stageY - characterSize / 2,
    characterSize,
  );

  // 人格名稱與一句話
  drawPills(ctx, report.hashtags, 1165, accent);
  ctx.fillStyle = accent;
  ctx.font = `700 42px ${SANS}`;
  ctx.fillText('我是', centerX, 1310);
  ctx.fillStyle = INK;
  ctx.font = `700 108px ${SANS}`;
  ctx.fillText(report.name, centerX, 1402);
  ctx.fillStyle = accent;
  ctx.font = `700 44px ${SANS}`;
  ctx.fillText(report.catchphrase, centerX, 1502);
  ctx.fillStyle = MUTED;
  ctx.font = `500 40px ${SANS}`;
  wrapText(ctx, report.quote, 860).forEach((line, i) => {
    ctx.fillText(line, centerX, 1580 + i * 60);
  });

  // 署名
  ctx.strokeStyle = divider;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(100, 1745);
  ctx.lineTo(CARD_WIDTH - 100, 1745);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = `700 32px ${SANS}`;
  ctx.fillText(SITE, centerX, 1797);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('圖片產生失敗，請再試一次'));
    }, 'image/png');
  });
}
