// Optional maintainer task. The pre-rendered icons ship in public/, so no
// browser installation or network request is needed for a production build.
// After editing the vector artwork, run: node scripts/export-conductor-icons.mjs
import { Buffer } from 'node:buffer';
import { readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { chromium } from '@playwright/test';

const directory = new URL('../public/', import.meta.url);
const file = name => new URL(name, directory);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
try {
  const page = await browser.newPage();

  // Paint the source SVG at target resolution, not from a raster intermediate.
  // Use just the uniform cap at favicon sizes: the full face gets lost at 16px.
  async function render(name, width, { height = width, scale = 1, paper = false } = {}) {
    const src = await readFile(file(name), 'base64');
    const payload = await page.evaluate(async ({ src, width, height, scale, paper }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      const size = Math.round(Math.min(width, height) * scale);
      if (paper) {
        ctx.fillStyle = '#ffedb9';
        ctx.fillRect(0, 0, width, height);
      }
      const mark = new Image();
      mark.src = `data:image/svg+xml;base64,${src}`;
      await mark.decode();
      ctx.drawImage(mark, Math.round((width - size) / 2), Math.round((height - size) / 2), size, size);
      return canvas.toDataURL('image/png').split(',')[1];
    }, { src, width, height, scale, paper });
    return Buffer.from(payload, 'base64');
  }

  const icon = 'starforge-conductor-v2';
  const svg = `${icon}.svg`;
  const small = [];
  for (const size of [16, 32, 48]) {
    const png = await render('starforge-cap-v2.svg', size);
    small.push({ size, png });
    if (size <= 32) {
      await writeFile(file(`${icon}-${size}.png`), png);
    }
  }
  for (const size of [192, 512]) {
    await writeFile(file(`${icon}-${size}.png`), await render(svg, size));
  }
  await writeFile(file(`${icon}-maskable-512.png`), await render(svg, 512, { scale: 0.68, paper: true }));
  await writeFile(file('apple-touch-icon.png'), await render(svg, 180, { scale: 0.88, paper: true }));
  for (const width of [70, 144, 150, 310]) {
    await writeFile(file(`mstile-${width}x${width}.png`), await render(svg, width));
  }
  await writeFile(file('mstile-310x150.png'), await render(svg, 310, { height: 150 }));

  // ICO header plus one 16-byte directory entry per embedded PNG.
  const directoryData = Buffer.alloc(6 + 16 * small.length);
  directoryData.writeUInt16LE(1, 2);
  directoryData.writeUInt16LE(small.length, 4);
  let offset = directoryData.length;
  small.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    directoryData[entry] = size;
    directoryData[entry + 1] = size;
    directoryData.writeUInt16LE(1, entry + 4);
    directoryData.writeUInt16LE(32, entry + 6);
    directoryData.writeUInt32LE(png.length, entry + 8);
    directoryData.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  await writeFile(file('favicon.ico'), Buffer.concat([directoryData, ...small.map(({ png }) => png)]));
}
finally {
  await browser.close();
}
