import {
  ASPECTS,
  ITEMS,
  TEMPLATE_IDS,
  aspectFits,
  categoriesFor,
  classAllows,
  contextFor,
  getAspect,
  getClass,
  getItem,
  itemFits,
  slotMultiplier,
  slotsFor,
  templateAffixes,
  CLASS_BASE,
  TEMPLATES,
} from "./data.js";

const BEAM = 36;
const MAX_ASSIGNMENTS = 4000;
const KEEP_ASSIGNMENTS = 8;

function emptyTotals() {
  return {};
}

function addAffixes(totals, affixes, scale = 1) {
  for (const [key, value] of Object.entries(affixes || {})) {
    if (!value) continue;
    totals[key] = (totals[key] || 0) + value * scale;
  }
}

function choiceFromUnique(item) {
  return {
    kind: "unique",
    itemId: item.id,
    templateId: null,
    aspectId: null,
    affixes: { ...item.affixes },
  };
}

function choiceFromLegendary(slot, templateId, aspectId, classId) {
  return {
    kind: "legendary",
    itemId: null,
    templateId,
    aspectId,
    affixes: bakedAffixes(slot.type, templateId, classId, slot.offhandKind),
  };
}

function gearChoice(piece, slot, ctx) {
  if (!piece) return null;
  if (piece.kind === "unique") {
    const item = getItem(piece.itemId);
    if (!item || !itemFits(item, slot, ctx)) return null;
    return choiceFromUnique(item);
  }
  if (piece.kind === "legendary") {
    const aspect = getAspect(piece.aspectId);
    if (!aspect || !aspectFits(aspect, slot, ctx)) return null;
    if (!TEMPLATE_IDS.includes(piece.templateId)) return null;
    return choiceFromLegendary(slot, piece.templateId, aspect.id, ctx.classId);
  }
  return null;
}

export function evaluate(gear, ctx, slots) {
  const list = slots || slotsFor(ctx.classId, ctx.styleId);
  const totals = { ...(CLASS_BASE[ctx.classId] || {}) };
  const powers = [];
  for (const slot of list) {
    const choice = gear?.[slot.id];
    if (!choice) continue;
    addAffixes(totals, choice.affixes);
    const mult = slotMultiplier(slot, ctx);
    if (choice.kind === "unique") {
      const item = getItem(choice.itemId);
      powers.push({
        slotId: slot.id,
        slotLabel: slot.label,
        name: item?.name || choice.itemId,
        en: item?.en || "",
        quality: item?.quality || "unique",
        text: item?.power || "",
        multiplier: 1,
        kind: "unique",
      });
    } else if (choice.aspectId) {
      const aspect = getAspect(choice.aspectId);
      powers.push({
        slotId: slot.id,
        slotLabel: slot.label,
        name: aspect?.name || choice.aspectId,
        en: aspect?.en || "",
        quality: "legendary",
        text: aspect?.summary || "",
        multiplier: mult,
        roll: aspect?.roll == null ? null : Math.round(aspect.roll * mult * 100) / 100,
        category: aspect?.category,
        kind: "aspect",
      });
    }
  }
  return { totals, powers };
}

function enabledTargets(targets) {
  return (targets || []).filter((t) => t.on !== false && t.min > 0 && t.weight > 0);
}

function scoreTotals(totals, targets) {
  let score = 0;
  const gaps = [];
  for (const target of targets) {
    const have = totals[target.id] || 0;
    const ratio = target.min > 0 ? have / target.min : 1;
    const weight = target.weight || 1;
    if (ratio >= 1) score += 120 * weight * Math.min(ratio, 1.4);
    else score += 120 * weight * ratio * ratio;
    gaps.push({
      id: target.id,
      min: target.min,
      have,
      met: have + 1e-6 >= target.min,
      weight,
    });
  }
  return { score, gaps };
}

function aspectWeight(aspect, input, targets) {
  let weight = 4 + (aspect.power || 1);
  const required = input.requiredAspects || [];
  const wanted = input.wantedAspects || [];
  if (required.includes(aspect.id)) weight += 48;
  if (wanted.includes(aspect.id)) weight += 26;
  const tags = aspect.tags || [];
  for (const target of targets) {
    if (tags.includes(target.id)) weight += 7 * (target.weight || 1);
  }
  return weight;
}

const weightCache = new WeakMap();

function weightOf(aspect, input, targets) {
  let entry = weightCache.get(input);
  if (!entry || entry.targets !== targets) {
    entry = { targets, map: new Map() };
    weightCache.set(input, entry);
  }
  let value = entry.map.get(aspect.id);
  if (value == null) {
    value = aspectWeight(aspect, input, targets);
    entry.map.set(aspect.id, value);
  }
  return value;
}

const templateCache = new Map();

function bakedAffixes(slotType, templateId, classId, offhandKind) {
  const key = `${slotType}|${offhandKind || ""}|${templateId}|${classId}`;
  let value = templateCache.get(key);
  if (!value) {
    value = templateAffixes(slotType, templateId, classId, offhandKind);
    templateCache.set(key, value);
  }
  return value;
}

export function clearTemplateCache() {
  templateCache.clear();
}

function aspectUsable(aspect, input) {
  if (aspect.live !== false) return true;
  const need = input.requiredAspects || [];
  const want = input.wantedAspects || [];
  return need.includes(aspect.id) || want.includes(aspect.id);
}

let active = null;

function beginSearch(ctx, slots, input, targets) {
  const aspectsBySlot = new Map();
  const uniquesBySlot = new Map();
  for (const slot of slots) {
    const legal = ASPECTS.filter((aspect) => aspectUsable(aspect, input) && aspectFits(aspect, slot, ctx));
    legal.sort((a, b) => weightOf(b, input, targets) - weightOf(a, input, targets) || a.id.localeCompare(b.id));
    aspectsBySlot.set(slot.id, legal);
    uniquesBySlot.set(slot.id, ITEMS.filter((item) => itemFits(item, slot, ctx)));
  }
  active = {
    ctx,
    slots,
    input,
    targets,
    aspectsBySlot,
    uniquesBySlot,
    excluded: new Set(input.excludedUniques || []),
  };
}

function affixScore(totals, targets) {
  let score = 0;
  for (const target of targets) {
    const have = totals[target.id] || 0;
    const ratio = target.min > 0 ? have / target.min : 1;
    const weight = target.weight || 1;
    if (ratio >= 1) score += 120 * weight * Math.min(ratio, 1.4);
    else score += 120 * weight * ratio * ratio;
  }
  return score;
}

function choiceBonus(choice, slot) {
  const { ctx, input, targets } = active;
  if (!choice) return 0;
  if (choice.kind === "unique") {
    const item = getItem(choice.itemId);
    if (!item) return 0;
    let bonus = item.quality === "mythic" ? 6 : 3;
    const tags = item.tags || [];
    for (const target of targets) {
      if (tags.includes(target.id)) bonus += 8 * (target.weight || 1);
    }
    if ((input.requiredUniques || []).includes(item.id)) bonus += 80;
    return bonus;
  }
  const aspect = getAspect(choice.aspectId);
  if (!aspect) return 0;
  return weightOf(aspect, input, targets) * slotMultiplier(slot, ctx);
}

function scoreGear(gear, slots, ctx, input, targets) {
  const { totals, powers } = evaluate(gear, ctx, slots);
  const { score, gaps } = scoreTotals(totals, targets);
  let bonus = 0;
  const seen = new Set();
  for (const slot of slots) {
    const choice = gear[slot.id];
    if (!choice) continue;
    if (choice.kind === "unique") {
      if (!choice.itemId || seen.has(choice.itemId)) continue;
      seen.add(choice.itemId);
    }
    bonus += choiceBonus(choice, slot);
  }
  return { score: score + bonus, totals, powers, gaps };
}

function shortlistAspects(slot, used) {
  const legal = active.aspectsBySlot.get(slot.id) || [];
  const wanted = new Set([...(active.input.wantedAspects || []), ...(active.input.requiredAspects || [])]);
  const picked = [];
  const chosen = new Set();
  for (const aspect of legal) {
    if (used.has(aspect.id)) continue;
    picked.push(aspect);
    chosen.add(aspect.id);
    if (picked.length >= 8) break;
  }
  for (const aspect of legal) {
    if (used.has(aspect.id) || chosen.has(aspect.id)) continue;
    if (wanted.has(aspect.id)) {
      picked.push(aspect);
      chosen.add(aspect.id);
    }
  }
  let staples = 0;
  for (const aspect of legal) {
    if (staples >= 3) break;
    if (used.has(aspect.id) || chosen.has(aspect.id)) continue;
    if ((aspect.power || 0) >= 4) {
      picked.push(aspect);
      chosen.add(aspect.id);
      staples += 1;
    }
  }
  return picked;
}

function uniqueChoices(slot, usedUniques) {
  const list = active.uniquesBySlot.get(slot.id) || [];
  const choices = [];
  for (const item of list) {
    if (active.excluded.has(item.id) || usedUniques.has(item.id)) continue;
    choices.push(choiceFromUnique(item));
  }
  return choices;
}

function choicesFor(slot, ctx, usedAspects, usedUniques, pinnedAspectId) {
  if (pinnedAspectId) {
    return TEMPLATE_IDS.map((templateId) => choiceFromLegendary(slot, templateId, pinnedAspectId, ctx.classId));
  }
  const list = uniqueChoices(slot, usedUniques);
  for (const aspect of shortlistAspects(slot, usedAspects)) {
    for (const templateId of TEMPLATE_IDS) {
      list.push(choiceFromLegendary(slot, templateId, aspect.id, ctx.classId));
    }
  }
  return list;
}

function applyChoice(state, slot, choice) {
  const totals = { ...state.totals };
  addAffixes(totals, choice.affixes);
  const aspectScore = state.aspectScore + choiceBonus(choice, slot);
  const usedAspects = new Set(state.usedAspects);
  const usedUniques = new Set(state.usedUniques);
  if (choice.kind === "unique") usedUniques.add(choice.itemId);
  if (choice.aspectId) usedAspects.add(choice.aspectId);
  const mark = choice.kind === "unique" ? `u:${choice.itemId}` : `a:${choice.aspectId}:${choice.templateId}`;
  return {
    gear: { ...state.gear, [slot.id]: choice },
    totals,
    aspectScore,
    rank: affixScore(totals, active.targets) + aspectScore,
    usedAspects,
    usedUniques,
    tie: `${state.tie}|${slot.id}:${mark}`,
  };
}

function stateFromGear(gear) {
  const { slots, ctx } = active;
  const totals = { ...(CLASS_BASE[ctx.classId] || {}) };
  let aspectScore = 0;
  const usedAspects = new Set();
  const usedUniques = new Set();
  const tieParts = [];
  for (const slot of slots) {
    const choice = gear[slot.id];
    if (!choice) {
      tieParts.push(`${slot.id}:`);
      continue;
    }
    addAffixes(totals, choice.affixes);
    aspectScore += choiceBonus(choice, slot);
    if (choice.kind === "unique" && choice.itemId) usedUniques.add(choice.itemId);
    if (choice.aspectId) usedAspects.add(choice.aspectId);
    tieParts.push(choice.kind === "unique" ? `${slot.id}:u:${choice.itemId}` : `${slot.id}:a:${choice.aspectId}:${choice.templateId}`);
  }
  return {
    gear: { ...gear },
    totals,
    aspectScore,
    rank: affixScore(totals, active.targets) + aspectScore,
    usedAspects,
    usedUniques,
    tie: tieParts.join("|"),
  };
}

function enumerateAssignments(required, slots, ctx) {
  const ordered = [...required].sort((a, b) => {
    const la = slots.filter((slot) => aspectFits(a, slot, ctx)).length;
    const lb = slots.filter((slot) => aspectFits(b, slot, ctx)).length;
    return la - lb || a.id.localeCompare(b.id);
  });
  const found = [];
  let truncated = false;

  function walk(index, usedSlots, map) {
    if (found.length >= MAX_ASSIGNMENTS) {
      truncated = true;
      return;
    }
    if (index >= ordered.length) {
      found.push({ ...map });
      return;
    }
    const aspect = ordered[index];
    const legal = slots
      .filter((slot) => !usedSlots.has(slot.id) && aspectFits(aspect, slot, ctx))
      .sort((a, b) => slotMultiplier(b, ctx) - slotMultiplier(a, ctx) || a.id.localeCompare(b.id));
    for (const slot of legal) {
      usedSlots.add(slot.id);
      map[slot.id] = aspect.id;
      walk(index + 1, usedSlots, map);
      delete map[slot.id];
      usedSlots.delete(slot.id);
    }
  }

  walk(0, new Set(), {});
  return { assignments: found, truncated };
}

function assignmentRank(map, slots, ctx, input, targets) {
  let score = 0;
  const byId = new Map(slots.map((slot) => [slot.id, slot]));
  for (const [slotId, aspectId] of Object.entries(map)) {
    const aspect = getAspect(aspectId);
    const slot = byId.get(slotId);
    score += weightOf(aspect, input, targets) * slotMultiplier(slot, ctx) * 10;
  }
  return score;
}

function placeUniques(requiredItems, slots, ctx, blocked) {
  const ordered = [...requiredItems].sort((a, b) => a.id.localeCompare(b.id));
  const found = [];

  function legal(item, slot) {
    if (blocked.has(slot.id)) return false;
    return itemFits(item, slot, ctx);
  }

  function walk(index, usedSlots, usedIds, map) {
    if (found.length >= 48) return;
    if (index >= ordered.length) {
      found.push({ ...map });
      return;
    }
    const item = ordered[index];
    const options = slots.filter((slot) => !usedSlots.has(slot.id) && legal(item, slot));
    for (const slot of options) {
      usedSlots.add(slot.id);
      usedIds.add(item.id);
      map[slot.id] = item.id;
      walk(index + 1, usedSlots, usedIds, map);
      delete map[slot.id];
      usedIds.delete(item.id);
      usedSlots.delete(slot.id);
    }
  }

  walk(0, new Set(), new Set(), {});
  return found;
}

function improve(gear, slots, ctx, flexible, frozen) {
  let current = stateFromGear(gear);
  for (const slot of slots) {
    if (frozen.has(slot.id)) continue;
    if (!flexible.has(slot.id)) {
      const choice = current.gear[slot.id];
      if (!choice || choice.kind !== "legendary") continue;
      let best = choice;
      let bestScore = current.rank;
      for (const templateId of TEMPLATE_IDS) {
        const nextChoice = choiceFromLegendary(slot, templateId, choice.aspectId, ctx.classId);
        const trial = stateFromGear({ ...current.gear, [slot.id]: nextChoice });
        if (trial.rank > bestScore + 0.01) {
          best = nextChoice;
          bestScore = trial.rank;
        }
      }
      current = stateFromGear({ ...current.gear, [slot.id]: best });
      continue;
    }
    const previous = current.gear[slot.id];
    const usedAspects = new Set(current.usedAspects);
    const usedUniques = new Set(current.usedUniques);
    if (previous?.aspectId) usedAspects.delete(previous.aspectId);
    if (previous?.itemId) usedUniques.delete(previous.itemId);
    let best = previous;
    let bestScore = current.rank;
    for (const choice of choicesFor(slot, ctx, usedAspects, usedUniques, null)) {
      const trial = stateFromGear({ ...current.gear, [slot.id]: choice });
      if (trial.rank > bestScore + 0.01) {
        best = choice;
        bestScore = trial.rank;
      }
    }
    current = stateFromGear({ ...current.gear, [slot.id]: best });
  }
  return current.gear;
}

function beamFill(baseGear, slots, ctx, flexible, frozen) {
  const open = slots.filter((slot) => !baseGear[slot.id]);
  let beam = [stateFromGear(baseGear)];
  for (const slot of open) {
    const next = [];
    for (const partial of beam) {
      const options = choicesFor(slot, ctx, partial.usedAspects, partial.usedUniques, null);
      if (!options.length) continue;
      for (const choice of options) next.push(applyChoice(partial, slot, choice));
    }
    next.sort((a, b) => b.rank - a.rank || a.tie.localeCompare(b.tie));
    beam = next.slice(0, BEAM);
    if (!beam.length) return [];
  }
  return beam.slice(0, 4).map((state) => improve(state.gear, slots, ctx, flexible, frozen));
}

function gearSignature(gear, slots) {
  return slots.map((slot) => {
    const choice = gear[slot.id];
    if (!choice) return `${slot.id}:`;
    if (choice.kind === "unique") return `${slot.id}:u:${choice.itemId}`;
    return `${slot.id}:a:${choice.aspectId}`;
  }).join("|");
}

function fail(message) {
  return { ok: false, message, builds: [] };
}

function describeMiss(aspect) {
  return `${aspect.name}（${categoriesForName(aspect.category)}）`;
}

function categoriesForName(category) {
  const names = {
    offensive: "攻击孔",
    defensive: "防御孔",
    utility: "通用孔",
    resource: "资源孔",
    mobility: "机动孔",
  };
  return names[category] || category;
}

/**
 * Search a loadout.
 * input: { classId, weaponStyle, targets, requiredAspects, wantedAspects,
 *          requiredUniques, excludedUniques, locked }
 * locked: { [slotId]: { kind: "unique", itemId } | { kind: "legendary", templateId, aspectId } }
 */
export function solve(input) {
  const classId = input.classId;
  const ctx = contextFor(classId, input.weaponStyle);
  if (!getClass(classId) || !ctx.styleId) return fail("请先选择职业和武器握法。");
  const allSlots = slotsFor(classId, ctx.styleId);
  const targets = enabledTargets(input.targets);
  beginSearch(ctx, allSlots, input, targets);

  const lockedGear = {};
  const lockedSlots = new Set();
  for (const slot of allSlots) {
    const piece = input.locked?.[slot.id];
    if (!piece) continue;
    const choice = gearChoice(piece, slot, ctx);
    if (!choice) return fail(`${slot.label}上锁定的装备不符合当前职业或握法。`);
    lockedGear[slot.id] = choice;
    lockedSlots.add(slot.id);
  }

  const usedAspects = new Set(Object.values(lockedGear).map((c) => c.aspectId).filter(Boolean));
  const usedUniques = new Set(Object.values(lockedGear).map((c) => c.itemId).filter(Boolean));

  for (const id of input.requiredUniques || []) {
    if (usedUniques.has(id)) continue;
    const item = getItem(id);
    if (!item || !classAllows(item, classId)) return fail("必须装备的暗金不存在，或当前职业不能用。");
    if ((input.excludedUniques || []).includes(id)) return fail(`${item.name}同时被设为必须和排除。`);
  }

  const requiredAspects = [];
  for (const id of [...new Set(input.requiredAspects || [])]) {
    if (usedAspects.has(id)) continue;
    const aspect = getAspect(id);
    if (!aspect || !classAllows(aspect, classId)) return fail("必须威能不存在，或当前职业不能用。");
    const open = allSlots.filter((slot) => !lockedSlots.has(slot.id) && aspectFits(aspect, slot, ctx));
    if (!open.length) return fail(`${aspect.name}没有剩余的合法孔位。它属于${categoriesForName(aspect.category)}。`);
    requiredAspects.push(aspect);
  }

  const requiredItems = [];
  for (const id of [...new Set(input.requiredUniques || [])]) {
    if (usedUniques.has(id)) continue;
    requiredItems.push(getItem(id));
  }

  const openSlots = allSlots.filter((slot) => !lockedSlots.has(slot.id));
  const uniquePlans = requiredItems.length ? placeUniques(requiredItems, openSlots, ctx, new Set()) : [{}];
  if (requiredItems.length && !uniquePlans.length) {
    return fail("必须装备的暗金抢了同一个部位，或和当前握法不合。");
  }

  const candidates = [];
  let notedTruncation = false;

  for (const uniquePlan of uniquePlans) {
    const blocked = new Set(lockedSlots);
    const gear = { ...lockedGear };
    for (const [slotId, itemId] of Object.entries(uniquePlan)) {
      gear[slotId] = choiceFromUnique(getItem(itemId));
      blocked.add(slotId);
    }
    const aspectSlots = allSlots.filter((slot) => !blocked.has(slot.id));
    const { assignments, truncated } = enumerateAssignments(requiredAspects, aspectSlots, ctx);
    if (truncated) notedTruncation = true;
    if (requiredAspects.length && !assignments.length) continue;
    const ranked = (requiredAspects.length ? assignments : [{}])
      .map((map) => ({ map, rank: assignmentRank(map, allSlots, ctx, input, targets) }))
      .sort((a, b) => b.rank - a.rank || JSON.stringify(a.map).localeCompare(JSON.stringify(b.map)))
      .slice(0, KEEP_ASSIGNMENTS);

    for (const { map } of ranked) {
      const seeded = { ...gear };
      const pinned = new Set(blocked);
      for (const [slotId, aspectId] of Object.entries(map)) {
        const slot = allSlots.find((s) => s.id === slotId);
        const templateId = TEMPLATE_IDS[0];
        seeded[slotId] = choiceFromLegendary(slot, templateId, aspectId, classId);
        pinned.add(slotId);
      }
      const flexible = new Set(allSlots.filter((slot) => !pinned.has(slot.id)).map((slot) => slot.id));
      const filled = beamFill(seeded, allSlots, ctx, flexible, blocked);
      for (const resultGear of filled) candidates.push(resultGear);
    }
  }

  if (!candidates.length) {
    const names = requiredAspects.map((a) => describeMiss(a)).join("、");
    return fail(names ? `这些威能无法同时放进剩余孔位：${names}。` : "没有找到满足锁定装备的配装。");
  }

  const rankedBuilds = candidates
    .map((gear) => {
      const scored = scoreGear(gear, allSlots, ctx, input, targets);
      return { gear, ...scored, signature: gearSignature(gear, allSlots) };
    })
    .sort((a, b) => b.score - a.score || a.signature.localeCompare(b.signature));

  const unique = [];
  const seen = new Set();
  for (const build of rankedBuilds) {
    if (seen.has(build.signature)) continue;
    seen.add(build.signature);
    unique.push(build);
    if (unique.length >= 4) break;
  }

  const builds = unique.map((build, index) => ({
    id: `plan-${index + 1}`,
    label: `方案 ${"甲乙丙丁"[index] || index + 1}`,
    score: Math.round(build.score),
    totals: build.totals,
    gaps: build.gaps,
    powers: build.powers,
    gear: build.gear,
    met: build.gaps.filter((g) => g.met).length,
    totalTargets: build.gaps.length,
  }));

  let message = requiredAspects.length
    ? "必须威能已按孔位倍率先落位，其余部位用束搜索补全。"
    : "未指定必须威能，已按词缀目标在暗金和威能之间搜索。";
  if (!targets.length) message = "未设词缀目标，已按想要的威能和均衡权重搜索。";
  if (notedTruncation) message += " 必须威能的组合很多，已保留倍率更高的一部分。";
  const staleRequired = (input.requiredAspects || []).filter((id) => getAspect(id)?.live === false);
  if (staleRequired.length) message += " 有必须威能不在本季图鉴里，仍按你的指定留着。";

  return { ok: true, message, builds, ctx, slots: allSlots };
}

const EQUIVALENT_LABELS = ["一等效", "二等效", "三等效"];

function choiceKey(choice) {
  if (!choice) return "";
  if (choice.kind === "unique") return `u:${choice.itemId}`;
  return `a:${choice.aspectId}:${choice.templateId}`;
}

function describeChoice(choice, slot) {
  if (!choice) return { name: "未装备", detail: "" };
  if (choice.kind === "unique") {
    const item = getItem(choice.itemId);
    return { name: item?.name || choice.itemId, detail: "暗金，不能再印威能" };
  }
  const aspect = getAspect(choice.aspectId);
  const templateName = TEMPLATES[slot.type]?.[choice.templateId]?.name || "回火";
  return {
    name: aspect ? `${aspect.name} · ${templateName}` : templateName,
    detail: aspect?.summary || "",
  };
}

function affixDeltas(before, after, targets) {
  return targets
    .map((target) => ({
      id: target.id,
      delta: (after[target.id] || 0) - (before[target.id] || 0),
    }))
    .filter((row) => Math.abs(row.delta) >= 0.5)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 4);
}

/**
 * For each filled slot, rank the next-best legal pieces by the same
 * affix targets. The worn piece is the reference and is not listed again.
 */
export function slotEquivalents(gear, input, limit = 3) {
  const classId = input.classId;
  const ctx = contextFor(classId, input.weaponStyle);
  if (!getClass(classId) || !ctx.styleId) return [];
  const allSlots = slotsFor(classId, ctx.styleId);
  const targets = enabledTargets(input.targets);
  beginSearch(ctx, allSlots, input, targets);
  const current = stateFromGear(gear || {});
  const rows = [];
  for (const slot of allSlots) {
    const worn = gear?.[slot.id];
    if (!worn) continue;
    const usedAspects = new Set(current.usedAspects);
    const usedUniques = new Set(current.usedUniques);
    if (worn.aspectId) usedAspects.delete(worn.aspectId);
    if (worn.itemId) usedUniques.delete(worn.itemId);
    const seen = new Set();
    const wornKey = choiceKey(worn);
    const options = [];
    for (const choice of choicesFor(slot, ctx, usedAspects, usedUniques, null)) {
      const key = choiceKey(choice);
      if (!key || key === wornKey || seen.has(key)) continue;
      seen.add(key);
      const trial = stateFromGear({ ...gear, [slot.id]: choice });
      options.push({ choice, rank: trial.rank, totals: trial.totals });
    }
    options.sort((a, b) => b.rank - a.rank || choiceKey(a.choice).localeCompare(choiceKey(b.choice)));
    rows.push({
      slotId: slot.id,
      slotLabel: slot.label,
      current: describeChoice(worn, slot),
      options: options.slice(0, limit).map((item, index) => ({
        label: EQUIVALENT_LABELS[index] || `${index + 1}等效`,
        ...describeChoice(item.choice, slot),
        deltas: affixDeltas(current.totals, item.totals, targets),
        scoreDelta: Math.round(item.rank - current.rank),
      })),
    });
  }
  return rows;
}

export function contributions(gear, slots, affixId) {
  const rows = [];
  for (const slot of slots) {
    const choice = gear[slot.id];
    const value = choice?.affixes?.[affixId] || 0;
    if (!value) continue;
    let name = "传奇回火";
    if (choice.kind === "unique") name = getItem(choice.itemId)?.name || name;
    else {
      const aspect = getAspect(choice.aspectId);
      name = aspect ? `${aspect.name} · 回火` : name;
    }
    rows.push({ slotId: slot.id, slotLabel: slot.label, name, value });
  }
  rows.sort((a, b) => b.value - a.value);
  return rows;
}

export function categoriesForSlot(slot, ctx) {
  return categoriesFor(slot, ctx);
}
