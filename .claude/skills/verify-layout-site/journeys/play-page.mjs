// Interactive page: the detail page's 「互动版」 button opens /<id>/play/, which draws a canvas without errors and carries
// the site's back link (#xxd-play-back, "← <id> <name>") that returns to /<id>/; it fades out after scrolling.
// Localized detail pages link to the same Chinese page with hreflang=zh-CN.
//   --arg id=001
export default async function (page) {
  const id = page.args.id || "001";
  await page.go(`/${id}/`);
  page.check(`/${id}/ has the 互动版 button`, (await page.attr("#play", "href")) === `/${id}/play/`);
  await page.click("#play", { nav: true });
  page.check(`button lands on /${id}/play/`, (await page.url()).startsWith(`/${id}/play/`), await page.url());
  await page.sleep(2500);
  page.check("play page draws a canvas", (await page.count("canvas")) > 0);
  const bar = await page.js(`(() => { const a = document.getElementById("xxd-play-back"); if (!a) return null; const r = a.getBoundingClientRect(); return { href: a.getAttribute("href"), text: a.textContent, top: Math.round(r.top), left: Math.round(r.left), bottom: Math.round(r.bottom), away: a.hasAttribute("data-away") }; })()`);
  page.check(`back link points at /${id}/ and names ${id}`, bar && bar.href === `/${id}/` && bar.text.includes(id) && !bar.away, bar);
  page.check("back link sits in the top-left band", bar && bar.top >= 0 && bar.bottom <= 32 && bar.left < 16, bar);
  await page.shot(`play-${id}`);
  await page.js(`scrollTo(0, 600)`);
  await page.sleep(400);
  page.check("back link fades out after scrolling", await page.js(`document.getElementById("xxd-play-back").hasAttribute("data-away")`));
  await page.go(`/${id}/play/`, { w: 390, h: 844, mobile: true });
  await page.sleep(800);
  await page.shot(`play-${id}-phone`);
  await page.click("#xxd-play-back", { nav: true });
  page.check(`back link returns to /${id}/`, (await page.url()) === `/${id}/`, await page.url());
  page.check("play page has no errors", page.errors.length === 0, page.errors.join(" | "));
  await page.go(`/en/${id}/`);
  page.check("/en/ button points at the Chinese page with hreflang=zh-CN", (await page.attr("#play", "href")) === `/${id}/play/` && (await page.attr("#play", "hreflang")) === "zh-CN");
}
