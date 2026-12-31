import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
// Simulate a saved profile from before countdown customization.
const src = readFileSync("src/core/model.ts", "utf8");
const data = Function(
  stripTypeScriptTypes(
    src
      .slice(
        src.indexOf("export const types"),
        src.indexOf("export function upgrade"),
      )
      .replaceAll("export ", ""),
  ) + ";return defaults",
)();
data.ready = true;
data.design.cursor = 2;
data.salah.enabled = false;
data.dhikr.seconds = 30;
for (let k of ["dhikr", "salah", "ayah"])
  for (let prop of ["countdown", "direction", "weight", "placement"])
    delete data[k][prop];
const d = resolve(".output/chrome-mv3");
const b = await chromium.launchPersistentContext("", {
  channel: process.env.TEST_CHANNEL || "msedge",
  headless: true,
  args: ["--disable-extensions-except=" + d, "--load-extension=" + d],
});
try {
  const w = b.serviceWorkers()[0] || (await b.waitForEvent("serviceworker"));
  await w.evaluate((prefs) => chrome.storage.local.set({ prefs }), data);
  for (const mode of ["light", "dark", "clay"]) {
    data.design.mode = mode;
    await w.evaluate((prefs) => chrome.storage.local.set({ prefs }), data);
    let p = await b.newPage();
    p.setDefaultTimeout(3000);
    p.on("pageerror", (e) => {
      throw e;
    });
    await p.goto(new URL("options.html", w.url()).href);
    await p.waitForTimeout(500);
    await p.getByText("Floating card", { exact: true }).click();

    for (let [idx, key] of ["beads", "crescent", "trace"].entries()) {
      await p.locator(".reminderCards button").nth(idx).click();
      await p.getByText("Floating card", { exact: true }).click();
      const st = p.getByLabel("Countdown style");
      if ((await st.inputValue()) !== key) throw Error(key);
      for (const style of [
        "line",
        "beads",
        "arches",
        "crescent",
        "ring",
        "trace",
        key,
      ]) {
        await st.selectOption(style);
        await p.waitForTimeout(45);
        if (
          (await p.locator(".sample > div[aria-hidden=true]").count()) !==
          (style === "trace" ? 2 : 1)
        )
          throw Error(style);
      }
      await p
        .getByLabel("Preview state")
        .selectOption(["idle", "hover", "busy"][idx]);
      if (["light", "dark", "clay"][idx] === mode) {
        await p.waitForTimeout(420);
        await p
          .locator(".livePanel")
          .screenshot({ path: ".output/card" + idx + ".png" });
      }
      await st.selectOption(["arches", "ring", "line"][idx]);
    }
    for (let i = 0; i < 3; i++) {
      await p.locator(".reminderCards button").nth(i).click();
      await p.getByText("Floating card", { exact: true }).click();
      assert.equal(
        await p.getByLabel("Countdown style").inputValue(),
        ["arches", "ring", "line"][i],
      );
    }
    await p.setViewportSize({ width: 390, height: 844 });
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= 390));
    console.log(mode, "passed");
    await p.close();
  }
  let q = await b.newPage();
  await q.route("http://localhost:8222/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<style>body>*{display:block;width:160px;height:60px}</style><div>normal</div><button>click</button><div aria-busy=true>loading</div><textarea></textarea>",
    }),
  );
  await q.goto("http://localhost:8222/");
  await q.waitForTimeout(350);
  for (const [y, expected] of [
    [25, "idle"],
    [85, "hover"],
    [145, "busy"],
    [215, null],
  ]) {
    await q.mouse.move(40, y);
    assert.equal(
      await q.evaluate(
        () =>
          document
            .querySelector("[data-dikr-pointer]")
            ?.getAttribute("data-dikr-pointer") ?? null,
      ),
      expected,
    );
    if (expected === "hover") {
      await q.mouse.down();
      assert.equal(
        await q.locator("button").getAttribute("data-dikr-pointer"),
        "press",
      );
      await q.mouse.up();
    }
  }
  await q.mouse.move(40, 85);
  await q
    .locator("button")
    .evaluate((el) => el.setAttribute("aria-busy", "true"));
  assert.equal(
    await q.locator("button").getAttribute("data-dikr-pointer"),
    "busy",
  );
  await q.locator("button").evaluate((el) => el.removeAttribute("aria-busy"));
  assert.equal(
    await q.locator("button").getAttribute("data-dikr-pointer"),
    "hover",
  );
  const render = () =>
    w.evaluate(async () => {
      let [tab] = await chrome.tabs.query({ url: "http://localhost:8222/*" });
      const card = {
        title: "Test",
        kind: "dhikr",
        duration: 30000,
        expires: Date.now() + 30000,
      };
      await chrome.tabs.sendMessage(tab.id, { type: "render", card });
    });
  await render();
  const host = q.locator("html > div").last();
  await host.waitFor({ state: "attached", timeout: 2000 });
  const old = await host.elementHandle();
  for (let i = 0; i < 20; i++) await q.mouse.move(30 + i * 5, 20 + i * 2);
  await render();
  assert.ok(await old.evaluate((el) => el.isConnected));
  console.log("Host stable, dynamic busy state passed");
} finally {
  await b.close();
}
