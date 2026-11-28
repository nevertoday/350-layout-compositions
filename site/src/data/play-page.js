// 互动版 /<id>/play/：interactive/dist 里那份单文件网页，<body> 后面加一条回详情页的链接「← 003 黄金螺旋构图」（只加在站上这份里，dist 不动）。
// 链接是左上角一枚浅色小条（深色页面上也看得清），固定定位；页面整体往下让出 32px 放它，不压页面自己的东西；页面一滚动它就淡出，
// 回到顶上再出现；z-index 低于页面自己的全屏浮层。
// 输出（src/pages/[id]/play/）和检查（scripts/check-site.mjs）都用 playHtml()，检查只认「原文件 + 这一条」。
import { readFileSync } from "node:fs";
import { layoutById } from "./atlas.js";

const STYLE = [
  ":root{padding-top:32px!important}",
  "#xxd-play-back{all:initial;position:fixed;top:4px;left:8px;z-index:40;box-sizing:border-box;display:flex;align-items:center;gap:6px;height:24px;padding:0 10px;",
  "border:1px solid rgba(17,17,17,.14);background:rgba(253,252,251,.92);color:#111;",
  "font:500 12px/1 -apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",sans-serif;cursor:pointer;white-space:nowrap;",
  "transition:opacity .15s ease,transform .15s ease}",
  "#xxd-play-back:hover{border-color:#111;background:#111;color:#fff}",
  "#xxd-play-back:focus-visible{opacity:1;transform:none;pointer-events:auto;outline:2px solid #111;outline-offset:2px}",
  "#xxd-play-back[data-away]:not(:focus-visible){opacity:0;transform:translateY(-100%);pointer-events:none}",
  "@media (prefers-reduced-motion:reduce){#xxd-play-back{transition:none}}",
].join("");
const SCRIPT = '(()=>{const a=document.getElementById("xxd-play-back");const f=()=>a.toggleAttribute("data-away",scrollY>8);addEventListener("scroll",f,{passive:true});f()})()';
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function backBar(id) {
  const l = layoutById.get(id);
  if (!l) throw new Error(`play-page.js：目录里没有 ${id}`);
  return `<a id="xxd-play-back" href="/${id}/"><span aria-hidden="true">←</span>${id} ${esc(l.name)}</a><style>${STYLE}</style><script>${SCRIPT}</script>`;
}

// p：atlas.js 的 playPages 里的一项 { id, file }
export function playHtml(p) {
  const html = readFileSync(p.file, "utf8");
  const m = html.match(/<body\b[^>]*>/i);
  if (!m) throw new Error(`play-page.js：${p.file} 里没有 <body>`);
  const at = m.index + m[0].length;
  return html.slice(0, at) + backBar(p.id) + html.slice(at);
}
