// 大图 / 小图 on the gallery: default large is 4 columns at 1440; 小图 makes 6 and is saved as { density: "small" };
// it survives a reload; on a 390 phone large is 2 columns and small 3; an old stored shape reads as large.
export default async function (page) {
  const state = () => page.js(`(() => { const g = document.getElementById("atlas-grid"); const on = document.querySelector('#atlas-density [aria-checked="true"]'); return { density: g.dataset.density, columns: getComputedStyle(g).gridTemplateColumns.split(" ").length, checked: on && on.dataset.value, stored: localStorage.getItem("xxd-layout-view") }; })()`);
  await page.go("/");
  const start = await state();
  page.check("default is 大图: 4 columns at 1440, 大图 checked", start.density === "large" && start.columns === 4 && start.checked === "large", start);
  await page.click('#atlas-density [data-value="small"]');
  const small = await state();
  page.check("小图 makes 6 columns and stores { density: small }", small.density === "small" && small.columns === 6 && small.checked === "small" && small.stored === JSON.stringify({ density: "small" }), small);
  await page.shot("small");
  await page.reload();
  const after = await state();
  page.check("reload keeps 小图", after.density === "small" && after.columns === 6 && after.checked === "small", after);
  await page.go("/", { w: 390, h: 844, mobile: true });
  const phoneSmall = await state();
  page.check("phone 小图 is 3 columns", phoneSmall.density === "small" && phoneSmall.columns === 3, phoneSmall);
  await page.click('#atlas-density [data-value="large"]');
  const phoneLarge = await state();
  page.check("phone 大图 is 2 columns", phoneLarge.density === "large" && phoneLarge.columns === 2 && phoneLarge.stored === JSON.stringify({ density: "large" }), phoneLarge);
  const firstCard = await page.js(`document.querySelector("#atlas-grid .atlas-card").getBoundingClientRect().top`);
  page.check("phone first screen shows a poster card", firstCard < 844, `${Math.round(firstCard)}`);
  await page.shot("phone-large");
  await page.js(`localStorage.setItem("xxd-layout-view", JSON.stringify({ view: "wall", cols: 5, group: "none" }))`);
  await page.go("/", { w: 1440, h: 900, mobile: false });
  const legacy = await state();
  page.check("an old stored shape reads as 大图 (4 columns)", legacy.density === "large" && legacy.columns === 4, legacy);
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
