'use strict';

// The card uses only the winning sample and local screenshots. No session data is embedded.
globalThis.makeReplayCard = async function makeReplayCard({ title, caption, question, count, site, images }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const ink = '#0b0c09';
  const lime = '#ccfa36';
  const sans = '"Helvetica Neue", Arial, "Apple SD Gothic Neo", sans-serif';
  const font = (weight, size) => {
    ctx.font = weight + ' ' + size + 'px ' + sans;
    ctx.letterSpacing = -size * 0.032 + 'px';
  };
  function box(x, y, w, h, radius, color) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, radius);
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function mark(x, y, size, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + size * 0.72, y + size / 2);
      ctx.lineTo(x, y + size);
      ctx.fill();
      x += size * 0.8;
    }
  }
  // Keep the full skill name, including the Classic suffix, inside the left column.
  function heading() {
    const words = title.replace(' · Classic', '\u00a0·\u00a0Classic').split(' ');
    for (let size = 120; size >= 32; size -= 2) {
      font(800, size);
      const lines = [];
      for (const word of words) {
        const last = lines.length - 1;
        const next = last < 0 ? word : lines[last] + ' ' + word;
        if (last >= 0 && ctx.measureText(next).width <= 648) lines[last] = next;
        else lines.push(word);
      }
      if (lines.some((line) => ctx.measureText(line).width > 648) || lines.length * size > 274) continue;
      lines.forEach((line, i) => ctx.fillText(line, 66, 352 + size * (i + 0.8)));
      break;
    }
  }
  async function image(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }

  // Browsers can block PNG export for sibling file:// images. The standalone HTML
  // embeds its screenshots, so it can render both frames even without a network.
  const shots = await Promise.all(images.map(image)).catch(() => []);
  box(0, 0, 1600, 900, 0, lime);
  mark(70, 65, 53, ink);
  font(800, 58);
  ctx.fillText('Skill Replay', 165, 112);
  font(700, 35);
  ctx.letterSpacing = '1px';
  ctx.fillText(caption, 72, 311);
  heading();
  font(500, 42);
  ctx.fillText(count, 71, 698);

  ctx.beginPath();
  ctx.arc(1282, 403, 532, 0, Math.PI * 2);
  ctx.fillStyle = ink;
  ctx.fill();
  if (shots.length === 2) {
    const [desktop, phone] = shots;
    box(753, 150, 778, 525, 16, '#fff');
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    for (let i = 0; i < 3; i++) box(773 + i * 20, 165, 10, 10, 5, ink);
    ctx.drawImage(desktop, 762, 186, 760, 475);
    box(1286, 270, 228, 472, 32, ink);
    box(1294, 278, 212, 456, 25, '#fff');
    ctx.save();
    ctx.clip();
    ctx.drawImage(phone, 1294, 278, 212, 456);
    ctx.restore();
  } else {
    mark(906, 250, 340, lime);
  }
  box(0, 786, 1600, 114, 0, ink);
  ctx.fillStyle = '#fff';
  font(700, 42);
  ctx.fillText(question, 70, 858);
  ctx.textAlign = 'right';
  ctx.fillStyle = lime;
  font(500, 38);
  ctx.letterSpacing = '0px';
  ctx.fillText(site, 1530, 857);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png');
  });
};
