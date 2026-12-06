const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const { JSDOM } = require("jsdom");
const dom = new JSDOM("");
global.window = dom.window;
const output = {};
new Function(
  "exports",
  "require",
  ts.transpile(
    fs.readFileSync(path.join(__dirname, "../src/lib/safe-html.ts"), "utf8"),
    { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  ),
)(output, require);
const { safeHtml } = output;

test("formatting, links and entities survive sanitization", () => {
  const source =
    '<p>Alumni &amp; friends <strong>together</strong> <a href="https://example.com">visit</a></p>';
  assert.equal(safeHtml(source), source);
  assert.equal(safeHtml(safeHtml(source)), source);
});

test("scripts, attributes, SVG, unsafe URLs and malformed markup remain inert", () => {
  const payloads = [
    "<img src=x onerror=alert(1)>",
    "<svg onload=alert(1)>",
    '<p onclick="evil()">x</p>',
    "<script>alert(1)</script>",
    '<a href="javascript:evil()">link</a>',
    '<a href="data:text/html,evil">link</a>',
    "&#60;img src=x onerror=evil()&#62;",
    "&lt;img src=x onerror=evil()&gt;",
    "<style>body{display:none}</style>",
    '<iframe srcdoc="<script>evil()</script>">',
    '<math><mtext><table><mglyph><style><!--</style><img title="--><img src=1 onerror=alert(1)>">',
  ];
  for (const payload of payloads) {
    const container = dom.window.document.createElement("div");
    container.innerHTML = safeHtml(payload);
    for (const node of container.querySelectorAll("*")) {
      assert.ok(
        [
          "P",
          "BR",
          "STRONG",
          "B",
          "EM",
          "I",
          "U",
          "H2",
          "H3",
          "UL",
          "OL",
          "LI",
          "BLOCKQUOTE",
          "A",
        ].includes(node.tagName),
      );
      for (const attribute of node.attributes)
        assert.ok(["href", "title"].includes(attribute.name));
      assert.ok(!/^(javascript|data):/i.test(node.getAttribute("href") || ""));
    }
  }
});
