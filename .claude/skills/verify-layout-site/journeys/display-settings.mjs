// "显示" popover on the gallery: grid → wall, "=" adds a column, the choice survives a reload, list view, reset.
export default async function (page) {
  const state = () => page.js(`(() => { const g = document.getElementById("atlas-grid"); return { view: g.dataset.view, group: g.dataset.group, cols: g.style.getPropertyValue("--cols"), columns: getComputedStyle(g).gridTemplateColumns.split(" ").length, colsDisabled: document.getElementById("view-cols").disabled }; })()`);
  await page.go("/#atlas");
  const start = await state();
  page.check("default is a 4-column grid grouped by category", start.view === "grid" && start.cols === "4" && start.columns === 4 && start.group === "category", start);
  await page.click("#atlas-view-btn");
  page.check("「显示」 opens its popover", await page.js(`document.getElementById("atlas-view").matches(":popover-open")`));
  await page.click('#view-view [data-value="wall"]');
  await page.press("Escape");
  await page.js(`document.activeElement.blur()`);
  await page.press("=");
  const wall = await state();
  page.check("wall view, '=' makes 5 columns", wall.view === "wall" && wall.cols === "5" && wall.columns === 5, wall);
  await page.shot("wall");
  await page.reload();
  const after = await state();
  page.check("reload keeps wall + 5 columns", after.view === "wall" && after.cols === "5", after);
  await page.click("#atlas-view-btn");
  await page.click('#view-view [data-value="list"]');
  const list = await state();
  page.check("list view is one column and disables the column control", list.view === "list" && list.columns === 1 && list.colsDisabled, list);
  await page.shot("list");
  await page.click("#view-reset");
  const reset = await state();
  page.check("reset returns to the 4-column grid", reset.view === "grid" && reset.cols === "4" && reset.group === "category", reset);
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
