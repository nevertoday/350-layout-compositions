#!/usr/bin/env node
// Drive the built 350-layout site (site/dist) in headless Chrome and keep the evidence.
//   verify.mjs build                         astro build into site/dist (inputs must already exist; see SKILL.md)
//   verify.mjs start  [--port 4431]          serve site/dist on 127.0.0.1 with serve.mjs (Workers-like routing), in its own process group
//   verify.mjs doctor [--port 4431]          read-only: is the instance ours, up, and serving a fresh build?
//   verify.mjs drive  <journey> [--port 4431] [--out DIR] [--arg k=v ...]
//                                            run journeys/<journey>.mjs (or a path) against the instance
//   verify.mjs stop   [--port 4431]          kill the process group start made, confirm the port is free
// State: site/.build/verify/server-<port>.json. Evidence: site/.build/verify/runs/<journey>-<time>/ (stop keeps it).
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = resolve(SKILL, "../../..");
const SITE = join(REPO, "site");
const DIST = join(SITE, "dist");
const VERIFY = join(SITE, ".build/verify");
const [cmd, ...rest] = process.argv.slice(2);
const flag = (name, dflt) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : dflt; };
const PORT = Number(flag("port", process.env.VERIFY_PORT || 4431));
const BASE = `http://127.0.0.1:${PORT}`;
const STATE = join(VERIFY, `server-${PORT}.json`);
const ASTRO = join(SITE, "node_modules/astro/bin/astro.mjs");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (file, args, opts = {}) => { try { return execFileSync(file, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], ...opts }).trim(); } catch { return ""; } };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const listeners = () => sh("lsof", ["-nP", `-iTCP:${PORT}`, "-sTCP:LISTEN", "-t"]).split("\n").filter(Boolean).map(Number);
const pgid = (pid) => Number(sh("ps", ["-o", "pgid=", "-p", String(pid)]));
const readState = () => (existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : null);
const get = async (path) => { try { const r = await fetch(BASE + path); return { status: r.status, body: await r.text() }; } catch (e) { return { status: 0, body: String(e.message) }; } };
const newest = (dir, skip = /node_modules|\.build|\.cache|dist/) => {
  let t = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (skip.test(p)) continue;
    t = Math.max(t, e.isDirectory() ? newest(p, skip) : statSync(p).mtimeMs);
  }
  return t;
};

async function build() {
  for (const need of ["public/p", "public/t", "../interactive/dist"]) {
    if (!existsSync(join(SITE, need))) { console.error(`✗ ${need} is missing: run \`npm run build\` in site/ once (posters, thumbnails, interactive pages), then use verify.mjs build`); process.exit(1); }
  }
  const t = Date.now();
  execFileSync(process.execPath, [ASTRO, "build"], { cwd: SITE, stdio: ["ignore", "inherit", "inherit"] });
  console.log(`✓ site/dist built in ${((Date.now() - t) / 1000).toFixed(1)}s`);
}

async function start() {
  if (!existsSync(join(DIST, "index.html"))) { console.error("✗ site/dist is empty: run verify.mjs build first"); process.exit(1); }
  const st = readState();
  if (st && alive(st.pid)) { console.error(`✗ port ${PORT} already has our instance (pgid ${st.pid}); run doctor, or stop it first`); process.exit(1); }
  if (listeners().length) { console.error(`✗ port ${PORT} is taken by pid ${listeners().join(",")}, which this skill did not start; pick another --port`); process.exit(1); }
  mkdirSync(VERIFY, { recursive: true });
  const log = join(VERIFY, `server-${PORT}.log`);
  const fd = openSync(log, "w");
  const child = spawn(process.execPath, [join(SKILL, "scripts/serve.mjs"), DIST, String(PORT)], { cwd: SITE, detached: true, stdio: ["ignore", fd, fd] });
  child.unref();
  writeFileSync(STATE, JSON.stringify({ pid: child.pid, port: PORT, base: BASE, startedAt: new Date().toISOString(), head: sh("git", ["-C", REPO, "rev-parse", "--short", "HEAD"]), distBuiltAt: statSync(join(DIST, "index.html")).mtime.toISOString(), log }, null, 1));
  for (let i = 0; i < 240; i++) { // up to 2 minutes: a loaded machine is slow to start node
    const [home, detail] = [await get("/"), await get("/001/")];
    if (home.status === 200 && detail.status === 200 && home.body.includes('lang="zh-CN"')) {
      const owners = listeners();
      if (!owners.length || !owners.every((p) => pgid(p) === child.pid)) { console.error(`✗ port ${PORT} is answered by pid ${owners.join(",")}, not by our process group ${child.pid}`); try { process.kill(-child.pid, "SIGTERM"); } catch {} rmSync(STATE, { force: true }); process.exit(1); }
      console.log(`✓ ready at ${BASE}/ (pgid ${child.pid}, listener ${owners.join(",")}, log ${log})`); return;
    }
    if (!alive(child.pid)) break;
    await sleep(500);
  }
  console.error(`✗ server did not become ready; see ${log}`);
  try { process.kill(-child.pid, "SIGTERM"); } catch {}
  rmSync(STATE, { force: true });
  process.exit(1);
}

async function doctor() {
  const st = readState();
  const rows = [];
  const ok = (good, what) => { rows.push(`${good ? "✓" : "✗"} ${what}`); return good; };
  let usable = ok(!!st, st ? `state ${STATE}` : `no state for port ${PORT}: run verify.mjs start`);
  if (st) {
    usable = ok(alive(st.pid), `process group ${st.pid} ${alive(st.pid) ? "is running" : "is gone"}`) && usable;
    const owners = listeners();
    usable = ok(owners.length > 0 && owners.every((p) => pgid(p) === st.pid), `port ${PORT} listeners ${owners.join(",") || "none"} belong to pgid ${st.pid}`) && usable;
  }
  const home = await get("/");
  usable = ok(home.status === 200 && home.body.includes('lang="zh-CN"'), `GET / → ${home.status}`) && usable;
  const en = await get("/en/001/");
  usable = ok(en.status === 200 && en.body.includes('lang="en"'), `GET /en/001/ → ${en.status}`) && usable;
  const play = await get("/001/play/");
  ok(play.status === 200, `GET /001/play/ → ${play.status}`);
  if (existsSync(join(DIST, "index.html"))) {
    const built = statSync(join(DIST, "index.html")).mtimeMs, src = Math.max(newest(join(SITE, "src")), newest(join(SITE, "public")));
    rows.push(`${built >= src ? "✓" : "!"} site/dist built ${new Date(built).toLocaleString()}${built >= src ? "" : `, older than a source change at ${new Date(src).toLocaleString()}: run verify.mjs build (the running server serves the new files without a restart)`}`);
  }
  const gdir = join(SITE, "src/i18n/guides");
  const guides = existsSync(gdir) ? readdirSync(gdir).filter((f) => f.endsWith(".json")).map((f) => `${f.slice(0, -5)}:${Object.keys(JSON.parse(readFileSync(join(gdir, f), "utf8")).layouts || {}).length}`) : [];
  rows.push(`· translated guides (locale:layouts, of 350): ${guides.join(" ") || "none"}`);
  console.log(rows.join("\n"));
  process.exit(usable ? 0 : 1);
}

async function drive() {
  const name = rest.find((a, i) => !a.startsWith("--") && !rest[i - 1]?.startsWith("--"));
  if (!name) { console.error("usage: verify.mjs drive <journey> [--port N] [--out DIR] [--arg k=v]"); process.exit(2); }
  const file = existsSync(name) ? resolve(name) : join(SKILL, "journeys", `${name.replace(/\.mjs$/, "")}.mjs`);
  if (!existsSync(file)) { console.error(`✗ no journey ${file}`); process.exit(2); }
  const home = await get("/");
  if (home.status !== 200) { console.error(`✗ ${BASE}/ → ${home.status}: run verify.mjs start / doctor first`); process.exit(1); }
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "");
  const label = file.split("/").pop().replace(/\.mjs$/, "");
  const OUT = resolve(flag("out", join(VERIFY, "runs", `${label}-${stamp}`)));
  mkdirSync(OUT, { recursive: true });
  const args = Object.fromEntries(rest.flatMap((a, i) => (rest[i - 1] === "--arg" ? [a.split(/=(.*)/s).slice(0, 2)] : [])));
  const { launch, sleep: wait } = await import(pathToFileURL(join(REPO, "interactive/tools/cdp.mjs")).href);
  const chrome = await launch("verify");
  const { send, js, open, once, errors } = chrome;
  let viewport = { w: 1440, h: 900, dpr: 1, mobile: false };
  const checks = [];
  const log = (o) => appendFileSync(join(OUT, "steps.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...o }) + "\n");
  const url = () => js(`location.pathname + location.search + location.hash`);
  const KEYS = { Escape: ["Escape", 27], ArrowRight: ["ArrowRight", 39], ArrowLeft: ["ArrowLeft", 37], Enter: ["Enter", 13], "=": ["Equal", 187], "-": ["Minus", 189] };
  const page = {
    base: BASE, out: OUT, args, errors, send, js, url, sleep: wait,
    async go(path, v = {}) { viewport = { ...viewport, ...v }; await open(BASE + path, viewport); log({ do: "go", path, viewport, url: await url() }); },
    async reload() { const l = once("Page.loadEventFired"); await send("Page.reload"); await Promise.race([l, wait(15000)]); await wait(300); log({ do: "reload", url: await url() }); },
    async click(sel, { nav = false } = {}) {
      const box = await js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      if (!box) throw new Error(`click: no element matches ${sel} at ${await url()}`);
      const loaded = nav ? once("Page.loadEventFired") : null;
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      await wait(50);
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
      if (loaded) await Promise.race([loaded, wait(15000)]);
      await wait(nav ? 400 : 200);
      log({ do: "click", sel, url: await url() });
    },
    async type(text) { await send("Input.insertText", { text }); await wait(250); log({ do: "type", text, url: await url() }); },
    async press(key, { nav = false } = {}) {
      const [code, vk] = KEYS[key] || [key, 0];
      const loaded = nav ? once("Page.loadEventFired") : null;
      await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, ...(key.length === 1 ? { text: key } : {}) });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk });
      if (loaded) await Promise.race([loaded, wait(15000)]);
      await wait(nav ? 400 : 200);
      log({ do: "press", key, url: await url() });
    },
    async emulate({ colorScheme = "light", reducedMotion = "no-preference", locale } = {}) {
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: colorScheme }, { name: "prefers-reduced-motion", value: reducedMotion }] });
      if (locale) await send("Emulation.setLocaleOverride", { locale });
      log({ do: "emulate", colorScheme, reducedMotion, locale });
    },
    text: (sel) => js(`document.querySelector(${JSON.stringify(sel)})?.textContent.trim() ?? null`),
    texts: (sel) => js(`[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => e.textContent.trim())`),
    count: (sel) => js(`document.querySelectorAll(${JSON.stringify(sel)}).length`),
    attr: (sel, name) => js(`document.querySelector(${JSON.stringify(sel)})?.getAttribute(${JSON.stringify(name)}) ?? null`),
    async waitFor(sel, ms = 5000) { for (let t = 0; t < ms; t += 100) { if (await js(`!!document.querySelector(${JSON.stringify(sel)})`)) return true; await wait(100); } return false; },
    async shot(name) { const { data } = await send("Page.captureScreenshot", { format: "png" }); const f = join(OUT, `${name}.png`); writeFileSync(f, Buffer.from(data, "base64")); log({ do: "shot", file: f, url: await url() }); return f; },
    async aria(name) {
      const { nodes } = await send("Accessibility.getFullAXTree");
      const lines = nodes.filter((n) => !n.ignored && n.name?.value && !["StaticText", "InlineTextBox", "generic", "none"].includes(n.role?.value)).map((n) => `${n.role.value} "${n.name.value.replace(/\s+/g, " ").slice(0, 160)}"`);
      const f = join(OUT, `${name}.aria.txt`); writeFileSync(f, lines.join("\n") + "\n"); log({ do: "aria", file: f, url: await url() }); return f;
    },
    check(label, pass, detail = "") { checks.push({ label, pass: !!pass, detail }); log({ check: label, pass: !!pass, detail }); console.log(`${pass ? "✓" : "✗"} ${label}${detail && !pass ? ` — ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); return !!pass; },
  };
  let crash = null;
  try { await (await import(pathToFileURL(file).href)).default(page); } catch (e) { crash = e; console.error(`✗ journey crashed: ${e.message}`); try { await page.shot("crash"); } catch {} }
  chrome.kill();
  const failed = checks.filter((c) => !c.pass);
  const result = { journey: label, base: BASE, head: sh("git", ["-C", REPO, "rev-parse", "--short", "HEAD"]), args, checks: checks.length, failed: failed.map((c) => c.label), pageErrors: errors, crash: crash?.message ?? null, pass: !crash && checks.length > 0 && failed.length === 0 };
  writeFileSync(join(OUT, "result.json"), JSON.stringify(result, null, 1) + "\n");
  console.log(`${result.pass ? "PASS" : "FAIL"} ${label}: ${checks.length - failed.length}/${checks.length} checks; evidence ${OUT}`);
  process.exit(result.pass ? 0 : 1);
}

async function stop() {
  const st = readState();
  if (!st) { console.log(`no instance recorded on port ${PORT}`); }
  else {
    try { process.kill(-st.pid, "SIGTERM"); } catch {}
    for (let i = 0; i < 20 && alive(st.pid); i++) await sleep(250);
    if (alive(st.pid)) { try { process.kill(-st.pid, "SIGKILL"); } catch {} }
    rmSync(STATE, { force: true });
  }
  await sleep(300);
  const left = listeners();
  if (left.length) { console.error(`✗ port ${PORT} still has listeners ${left.join(",")}${st && left.some((p) => pgid(p) === st.pid) ? "" : " (not ours; left alone)"}`); process.exit(1); }
  console.log(`✓ port ${PORT} is free; evidence kept under ${join(VERIFY, "runs")}`);
}

const cmds = { build, start, doctor, drive, stop };
if (!cmds[cmd]) { console.error("usage: verify.mjs build | start | doctor | drive <journey> | stop   [--port N]"); process.exit(2); }
await cmds[cmd]();
