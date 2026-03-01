// Simple script to generate placeholder PWA icons
// In production, replace with actual designed icons
const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

const generateSVG = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#FF671F" rx="${size * 0.15}"/>
  <text x="50%" y="38%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="${size * 0.15}" font-family="Georgia, serif" font-weight="bold">JAY</text>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="${size * 0.12}" font-family="Georgia, serif" font-weight="bold">SHIVAJI</text>
  <text x="50%" y="75%" dominant-baseline="middle" text-anchor="middle" fill="#FED7AA" font-size="${size * 0.08}" font-family="sans-serif">आरती बुकिंग</text>
</svg>`;

const iconsDir = path.join(__dirname, '..', 'public', 'icons');

sizes.forEach(size => {
  const svg = generateSVG(size);
  fs.writeFileSync(path.join(iconsDir, `icon-${size}x${size}.svg`), svg);
  // For PNG, we'll use the SVG as placeholder. Replace with actual PNGs in production.
  // Renaming to .png for manifest compatibility (browsers handle SVG in icon contexts)
  fs.copyFileSync(
    path.join(iconsDir, `icon-${size}x${size}.svg`),
    path.join(iconsDir, `icon-${size}x${size}.png`)
  );
  console.log(`Generated ${size}x${size} icon`);
});

console.log('Icons generated! Replace with actual PNG icons for production.');
