import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const chromePath = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const shotDir = process.env.SHOT_DIR || "";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const rel = url.pathname === "/" ? "index.html" : "." + url.pathname;
  const file = path.resolve(root, rel);
  if (!file.startsWith(root)) {
    res.statusCode = 403;
    res.end("forbidden");
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.end("not found");
      return;
    }
    res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
    res.end(data);
  });
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "phish-smoke-"));
const debugPort = 9500 + Math.floor(Math.random() * 300);

const chrome = spawn(chromePath, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--window-size=1280,900",
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profile}`,
  "about:blank",
], { stdio: "ignore" });

let ws;
let nextId = 0;
const pending = new Map();
const errors = [];

function send(method, params = {}) {
  const id = ++nextId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "JS exception");
  }
  return result.result.value;
}

async function waitForEndpoint() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (response.ok) return response.json();
    } catch (err) {
      /* Chrome is still starting */
    }
    await sleep(200);
  }
  throw new Error("Chrome did not expose the DevTools endpoint");
}

async function navigate(url) {
  await send("Page.navigate", { url });
  for (let i = 0; i < 50; i += 1) {
    const state = await evaluate("document.readyState");
    if (state === "complete") return;
    await sleep(100);
  }
  throw new Error("Page did not finish loading: " + url);
}

function assert(condition, message) {
  if (!condition) throw new Error("FAILED: " + message);
  console.log("ok · " + message);
}

async function click(selector) {
  const ok = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.click();
    return true;
  })()`);
  if (!ok) throw new Error("Missing element: " + selector);
  await sleep(90);
}

async function screenshot(name) {
  if (!shotDir) return;
  fs.mkdirSync(shotDir, { recursive: true });
  const res = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(shotDir, name), Buffer.from(res.data, "base64"));
}

try {
  const targets = await waitForEndpoint();
  const page = targets.find((target) => target.type === "page");
  assert(page, "Chrome exposes a page tab");

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") {
      errors.push(message.params.exceptionDetails.text || "uncaught exception");
    }
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await navigate(base);

  // Home + interactive teaser
  assert(await evaluate("document.title") === "Can You Spot the Phish?", "title is correct");
  assert(await evaluate("!!document.querySelector('.hero-demo')"), "home shows interactive URL teaser");
  await click('[data-action="hero-real"]');
  assert((await evaluate("document.querySelector('.demo-pill').textContent")).includes("OFFICIAL"), "hero URL teaser toggles to real site");
  await click('[data-action="hero-fake"]');
  await click('[data-demo-seg="domain"]');
  assert((await evaluate("document.querySelector('.demo-caption').textContent")).includes("secure-login.test"), "hero URL segment explains real owner");
  await screenshot("01-home.png");

  // Inbox (6 emails)
  await click('[data-action="start"]');
  assert(await evaluate("document.querySelectorAll('.email-card').length") === 6, "inbox shows 6 emails");
  await screenshot("02-inbox.png");

  // Scenario 1: NovaBank (full forensic flow)
  await evaluate("document.querySelectorAll('.email-card')[0].click()");
  await sleep(90);
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("Urgent"), "NovaBank email opens");
  await click('[data-action="toggle-xray-body"]');
  await click('[data-clue="nb-urgency"]');
  await click('[data-clue="nb-otp"]');
  await click('[data-action="inspect-sender"]');
  assert(await evaluate("!!document.querySelector('.sender-panel')"), "sender panel opens with auth badges");
  await click('[data-action="inspect-link"]');
  assert(await evaluate("!!document.querySelector('.link-panel')"), "link panel opens");
  await click('[data-action="inspect-headers"]');
  assert(await evaluate("!!document.querySelector('.raw-headers')"), "raw headers viewer opens");
  await screenshot("03-email-novabank.png");

  // Browser sandbox + X-Ray + cert popover + form flow + modal
  await click('[data-action="open-link"]');
  assert((await evaluate("document.querySelector('.url-text').textContent")).includes("secure-login.test"), "browser shows fake login URL");
  await click('[data-action="inspect-url"]');
  assert(await evaluate("!!document.querySelector('.url-panel')"), "URL anatomy panel opens");
  await click('[data-action="inspect-cert"]');
  assert(await evaluate("!!document.querySelector('.cert-popover')"), "certificate popover opens");
  await click('[data-action="inspect-form"]');
  assert(await evaluate("!!document.querySelector('.data-flow')"), "form data-flow X-Ray opens");
  await screenshot("04-browser-xray.png");
  await click('[data-action="inspect-cert"]'); // close popover
  await click('#fake-form button[type="submit"]');
  assert((await evaluate("document.querySelector('.modal h2').textContent")).includes("got phished"), "fake form triggers intercepted phished modal");
  assert(await evaluate("!!document.querySelector('.payload-preview')"), "modal shows redacted payload preview");
  await click('.modal [data-action="close-modal"]');
  await click('[data-action="report-phishing"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("caught"), "NovaBank correctly reported");
  assert((await evaluate("document.querySelector('.feedback').textContent")).includes("6/6 clues"), "all 6 NovaBank clues logged");

  // Scenario 2: ParcelAlert (report right from email -> safe-move bonus!)
  await click('[data-action="next-case"]');
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("package"), "ParcelAlert opens");
  await click('[data-action="report-phishing"]');
  assert((await evaluate("document.querySelector('.feedback').textContent")).includes("Safe-move bonus"), "safe-move bonus awarded when reporting without clicking");

  // Scenario 3: CloudBox (legit)
  await click('[data-action="next-case"]');
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("storage"), "CloudBox opens");
  await click('[data-action="this-is-safe"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("legit"), "CloudBox marked safe");

  // Scenario 4: CampusPass (typosquat + double-extension attachment)
  await click('[data-action="next-case"]');
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("tuition"), "CampusPass opens");
  await click('[data-action="inspect-attach"]');
  assert(await evaluate("!!document.querySelector('.attach-panel')"), "double-extension attachment inspection opens");
  await click('[data-action="inspect-headers"]');
  await click('[data-action="report-phishing"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("caught"), "CampusPass correctly reported");

  // Scenario 5: PulseMail (real urgent security alert!)
  await click('[data-action="next-case"]');
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("Lisbon"), "PulseMail opens");
  await click('[data-action="this-is-safe"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("legit"), "PulseMail correctly marked safe");

  // Scenario 6: Streamly (brand in path + SPF pass on fake domain)
  await click('[data-action="next-case"]');
  assert((await evaluate("document.querySelector('.email-subject-line').textContent")).includes("3 free months"), "Streamly opens");
  await click('[data-action="open-link"]');
  await click('[data-action="report-phishing"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("caught"), "Streamly correctly reported");

  // Summary + persistence
  await click('[data-action="see-results"]');
  assert((await evaluate("document.querySelector('.summary-score-ring strong').textContent")).trim() === "6/6", "summary shows 6/6");
  const stored = await evaluate("localStorage.getItem('can-you-spot-the-phish-v2')");
  assert(stored && stored.includes('"bestScore":6'), "localStorage saves v2 bestScore 6");
  await screenshot("05-summary.png");

  // Interactive URL Lab
  await click('[data-nav="lab"]');
  assert(await evaluate("!!document.querySelector('.lab-bar')"), "URL Lab renders interactive builder");
  await click('[data-lab-preset="path"]');
  assert((await evaluate("document.querySelector('.lab-verdict').textContent")).includes("billing-check.test"), "URL Lab preset updates verdict dynamically");
  await click('[data-quiz-opt="verify-session.test"]');
  assert((await evaluate("document.querySelector('.spot-feedback').textContent")).includes("Spot on"), "URL Lab spot quiz grades correctly");
  await screenshot("06-url-lab.png");

  // False alarm path check (start fresh from URL Lab CTA)
  await click('[data-action="start"]');
  await evaluate("document.querySelectorAll('.email-card')[2].click()");
  await sleep(90);
  await click('[data-action="report-phishing"]');
  assert((await evaluate("document.querySelector('.feedback h1').textContent")).includes("False alarm"), "false alarm feedback renders for legit email");
  assert(await evaluate("document.querySelector('.feedback').classList.contains('is-wrong')"), "false alarm uses wrong state");

  assert(errors.length === 0, "no uncaught runtime exceptions");
  console.log("SMOKE_OK");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.close();
  await sleep(700);
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  } catch (err) {
    /* Windows may keep the profile open for a moment */
  }
}
