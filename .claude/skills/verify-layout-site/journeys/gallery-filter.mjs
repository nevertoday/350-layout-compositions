// Gallery filters on the home page: search, category tab, sub-theme, favourite, favourites tab, reload, back, empty state.
//   --arg base=/en/ --arg term=grid    (default base=/ term=网格)
export default async function (page) {
  const base = page.args.base || "/";
  const term = page.args.term || (base === "/" ? "网格" : "grid");
  const cards = () => page.count("#atlas-grid .atlas-card:not([hidden])");
  const at = async () => decodeURIComponent(await page.url()).replace(/#.*$/, "");
  await page.go(base);
  page.check(`${base} shows all 350 cards`, (await cards()) === 350, `${await cards()}`);
  await page.click("#atlas-q");
  await page.type(term);
  const searched = await cards();
  page.check(`search "${term}" narrows the cards and writes ?q=`, (await at()) === `${base}?q=${term}` && searched > 0 && searched < 350, `${await at()} ${searched}`);
  await page.click('#atlas-tabs [data-value="04-type-grid-cjk"]');
  page.check("category tab adds ?c=", (await at()) === `${base}?c=04-type-grid-cjk&q=${term}` && (await cards()) <= searched, await at());
  await page.click('.atlas-subs__group[data-cat="04-type-grid-cjk"] [data-sub="grid-systems"]');
  page.check("sub-theme adds &s=", (await at()) === `${base}?c=04-type-grid-cjk&s=grid-systems&q=${term}` && (await cards()) > 0, await at());
  const first = await page.js(`document.querySelector("#atlas-grid .atlas-card:not([hidden])").dataset.id`);
  await page.click(`#atlas-grid .atlas-card[data-id="${first}"] .atlas-fav`);
  page.check(`favourite ${first} is pressed and stored`, (await page.attr(`#atlas-grid .atlas-card[data-id="${first}"] .atlas-fav`, "aria-pressed")) === "true" && (await page.js(`localStorage.getItem("xxd-layout-fav")`)) === JSON.stringify([first]));
  await page.click('#atlas-tabs [data-value="fav"]');
  page.check("favourites tab shows exactly that card", (await at()) === `${base}?fav=1&q=${term}` && (await cards()) === 1, `${await at()} ${await cards()}`);
  await page.shot("favourites");
  await page.reload();
  page.check("reload keeps the favourites view and the query", (await cards()) === 1 && (await page.js(`document.getElementById("atlas-q").value`)) === term);
  await page.js(`history.back()`);
  await page.sleep(400);
  page.check("back returns to the sub-theme", (await at()) === `${base}?c=04-type-grid-cjk&s=grid-systems&q=${term}`, await at());
  await page.click("#atlas-q");
  await page.js(`document.getElementById("atlas-q").select()`);
  await page.type("zzzz");
  page.check("a query with no match shows the empty state", (await cards()) === 0 && (await page.js(`!document.getElementById("atlas-empty").hidden`)));
  await page.shot("empty");
  await page.aria("empty");
  page.check("no page errors", page.errors.length === 0, page.errors.join(" | "));
}
