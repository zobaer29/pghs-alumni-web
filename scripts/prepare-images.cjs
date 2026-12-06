const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const root = path.join(__dirname, "..");
const sources = {
  aerial: "cd582b87-afa1-4463-aba9-543a05d0ac2c.jpg",
  panorama: "our schiool hero.jpg",
  heritage: "oldcampus.jpg",
  flag: "flag_stand.jpg",
  courtyard: "school2.jpeg",
  crest: "logo.png",
};
(async () => {
  const output = path.join(root, "public/img/optimized");
  await fs.mkdir(output, { recursive: true });
  const manifest = {};
  for (const [key, filename] of Object.entries(sources)) {
    const input = path.join(root, "public/img", filename);
    const { width, height } = await sharp(input).rotate().metadata();
    const widths = [
      ...new Set([
        ...(key === "crest"
          ? [48, 96, 192]
          : [360, 640, 960, 1280, 1600]
        ).filter((w) => w < width),
        Math.min(width, key === "crest" ? 250 : 1920),
      ]),
    ].sort((a, b) => a - b);
    const variants = [];
    for (const size of widths) {
      const name = `${key}-${size}.webp`;
      const result = await sharp(input)
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toFile(path.join(output, name));
      variants.push({ src: `/img/optimized/${name}`, width: result.width });
    }
    manifest[key] = { width, height, src: variants.at(-1).src, variants };
  }
  await fs.writeFile(
    path.join(root, "src/lib/static-images.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  console.log(
    `Prepared ${Object.keys(manifest).length} school images with responsive WebP sizes.`,
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
