// 图鉴的大图 / 小图：{ density: "large" | "small" }，存在 localStorage（xxd-layout-view）。别的形状（旧版存的 view、cols、group 等）都当缺省 large。
// 这个文件原样内联在图鉴网格的第一个子元素里（index.astro），在网格画出来之前把 data-density 写上，不闪；
// 同时挂在 window.XxdLayoutView 上给 atlas-page.js 用。每行几张按 data-density 和屏幕宽度在 site.css 里定。
window.XxdLayoutView = (() => {
  const KEY = "xxd-layout-view";
  const DENSITIES = ["large", "small"];
  const parse = (raw) => ({ density: DENSITIES.includes(raw?.density) ? raw.density : "large" });
  function read() {
    try { return parse(JSON.parse(localStorage.getItem(KEY))); } catch { return parse(null); }
  }
  function save(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
  }
  const apply = (root, p) => { root.dataset.density = p.density; };
  return { parse, read, save, apply };
})();
window.XxdLayoutView.apply(document.currentScript.parentElement, window.XxdLayoutView.read());
