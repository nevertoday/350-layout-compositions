// 外框：左边站名（回到这种语言的首页），右边「关于与下载」、GitHub 和「更多」菜单（外观、语言）。
import { REPO_URL } from "./atlas.js";

export const VIP = "https://vip.xiaoxiaodong.ai";
export const ZIP_URL = `${REPO_URL}/releases/latest/download/350-layout-compositions-images.zip`;

// 外观的三档，和 xxd 的 XxdTheme.set({ theme }) 一一对应
export const THEMES = [
  { value: "light", label: "frame.theme.light" },
  { value: "dark", label: "frame.theme.dark" },
  { value: "system", label: "frame.theme.system" },
];
