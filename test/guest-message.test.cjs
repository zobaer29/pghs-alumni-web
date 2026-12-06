const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { createRoot } = require("react-dom/client");
const { JSDOM } = require("jsdom");

function load(file, requireModule = require) {
  const output = {};
  new Function(
    "exports",
    "require",
    ts.transpileModule(fs.readFileSync(path.join(__dirname, file), "utf8"), {
      fileName: file,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText,
  )(output, requireModule);
  return output;
}

test("guest form sends verified API requests and displays server errors before retrying", async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: "http://localhost:3000",
  });
  global.window = dom.window;
  global.document = dom.window.document;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const originalFetch = global.fetch;
  const calls = [];
  let fail = true;
  global.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(
      JSON.stringify(
        fail
          ? { message: "Too many messages. Try again shortly." }
          : { id: "saved" },
      ),
      {
        status: fail ? 429 : 201,
        headers: { "Content-Type": "application/json" },
      },
    );
  };
  const api = load("../src/lib/api.ts");
  const { GuestMessageSection } = load(
    "../src/components/GuestMessageSection.tsx",
    (name) => (name === "@/lib/api" ? api : require(name)),
  );
  const root = createRoot(document.getElementById("root"));
  try {
    await React.act(async () =>
      root.render(React.createElement(GuestMessageSection)),
    );
    await React.act(async () =>
      document
        .querySelector("form")
        .dispatchEvent(
          new dom.window.Event("submit", { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(calls[0].init.headers.get("X-Alumni-Request"), "1");
    assert.equal(calls[0].init.credentials, "include");
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /Too many messages/,
    );
    assert.equal(
      document.querySelector('button[type="submit"]').disabled,
      false,
    );
    fail = false;
    await React.act(async () =>
      document
        .querySelector("form")
        .dispatchEvent(
          new dom.window.Event("submit", { bubbles: true, cancelable: true }),
        ),
    );
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /Message received/,
    );
  } finally {
    await React.act(async () => root.unmount());
    global.fetch = originalFetch;
    dom.window.close();
    delete global.window;
    delete global.document;
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
