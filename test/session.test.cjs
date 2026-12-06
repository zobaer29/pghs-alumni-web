const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { createRoot } = require("react-dom/client");
const { JSDOM } = require("jsdom");

test("a delayed session restore cannot overwrite a newer login, and outages retry", async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: "http://localhost:3000/#directory",
  });
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  let resolveSession;
  let attempts = 0;
  let fail = false;
  let retry;
  const originalTimeout = global.setTimeout;
  global.setTimeout = (fn, ms, ...args) => {
    if (ms === 5000) {
      retry = fn;
      return 12345;
    }
    return originalTimeout(fn, ms, ...args);
  };
  const api = {
    apiUrl: (url) => url,
    parseJsonResponse: (res) => res.json(),
    apiFetch: async (url) => {
      if (url === "/api/auth/me") {
        attempts++;
        if (fail) return { ok: false, status: 503 };
        return new Promise((resolve) => {
          resolveSession = resolve;
        });
      }
      return { ok: true, json: async () => [] };
    },
  };
  const output = {};
  new Function(
    "exports",
    "require",
    ts.transpile(
      fs.readFileSync(
        path.join(__dirname, "../src/hooks/useHomePage.ts"),
        "utf8",
      ),
      { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    ),
  )(output, (name) =>
    name === "@/lib/api" ? api : name === "@/lib/alerts" ? {} : require(name),
  );
  let hook;
  function Harness() {
    hook = output.useHomePage();
    return null;
  }
  let root = createRoot(document.getElementById("root"));
  try {
    await React.act(async () => root.render(React.createElement(Harness)));
    await React.act(async () =>
      hook.handleAuthSuccess({ user: { id: "new-login" } }),
    );
    await React.act(async () => resolveSession({ ok: false, status: 401 }));
    assert.equal(hook.currentUser.id, "new-login");
    await React.act(async () => root.unmount());
    fail = true;
    root = createRoot(document.getElementById("root"));
    await React.act(async () => root.render(React.createElement(Harness)));
    assert.equal(typeof retry, "function");
    const before = attempts;
    fail = false;
    await React.act(async () => {
      retry();
    });
    assert.equal(attempts, before + 1);
    await React.act(async () =>
      resolveSession({
        ok: true,
        status: 200,
        json: async () => ({ user: { id: "restored" } }),
      }),
    );
    assert.equal(hook.currentUser.id, "restored");
  } finally {
    await React.act(async () => root.unmount());
    global.setTimeout = originalTimeout;
    dom.window.close();
  }
});
