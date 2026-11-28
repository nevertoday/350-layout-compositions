// 互动版：把 interactive/dist 里打好的单文件网页输出成 /<id>/play/index.html（只有中文，不套外框），只多一条回详情页的链接（play-page.js）。
// 哪几种有，见 atlas.js 的 playPages。
import { playPages } from "../../../data/atlas.js";
import { playHtml } from "../../../data/play-page.js";

export const getStaticPaths = () => playPages.map((p) => ({ params: { id: p.id }, props: { p } }));
export const GET = ({ props }) => new Response(playHtml(props.p), { headers: { "Content-Type": "text/html; charset=utf-8" } });
