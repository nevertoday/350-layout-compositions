// Detail page poster: switch to the second version, open the full-screen viewer on it, close it, → goes to the next layout.
//   --arg id=196 (a layout with two versions; next id must exist)
export default async function (page) {
  const id = page.args.id || "196";
  const next = String(Number(id) + 1).padStart(3, "0");
  await page.go(`/${id}/`);
  await page.click('#poster-version [data-value="1"]');
  const src = await page.attr("#poster", "src");
  page.check(`version 2 shows ${id}-2`, new RegExp(`${id}-2\\.webp`).test(src || ""), src);
  await page.click("#poster-open");
  await page.waitFor("dialog.xxd-viewer[open]");
  const big = await page.attr("dialog.xxd-viewer img", "src");
  page.check("viewer opens on version 2", new RegExp(`${id}-2\\.webp`).test(big || ""), big);
  await page.shot("viewer");
  await page.press("Escape");
  page.check("Escape closes the viewer", (await page.count("dialog.xxd-viewer[open]")) === 0);
  await page.press("ArrowRight", { nav: true });
  page.check(`→ goes to /${next}/`, (await page.url()) === `/${next}/`, await page.url());
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
