// "更多" menu: appearance → dark persists; language submenu keeps the same layout id; Arabic is right-to-left.
export default async function (page) {
  await page.go("/001/");
  await page.click("#frame-more-btn");
  await page.click('#frame-theme [data-value="dark"]');
  page.check("dark theme applies", (await page.attr("html", "data-theme")) === "dark", await page.attr("html", "data-theme"));
  await page.reload();
  page.check("dark theme survives a reload", (await page.attr("html", "data-theme")) === "dark");
  await page.shot("dark-001");
  await page.click("#frame-more-btn");
  await page.click('#frame-more [data-submenu="frame-langs"]');
  await page.click('#frame-langs [data-lang="en"]', { nav: true });
  page.check("language → English lands on /en/001/", (await page.url()) === "/en/001/", await page.url());
  page.check("English page is lang=en", (await page.attr("html", "lang")) === "en");
  await page.go("/ar/001/");
  page.check("Arabic page is dir=rtl", (await page.attr("html", "dir")) === "rtl");
  await page.shot("ar-001");
  await page.aria("ar-001");
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
