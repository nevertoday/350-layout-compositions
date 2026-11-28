// Detail page poster: switch to the second version (the poster and both download links follow), open the full-screen
// viewer on it, close it, → goes to the next layout, and the compact ← button next to "No." goes back.
// On a phone the zoom hint is a small icon in the poster frame, below the image, so it covers no poster text.
//   --arg id=196 (a layout with two versions; next id must exist)
export default async function (page) {
  const id = page.args.id || "196";
  const next = String(Number(id) + 1).padStart(3, "0");
  await page.go(`/${id}/`);
  await page.click('#poster-version [data-value="1"]');
  const src = await page.attr("#poster", "src");
  page.check(`version 2 shows ${id}-2`, new RegExp(`${id}-2\\.webp`).test(src || ""), src);
  const links = [await page.attr("#dl", "href"), await page.attr("#dl-webp", "href")];
  page.check("download button and WebP menu item follow version 2", links.every((h) => new RegExp(`${id}-2\\.webp`).test(h || "")), links);
  await page.click("#poster-open");
  await page.waitFor("dialog.xxd-viewer[open]");
  const big = await page.attr("dialog.xxd-viewer img", "src");
  page.check("viewer opens on version 2", new RegExp(`${id}-2\\.webp`).test(big || ""), big);
  await page.shot("viewer");
  await page.press("Escape");
  page.check("Escape closes the viewer", (await page.count("dialog.xxd-viewer[open]")) === 0);
  await page.press("ArrowRight", { nav: true });
  page.check(`→ goes to /${next}/`, (await page.url()) === `/${next}/`, await page.url());
  const prevLabel = await page.attr('.detail-pn a[rel="prev"]', "aria-label");
  page.check(`the ← button is named after ${id}`, (prevLabel || "").includes(id), prevLabel);
  await page.click('.detail-pn a[rel="prev"]', { nav: true });
  page.check(`← button goes back to /${id}/`, (await page.url()) === `/${id}/`, await page.url());
  await page.go(`/${id}/`, { w: 390, h: 844, mobile: true });
  const hint = await page.js(`(() => { const img = document.getElementById("poster").getBoundingClientRect(); const h = document.querySelector(".detail-poster__hint").getBoundingClientRect(); return { below: h.top >= img.bottom, w: Math.round(h.width), op: getComputedStyle(document.querySelector(".detail-poster__hint")).opacity }; })()`);
  page.check("phone zoom hint is a small icon below the image", hint.below && hint.w <= 32 && hint.op === "1", hint);
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
