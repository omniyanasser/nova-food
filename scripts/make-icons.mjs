// Generates the favicon, apple icon, web logo and OG image from the original logo.
// Run from the project folder with: node scripts/make-icons.mjs
import sharp from "sharp";

const logo = "assets/logo.webp"; // original 1024x1024 logo

await sharp(logo).resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile("app/icon.png");
await sharp(logo).resize(180, 180).flatten({ background: "#141414" }).png().toFile("app/apple-icon.png");
await sharp(logo).resize(512, 512).webp({ quality: 88 }).toFile("public/logo-512.webp");

// 1200x630 social preview: logo on the left, hero photo on the right.
const hero = await sharp("public/images/hero.jpg").resize(600, 630, { fit: "cover" }).toBuffer();
const mark = await sharp(logo).resize(420, 420).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#141414" } })
  .composite([
    { input: hero, left: 600, top: 0 },
    { input: mark, left: 90, top: 105 },
  ])
  .jpeg({ quality: 86 })
  .toFile("app/opengraph-image.jpg");

console.log("icons generated");
