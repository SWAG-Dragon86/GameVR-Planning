import { ASPECTS, ITEMS, TEMPLATES, getClass } from "./data.js";
import { clearTemplateCache } from "./solver.js";
import { slugKeys } from "./season-parse.js";

const CATEGORY = {
  攻击: "offensive",
  防御: "defensive",
  通用: "utility",
  功能: "utility",
  资源: "resource",
  机动: "mobility",
};

const CLASS_ID = {
  全职业: "all",
  野蛮人: "barbarian",
  德鲁伊: "druid",
  死灵法师: "necromancer",
  圣骑士: "paladin",
  游侠: "rogue",
  巫师: "sorcerer",
  法师: "sorcerer",
  灵巫: "spiritborn",
  术士: "warlock",
};

const THEMES = {
  offense: { name: "攻击", keys: ["crit", "critDmg", "vuln", "atkSpd", "lucky", "coreDmg"] },
  defense: { name: "生存", keys: ["life", "armor", "allRes", "dr"] },
  cycle: { name: "循环", keys: ["cdr", "resource", "lucky", "life"] },
  speed: { name: "速度", keys: ["move", "atkSpd", "cdr", "life"] },
};

const STATS = ["str", "dex", "int", "will"];

function packsFor(caps) {
  const packs = {};
  for (const [theme, spec] of Object.entries(THEMES)) {
    const affixes = {};
    for (const key of spec.keys) {
      if (caps?.[key] > 0) affixes[key] = caps[key];
    }
    const mainByStat = {};
    for (const stat of STATS) {
      if (caps?.[stat] > 0) mainByStat[stat] = caps[stat];
    }
    packs[theme] = { name: spec.name, affixes, mainByStat };
  }
  return packs;
}

function indexAspects(catalog) {
  const byName = new Map();
  const bySlug = new Map();
  for (const aspect of catalog.aspects || []) {
    byName.set(aspect.name, aspect);
    bySlug.set(aspect.slug, aspect);
  }
  return { byName, bySlug };
}

function findAspect(aspect, index) {
  const bare = aspect.name.replace(/（旧）$/, "");
  if (index.byName.has(aspect.name)) return index.byName.get(aspect.name);
  if (index.byName.has(bare)) return index.byName.get(bare);
  for (const key of slugKeys(aspect.en)) {
    if (index.bySlug.has(key)) return index.bySlug.get(key);
  }
  return null;
}

export function applyCatalog(catalog) {
  if (!catalog?.aspects?.length) return { matched: 0, missing: ASPECTS.length, items: 0 };
  const index = indexAspects(catalog);
  let matched = 0;
  const missing = [];
  for (const aspect of ASPECTS) {
    const live = findAspect(aspect, index);
    if (!live) {
      aspect.live = false;
      missing.push(aspect.id);
      continue;
    }
    matched += 1;
    aspect.live = true;
    aspect.name = live.name;
    aspect.summary = live.effect;
    aspect.roll = live.roll;
    const category = CATEGORY[live.category];
    if (category) aspect.category = category;
    const classId = CLASS_ID[live.className];
    if (classId === "all") aspect.classes = ["all"];
    else if (classId) aspect.classes = [classId];
  }

  const caps = catalog.caps || {};
  const slots = ["helm", "chest", "gloves", "pants", "boots", "amulet", "ring", "weapon"];
  for (const slot of slots) {
    if (caps[slot]) TEMPLATES[slot] = packsFor(caps[slot]);
  }
  if (caps.shield) {
    TEMPLATES.offhand = packsFor(caps.shield);
    TEMPLATES["offhand-shield"] = TEMPLATES.offhand;
  }
  if (caps.focus) TEMPLATES["offhand-focus"] = packsFor(caps.focus);
  if (caps.weapon) TEMPLATES["offhand-weapon"] = packsFor(caps.weapon);

  const byItem = new Map((catalog.items || []).map((item) => [item.name, item]));
  let items = 0;
  for (const item of ITEMS) {
    const live = byItem.get(item.name);
    if (!live) {
      item.live = false;
      continue;
    }
    items += 1;
    item.live = true;
    item.power = live.power || item.power;
    item.affixes = { ...live.affixes };
    item.lines = live.lines || [];
  }

  clearTemplateCache();
  return { matched, missing, items };
}

export function templateMain(pack, classId) {
  const stat = getClass(classId)?.main;
  if (stat && pack?.mainByStat?.[stat]) return pack.mainByStat[stat];
  return null;
}
