/**
 * Turn public catalog pages into the numbers the atelier can apply.
 * No network here. The sync step fetches the pages and passes the text in.
 */

const SLOT_TOKENS = [
  ["Two-Handed Sword", "weapon"],
  ["Two-Handed Axe", "weapon"],
  ["Two-Handed Mace", "weapon"],
  ["Two-Handed Scythe", "weapon"],
  ["Chest Armor", "chest"],
  ["Quarterstaff", "weapon"],
  ["Crossbow", "weapon"],
  ["Polearm", "weapon"],
  ["Dagger", "weapon"],
  ["Shield", "shield"],
  ["Amulet", "amulet"],
  ["Gloves", "gloves"],
  ["Boots", "boots"],
  ["Focus", "focus"],
  ["Totem", "focus"],
  ["Staff", "weapon"],
  ["Sword", "weapon"],
  ["Glaive", "weapon"],
  ["Wand", "weapon"],
  ["Helm", "helm"],
  ["Legs", "pants"],
  ["Ring", "ring"],
  ["Mace", "weapon"],
  ["Axe", "weapon"],
  ["Bow", "weapon"],
  ["Scythe", "weapon"],
  ["Flail", "weapon"],
];

const SKIP_TOKENS = ["Seal", "Charm"];

const AFFIX_LINE = [
  [/^\+?[\d.]+%? Maximum Life$/, "life"],
  [/^\+?[\d.]+ Armor$/, "armor"],
  [/^\+?[\d.]+ Resistance to All Elements$/, "allRes"],
  [/^\+?[\d.]+% Critical Strike Chance$/, "crit"],
  [/^\+?[\d.]+% Critical Strike Damage$/, "critDmg"],
  [/^\+?[\d.]+% Attack Speed$/, "atkSpd"],
  [/^\+?[\d.]+% Vulnerable Damage$/, "vuln"],
  [/^\+?[\d.]+% Cooldown Reduction$/, "cdr"],
  [/^\+?[\d.]+% Resource Generation$/, "resource"],
  [/^\+?[\d.]+% Lucky Hit Chance$/, "lucky"],
  [/^\+?[\d.]+% Movement Speed$/, "move"],
  [/^\+?[\d.]+% Damage Reduction$/, "dr"],
  [/^\+?[\d.]+ Strength$/, "str"],
  [/^\+?[\d.]+ Dexterity$/, "dex"],
  [/^\+?[\d.]+ Intelligence$/, "int"],
  [/^\+?[\d.]+ Willpower$/, "will"],
  [/^\+?[\d.]+% Core Skill Damage$/, "coreDmg"],
  [/^\+?[\d.]+ to All Skills$/, "skills"],
];

const CN_LINE = [
  [/冷却时间缩减\s*\+?([0-9.]+)\s*%/, "cdr"],
  [/生命上限\s*\+?([0-9,]+(?:\.[0-9]+)?)/, "life"],
  [/护甲值\s*\+?([0-9,]+(?:\.[0-9]+)?)/, "armor"],
  [/全抗性\s*\+?([0-9.]+)/, "allRes"],
  [/暴击几率\s*\+?([0-9.]+)\s*%/, "crit"],
  [/暴击伤害\s*\+?([0-9.]+)\s*%/, "critDmg"],
  [/攻击速度\s*\+?([0-9.]+)\s*%/, "atkSpd"],
  [/易伤伤害\s*\+?([0-9.]+)\s*%/, "vuln"],
  [/移动速度\s*\+?([0-9.]+)\s*%/, "move"],
  [/幸运一击几率\s*\+?([0-9.]+)\s*%/, "lucky"],
  [/伤害减免\s*\+?([0-9.]+)\s*%/, "dr"],
  [/核心技能伤害\s*\+?([0-9.]+)\s*%/, "coreDmg"],
  [/力量\s*\+?([0-9,]+)/, "str"],
  [/敏捷\s*\+?([0-9,]+)/, "dex"],
  [/智力\s*\+?([0-9,]+)/, "int"],
  [/意志\s*\+?([0-9,]+)/, "will"],
];

export function stripTags(value) {
  return String(value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function primaryRoll(effect) {
  const match = String(effect || "").match(/([0-9]+(?:\.[0-9]+)?)\s*%/);
  return match ? Number(match[1]) : null;
}

export function parseAspectCatalog(html) {
  const seasonName = String(html).match(/第\s*16\s*赛季\s*<b[^>]*>([^<]+)<\/b>/)?.[1]?.trim() || "";
  const aspects = [];
  const re = /href="\/zh-cn\/aspects\/([^"]+)"[\s\S]*?class="nm[^"]*">([^<]+)<\/span>[\s\S]*?class="catb[^"]*">([^<]+)<\/span>\s*([^<]*?)<\/span>[\s\S]*?class="desc[^"]*">([^<]*)</g;
  for (const match of String(html).matchAll(re)) {
    const effect = match[5].trim();
    aspects.push({
      slug: match[1],
      name: match[2].trim(),
      category: match[3].trim(),
      className: match[4].trim(),
      effect,
      roll: primaryRoll(effect),
    });
  }
  return { seasonName, aspects };
}

export function splitGearSlots(raw) {
  const found = [];
  let rest = String(raw || "");
  while (rest.length) {
    const skip = SKIP_TOKENS.find((token) => rest.startsWith(token));
    if (skip) {
      rest = rest.slice(skip.length);
      continue;
    }
    const hit = SLOT_TOKENS.find(([token]) => rest.startsWith(token));
    if (!hit) break;
    found.push(hit[1]);
    rest = rest.slice(hit[0].length);
  }
  return found;
}

export function classifyAffix(effect) {
  const text = stripTags(effect).replace(/,/g, "").replace(/\s+/g, " ").trim();
  for (const [pattern, id] of AFFIX_LINE) {
    if (pattern.test(text)) return id;
  }
  return null;
}

export function leadingNumber(effect) {
  const match = stripTags(effect).replace(/,/g, "").match(/([0-9]+(?:\.[0-9]+)?)/);
  return match ? Number(match[1]) : null;
}

export function capsFromAffixRows(rows) {
  const caps = {};
  const remember = (slot, id, value) => {
    if (!slot || !id || !Number.isFinite(value)) return;
    caps[slot] ||= {};
    caps[slot][id] = Math.max(caps[slot][id] || 0, value);
  };
  for (const row of rows || []) {
    if (row.type !== "Tempered") continue;
    const id = classifyAffix(row.effect);
    const value = leadingNumber(row.effect);
    if (!id || value == null) continue;
    for (const slot of new Set(splitGearSlots(stripTags(row.slot)))) remember(slot, id, value);
  }
  return caps;
}

export function parseItemIndex(html) {
  const items = [];
  const re = /href="\/zh-cn\/items\/([^"]+)"[\s\S]*?alt="([^"]+)"/g;
  for (const match of String(html).matchAll(re)) {
    items.push({ slug: match[1], name: match[2].trim() });
  }
  return items;
}

function plainLines(html) {
  const text = String(html)
    .replace(/<script[\s\S]*?<\/script>/g, "\n")
    .replace(/<style[\s\S]*?<\/style>/g, "\n")
    .replace(/<[^>]+>/g, "\n");
  return text.split("\n").map((line) => line.replace(/\u200b/g, "").trim()).filter(Boolean);
}

export function parseUniquePage(html) {
  const lines = plainLines(html);
  const statAt = lines.indexOf("基础属性");
  const powerAt = lines.indexOf("暗金之力");
  if (statAt < 0 || powerAt < 0 || powerAt < statAt) return null;
  const stats = lines.slice(statAt + 1, powerAt);
  const end = lines.findIndex((line, index) => index > powerAt && line.startsWith("显示数值"));
  const power = lines.slice(powerAt + 1, end > powerAt ? end : powerAt + 4).join("");
  const affixes = {};
  for (const line of stats) {
    for (const [pattern, id] of CN_LINE) {
      const match = line.match(pattern);
      if (!match) continue;
      const value = Number(match[1].replace(/,/g, ""));
      if (!Number.isFinite(value)) continue;
      affixes[id] = Math.max(affixes[id] || 0, value);
    }
  }
  const skills = power.match(/\+\s*([0-9]+)\s*全技能/);
  if (skills) affixes.skills = Math.max(affixes.skills || 0, Number(skills[1]));
  return { lines: stats, power, affixes };
}

export function slugKeys(english) {
  const base = String(english || "")
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return [
    base,
    base.replace(/^aspect-of-the-/, "of-the-"),
    base.replace(/^aspect-of-/, "of-"),
    base.replace(/-aspect$/, ""),
  ];
}
