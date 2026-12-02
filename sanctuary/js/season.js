import snapshot from "../data/season.json" with { type: "json" };
import { el, formatDate } from "./dom.js";
import { applyCatalog } from "./season-apply.js";

const KEY = "sanctuary-season-v1";
let current = null;
const listeners = new Set();

export function seasonState() {
  return current;
}

export function onSeason(listener) {
  listeners.add(listener);
}

function stored() {
  try {
    const catalog = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (!catalog?.aspects?.length) return null;
    if (snapshot.fetchedAt && catalog.fetchedAt && catalog.fetchedAt < snapshot.fetchedAt) return null;
    return catalog;
  } catch {
    return null;
  }
}

function publish(catalog) {
  current = catalog;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(catalog));
  } catch {
    /* the snapshot still applies if the browser refuses the copy */
  }
  for (const listener of listeners) listener(catalog);
}

export function prepareSeason() {
  const catalog = stored() || snapshot;
  applyCatalog(catalog);
  current = catalog;
  return catalog;
}

export async function refreshSeason(fresh = false) {
  const response = await fetch(fresh ? "api/season?fresh=1" : "api/season", { cache: "no-store" });
  const type = response.headers.get("content-type") || "";
  if (!response.ok || !type.includes("json")) {
    const error = new Error("nosync");
    error.catalog = current;
    throw error;
  }
  const catalog = await response.json();
  if (!catalog?.aspects?.length) throw new Error("empty");
  if (current?.fetchedAt === catalog.fetchedAt && !fresh) return catalog;
  applyCatalog(catalog);
  publish(catalog);
  return catalog;
}

export function seasonText(catalog = current) {
  if (!catalog?.fetchedAt) return "赛季图鉴还没有同步。";
  const when = formatDate(catalog.fetchedAt);
  const affixWhen = catalog.affixSourceModified ? formatDate(catalog.affixSourceModified) : "";
  const affix = affixWhen ? `词缀上限来自另一份公开 JSON，文件时间 ${affixWhen}（首尔）。` : "";
  const stale = catalog.stale ? "这次没能重新拉取，显示的是已保存的副本。" : "";
  return `第${catalog.season}赛季 · ${catalog.seasonName}。${catalog.aspects.length} 条威能，同步于 ${when}（首尔）。句子和主百分比来自赛季图鉴。护符 ×1.5、双手 ×2 只乘句子里的第一个百分比。${affix}${stale}`;
}

export function renderSeason(host, extra = {}) {
  if (!host) return;
  host.replaceChildren(
    el("span", { text: seasonText() }),
    el("button", {
      type: "button",
      class: "btn ghost",
      text: extra.busy ? "正在同步…" : "重新同步",
      disabled: extra.busy ? true : null,
      onclick: () => extra.onSync?.(),
    }),
  );
  if (extra.error) host.append(el("span", { class: "season-error", text: extra.error }));
}

export const SEASON_OFFLINE = "这个页面没有同步接口，仍用已保存的第16赛季副本。";
