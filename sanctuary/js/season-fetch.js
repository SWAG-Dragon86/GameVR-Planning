/**
 * Pull the current season catalog. URLs are fixed. Callers cannot point this at another host.
 * Cached for an hour so a visitor cannot make the server refetch on every click.
 */

import { capsFromAffixRows, parseAspectCatalog, parseItemIndex, parseUniquePage } from "./season-parse.js";

const ASPECT_URL = "https://d4-forge.com/zh-cn/aspects";
const ITEM_INDEX_URL = "https://d4-forge.com/zh-cn/items";
const AFFIX_URL = "https://diablo4codex.com/json/affix.json";
const TTL = 60 * 60 * 1000;
const MIN_FRESH = 60 * 1000;

let cache = null;
let lastFresh = 0;
let inflight = null;

async function textFrom(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 SanctuaryAtelier/season-sync", accept: "text/html,application/json" },
  });
  if (!response.ok) throw new Error(`catalog ${response.status}`);
  return { text: await response.text(), modified: response.headers.get("last-modified") };
}

async function pool(items, size, task) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      out[index] = await task(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}

function englishSlug(name) {
  return String(name || "").toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function buildCatalog(wanted = []) {
  const list = wanted.map((item) => (typeof item === "string" ? { name: item, en: "" } : item));
  const [aspectPage, affixPage, itemPage] = await Promise.all([
    textFrom(ASPECT_URL),
    textFrom(AFFIX_URL),
    textFrom(ITEM_INDEX_URL),
  ]);
  const parsed = parseAspectCatalog(aspectPage.text);
  if (parsed.aspects.length < 100) throw new Error("aspect catalog was incomplete");
  const affixRows = JSON.parse(affixPage.text);
  const index = parseItemIndex(itemPage.text);
  const byName = new Map(index.map((item) => [item.name, item]));
  const bySlug = new Map(index.map((item) => [item.slug, item]));
  const targets = [];
  for (const item of list) {
    const found = byName.get(item.name) || bySlug.get(englishSlug(item.en));
    if (found) targets.push({ slug: found.slug, name: item.name });
  }
  const items = (await pool(targets, 6, async (item) => {
    try {
      const page = await textFrom(`https://d4-forge.com/zh-cn/items/${item.slug}`);
      const detail = parseUniquePage(page.text);
      if (!detail) return null;
      return { slug: item.slug, name: item.name, ...detail };
    } catch {
      return null;
    }
  })).filter(Boolean);

  return {
    season: 16,
    seasonName: parsed.seasonName || "泰瑞尔之谋",
    source: ASPECT_URL,
    affixSource: AFFIX_URL,
    affixSourceModified: affixPage.modified,
    fetchedAt: new Date().toISOString(),
    aspects: parsed.aspects,
    caps: capsFromAffixRows(affixRows),
    items,
  };
}

export async function getCatalog({ fresh = false, names = [] } = {}) {
  const now = Date.now();
  if (!fresh && cache && now - cache.at < TTL) return cache.data;
  if (fresh && cache && now - lastFresh < MIN_FRESH) return cache.data;
  if (inflight) return inflight;
  const run = buildCatalog(names)
    .then((data) => {
      cache = { at: Date.now(), data };
      lastFresh = Date.now();
      return data;
    })
    .catch((error) => {
      if (cache) return cache.data;
      throw error;
    })
    .finally(() => {
      inflight = null;
    });
  inflight = run;
  return run;
}
