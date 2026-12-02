import { writeFile } from "node:fs/promises";
import { ASPECTS, ITEMS, PRESETS } from "./js/data.js";
import { applyCatalog } from "./js/season-apply.js";
import { buildCatalog } from "./js/season-fetch.js";

const catalog = await buildCatalog(ITEMS.map((item) => ({ name: item.name, en: item.en })));
const target = new URL("./data/season.json", import.meta.url);
await writeFile(target, `${JSON.stringify(catalog)}\n`);
const report = applyCatalog(catalog);
const sample = ["违抗之威能", "群奔之威能", "无尽怒火之威能", "加速威能"]
  .map((name) => catalog.aspects.find((aspect) => aspect.name === name))
  .filter(Boolean)
  .map((aspect) => `${aspect.name} ${aspect.roll} ${aspect.effect}`);
console.log(JSON.stringify({
  seasonName: catalog.seasonName,
  aspects: catalog.aspects.length,
  items: catalog.items.length,
  fetchedAt: catalog.fetchedAt,
  affixSourceModified: catalog.affixSourceModified,
  matched: report.matched,
  missing: report.missing,
  sample,
  presets: PRESETS.filter((preset) => preset.requiredAspects?.some((id) => report.missing.includes(id))).map((preset) => ({
    id: preset.id,
    gone: preset.requiredAspects.filter((id) => report.missing.includes(id)),
  })),
  liveNames: ASPECTS.filter((aspect) => aspect.live).map((aspect) => `${aspect.id} ${aspect.name}`),
}, null, 2));
