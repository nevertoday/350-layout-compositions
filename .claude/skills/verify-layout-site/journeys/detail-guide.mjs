// Detail page guide ("深度解说"): every locale that has a translated guide for this layout shows that guide,
// in its own language: the hook as the lead under the name, the right number of steps, advice cards and compare links;
// a compare link opens the neighbour in the same locale; the prompt box's single copy button puts the prompt on the clipboard.
//   --arg id=003            layout to check (default 003)
//   --arg langs=zh,en,ar    locales to check (default: zh plus every locale whose src/i18n/guides/<code>.json has this id)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SITE = new URL("../../../../site/", import.meta.url).pathname;
const { LOCALES } = await import(join(SITE, "src/i18n/locales.js"));
const HAN_FREE = new Set(["en", "ko", "es", "fr", "de", "pt", "ru", "ar"]);
const guideFor = (code, id) => {
  const f = code === "zh" ? join(SITE, "src/data/guides.json") : join(SITE, "src/i18n/guides", `${code}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).layouts?.[id] ?? null : null;
};

export default async function (page) {
  const id = page.args.id || "003";
  const langs = page.args.langs ? page.args.langs.split(",") : LOCALES.map((l) => l.code).filter((c) => guideFor(c, id));
  page.check(`locales with a guide for ${id}: ${langs.join(",")}`, langs.length > 0);
  await page.send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: page.base });
  for (const code of langs) {
    const loc = LOCALES.find((l) => l.code === code);
    const g = guideFor(code, id);
    if (!page.check(`[${code}] guide source exists`, loc && g)) continue;
    const path = `${loc.base}${id}/`;
    await page.go(path);
    page.check(`[${code}] <html lang> is ${loc.lang}`, (await page.attr("html", "lang")) === loc.lang);
    const hook = await page.text(".detail-info > .detail-lead");
    page.check(`[${code}] lead under the name is the ${code} guide's hook`, hook === g.hook.trim(), hook?.slice(0, 80));
    page.check(`[${code}] ${g.steps.length} steps`, (await page.count(".detail-sec .detail-points li")) === g.steps.length);
    page.check(`[${code}] use + avoid cards`, (await page.count(".detail-advice__card")) === [g.use, g.avoid].filter(Boolean).length);
    const compares = await page.count(".detail-compare__item");
    page.check(`[${code}] ${g.compare.length} compare links`, compares === g.compare.length, `${compares}`);
    if (HAN_FREE.has(code)) {
      const han = await page.js(`[...document.querySelectorAll(".detail-lead, .detail-sec")].flatMap((s) => { const c = s.cloneNode(true); c.querySelectorAll('[lang^="zh"],[lang="ja"]').forEach((e) => e.remove()); return (c.innerText.match(/\\p{Script=Han}+/gu) || []); })`);
      page.check(`[${code}] no Chinese left in the guide`, han.length === 0, han.slice(0, 5).join(" "));
    }
    await page.js(`document.querySelector(".detail-sec").scrollIntoView({ block: "start" })`);
    await page.shot(`${code}-${id}-guide`);
    if (code === langs[0] || code === "en") await page.aria(`${code}-${id}`);
    page.check(`[${code}] one copy-prompt button, in the prompt box`, (await page.count("[data-copy-toast]")) === 1 && (await page.count(".detail-prompt-box [data-copy-toast]")) === 1);
    await page.click(".detail-prompt-box__copy");
    const clip = await page.js(`navigator.clipboard.readText().catch((e) => "ERR " + e.message)`);
    const prompt = await page.text(".detail-prompt-box__text");
    page.check(`[${code}] copy prompt puts the shown prompt on the clipboard`, clip === prompt, clip?.slice(0, 80));
    if (g.compare.length) {
      const target = g.compare[0].id;
      await page.click(".detail-compare__item a", { nav: true });
      page.check(`[${code}] first compare link opens ${loc.base}${target}/`, (await page.url()) === `${loc.base}${target}/`, await page.url());
      page.check(`[${code}] neighbour page stays in ${loc.lang}`, (await page.attr("html", "lang")) === loc.lang);
    }
  }
  page.check("no page errors", page.errors.length === 0, page.errors.slice(0, 3).join(" | "));
}
