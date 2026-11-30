import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const svgBuffer = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="#075E54" />
  <g transform="translate(256, 256)">
    <path d="M-150 -50 L0 -120 L150 -50 L0 20 Z" fill="#EA580C" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round"/>
    <path d="M-100 20 L-100 90 C-100 130 -50 150 0 150 C50 150 100 130 100 90 L100 20" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>
    <path d="M100 -20 L160 20 L160 100" fill="none" stroke="#EA580C" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`.trim());

const maskableSvgBuffer = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#075E54" />
  <g transform="translate(256, 256) scale(0.78)">
    <path d="M-150 -50 L0 -120 L150 -50 L0 20 Z" fill="#EA580C" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round"/>
    <path d="M-100 20 L-100 90 C-100 130 -50 150 0 150 C50 150 100 130 100 90 L100 20" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>
    <path d="M100 -20 L160 20 L160 100" fill="none" stroke="#EA580C" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`.trim());

async function generate() {
  const publicDir = path.resolve(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  // 1. icon.svg
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgBuffer);

  // 2. apple-touch-icon.png (180x180)
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  // 3. pwa-192x192.png
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));

  // 4. pwa-512x512.png
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));

  // 5. pwa-maskable-512x512.png
  await sharp(maskableSvgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));

  console.log('PWA icon assets generated successfully.');
}

generate().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
