// Interactive page: the detail page's 「互动版」 entry opens /<id>/play/, which draws a canvas without errors;
// localized detail pages link to the same Chinese page with hreflang=zh-CN; the gallery card carries the play mark.
//   --arg id=001
export default async function (page) {
  const id = page.args.id || "001";
  await page.go(`/${id}/`);
  page.check(`/${id}/ has the 互动版 entry`, (await page.attr("#play", "href")) === `/${id}/play/`);
  await page.click("#play", { nav: true });
  page.check(`entry lands on /${id}/play/`, (await page.url()).startsWith(`/${id}/play/`), await page.url());
  await page.sleep(2500);
  page.check("play page draws a canvas", (await page.count("canvas")) > 0);
  await page.shot(`play-${id}`);
  page.check("play page has no errors", page.errors.length === 0, page.errors.join(" | "));
  await page.go(`/en/${id}/`);
  page.check("/en/ entry points at the Chinese page with hreflang=zh-CN", (await page.attr("#play", "href")) === `/${id}/play/` && (await page.attr("#play", "hreflang")) === "zh-CN");
  await page.go("/");
  page.check(`gallery card ${id} carries the play mark`, (await page.count(`#atlas-grid .atlas-card[data-id="${id}"] .atlas-card__play`)) === 1);
}
