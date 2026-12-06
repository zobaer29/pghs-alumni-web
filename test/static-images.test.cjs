const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const root = path.join(__dirname, "..");
const images = require("../src/lib/static-images.json");

test("responsive image variants exist, match their descriptors, and never upscale originals", async () => {
  for (const [name, image] of Object.entries(images)) {
    assert.ok(image.variants.length > 1, name);
    let previous = 0;
    for (const variant of image.variants) {
      const file = path.join(root, "public", variant.src);
      const metadata = await sharp(file).metadata();
      assert.equal(metadata.format, "webp");
      assert.equal(metadata.width, variant.width);
      assert.ok(variant.width > previous && variant.width <= image.width, name);
      assert.ok(
        Math.abs(
          metadata.height / metadata.width - image.height / image.width,
        ) < 0.01,
        name,
      );
      previous = variant.width;
    }
    assert.equal(image.src, image.variants.at(-1).src);
  }
});

test("every hardcoded public image reference resolves to a real file", () => {
  function scan(directory) {
    for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, item.name);
      if (item.isDirectory()) scan(file);
      else if (/\.(tsx?|css|json)$/.test(item.name)) {
        const source = fs.readFileSync(file, "utf8");
        for (const match of source.matchAll(
          /\/img\/[a-zA-Z0-9_./ -]+\.(?:webp|png|jpe?g|svg)/g,
        )) {
          assert.ok(
            fs.existsSync(path.join(root, "public", match[0])),
            `${file}: ${match[0]}`,
          );
        }
      }
    }
  }
  scan(path.join(root, "src"));
});
