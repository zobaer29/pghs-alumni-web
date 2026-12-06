const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
require("@next/env").loadEnvConfig(path.join(__dirname, ".."), false);
const root = path.join(__dirname, "../out");
const hashes = new Set();
function scan(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) scan(file);
    else if (entry.name.endsWith(".html")) {
      const html = fs.readFileSync(file, "utf8");
      for (const match of html.matchAll(
        /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
      )) {
        if (!/\bsrc\s*=/i.test(match[1]) && match[2])
          hashes.add(
            `'sha256-${createHash("sha256").update(match[2]).digest("base64")}'`,
          );
      }
    }
  }
}
scan(root);
const api = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
  : "";
const policy = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${api}`.trim(),
  "frame-src https://www.youtube.com https://maps.google.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");
const headers = {
  "Content-Security-Policy": policy,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
fs.writeFileSync(
  path.join(root, "_headers"),
  "/*\n" +
    Object.entries(headers)
      .map(([key, value]) => `  ${key}: ${value}\n`)
      .join(""),
);
fs.writeFileSync(
  path.join(root, "security-headers.conf"),
  Object.entries(headers)
    .map(([key, value]) => `add_header ${key} "${value}" always;\n`)
    .join(""),
);
console.log(
  `Generated security headers for ${hashes.size} static inline script hashes.`,
);
