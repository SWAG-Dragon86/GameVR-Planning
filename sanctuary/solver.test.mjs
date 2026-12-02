import assert from "node:assert/strict";
import test from "node:test";
import { getAspect, getPreset, slotMultiplier, slotsFor, contextFor } from "./js/data.js";
import { paragonFor } from "./js/paragon.js";
import { evaluate, slotEquivalents, solve } from "./js/solver.js";

function plan(overrides) {
  return solve({
    classId: "barbarian",
    weaponStyle: "two-hand",
    targets: [],
    requiredAspects: [],
    wantedAspects: [],
    requiredUniques: [],
    excludedUniques: [],
    locked: {},
    ...overrides,
  });
}

function aspectSlot(build, aspectId) {
  return Object.entries(build.gear).find(([, choice]) => choice?.aspectId === aspectId)?.[0] || null;
}

function uniqueSlot(build, itemId) {
  return Object.entries(build.gear).find(([, choice]) => choice?.itemId === itemId)?.[0] || null;
}

function assertNoDuplicates(build) {
  const aspects = [];
  const uniques = [];
  for (const choice of Object.values(build.gear)) {
    if (choice?.aspectId) aspects.push(choice.aspectId);
    if (choice?.itemId) uniques.push(choice.itemId);
  }
  assert.equal(new Set(aspects).size, aspects.length);
  assert.equal(new Set(uniques).size, uniques.length);
}

test("two-handed weapons double an offensive aspect and amulets multiply by 1.5", () => {
  const ctx = contextFor("barbarian", "two-hand");
  const slots = slotsFor("barbarian", "two-hand");
  assert.equal(slotMultiplier(slots.find((s) => s.id === "weapon"), ctx), 2);
  assert.equal(slotMultiplier(slots.find((s) => s.id === "amulet"), ctx), 1.5);
  assert.equal(slotMultiplier(slots.find((s) => s.id === "ring1"), ctx), 1);
  const result = plan({
    requiredAspects: ["dire-whirlwind", "limitless-rage"],
    targets: [
      { id: "crit", min: 25, weight: 3, on: true },
      { id: "coreDmg", min: 40, weight: 2, on: true },
      { id: "resource", min: 20, weight: 2, on: true },
    ],
  });
  assert.equal(result.ok, true, result.message);
  const best = result.builds[0];
  assert.equal(aspectSlot(best, "dire-whirlwind"), "weapon");
  assert.equal(aspectSlot(best, "limitless-rage"), "amulet");
  const power = best.powers.find((p) => p.en === "Aspect of the Dire Whirlwind");
  assert.equal(power.multiplier, 2);
  assert.equal(power.roll, getAspect("dire-whirlwind").roll * 2);
  assertNoDuplicates(best);
});

test("a one-hand sorcerer puts the best offensive aspect on the amulet", () => {
  const result = plan({
    classId: "sorcerer",
    weaponStyle: "wand",
    requiredAspects: ["gravitational"],
    targets: [{ id: "coreDmg", min: 30, weight: 2, on: true }],
  });
  assert.equal(result.ok, true, result.message);
  assert.equal(aspectSlot(result.builds[0], "gravitational"), "amulet");
  assert.equal(result.builds[0].powers.find((p) => p.name.startsWith("引力")).multiplier, 1.5);
});

test("defensive aspects skip the weapon and prefer the amulet", () => {
  const result = plan({ requiredAspects: ["disobedience"] });
  assert.equal(result.ok, true, result.message);
  assert.equal(aspectSlot(result.builds[0], "disobedience"), "amulet");
  assert.notEqual(aspectSlot(result.builds[0], "disobedience"), "weapon");
});

test("three mobility aspects do not fit on boots and amulet alone", () => {
  const result = plan({ requiredAspects: ["ghostwalker", "slaughter", "wind-striker"] });
  assert.equal(result.ok, false);
  assert.match(result.message, /无法同时/);
});

test("a skill-rank target equips Harlequin Crest", () => {
  const result = plan({
    targets: [{ id: "skills", min: 4, weight: 3, on: true }],
  });
  assert.equal(result.ok, true, result.message);
  assert.equal(uniqueSlot(result.builds[0], "shako"), "helm");
  assert.ok(result.builds[0].totals.skills >= 4);
});

test("locked pieces stay put, including their tempered package", () => {
  const result = plan({
    requiredAspects: ["disobedience"],
    locked: {
      helm: { kind: "legendary", templateId: "defense", aspectId: "might" },
      amulet: { kind: "unique", itemId: "selig" },
    },
  });
  assert.equal(result.ok, true, result.message);
  const best = result.builds[0];
  assert.equal(best.gear.helm.templateId, "defense");
  assert.equal(best.gear.helm.aspectId, "might");
  assert.equal(best.gear.amulet.itemId, "selig");
  assert.ok(["chest", "pants"].includes(aspectSlot(best, "disobedience")));
});

test("grandfather is a two-hand weapon and can be excluded", () => {
  const wanted = plan({
    targets: [{ id: "critDmg", min: 100, weight: 3, on: true }],
  });
  assert.equal(uniqueSlot(wanted.builds[0], "grandfather"), "weapon");
  const excluded = plan({
    targets: [{ id: "critDmg", min: 100, weight: 3, on: true }],
    excludedUniques: ["grandfather"],
  });
  assert.equal(uniqueSlot(excluded.builds[0], "grandfather"), null);
  const dual = plan({
    weaponStyle: "dual",
    targets: [{ id: "critDmg", min: 100, weight: 3, on: true }],
  });
  assert.equal(uniqueSlot(dual.builds[0], "grandfather"), null);
  assert.equal(uniqueSlot(wanted.builds[0], "doombringer"), null);
});

test("class uniques and shield aspects stay in their own lanes", () => {
  const barb = plan({ targets: [{ id: "life", min: 7000, weight: 1, on: true }] });
  assert.equal(uniqueSlot(barb.builds[0], "raiment"), null);
  const focus = plan({
    classId: "necromancer",
    weaponStyle: "focus",
    requiredUniques: ["lidless"],
  });
  assert.equal(focus.ok, false);
  const shield = plan({
    classId: "necromancer",
    weaponStyle: "shield",
    requiredAspects: ["might"],
  });
  assert.equal(aspectSlot(shield.builds[0], "might"), "amulet");
  const paladin = plan({
    classId: "paladin",
    weaponStyle: "shield",
    requiredAspects: ["accelerating"],
  });
  assert.equal(aspectSlot(paladin.builds[0], "accelerating"), "amulet");
  assert.notEqual(aspectSlot(paladin.builds[0], "accelerating"), "offhand");
});

test("two required rings occupy both ring slots", () => {
  const result = plan({ requiredUniques: ["starless", "mothers"] });
  assert.equal(result.ok, true, result.message);
  const slots = ["ring1", "ring2"].map((id) => result.builds[0].gear[id].itemId).sort();
  assert.deepEqual(slots, ["mothers", "starless"]);
});

test("offense targets produce more crit than defense targets", () => {
  const offense = plan({
    targets: [{ id: "crit", min: 30, weight: 5, on: true }],
  });
  const defense = plan({
    targets: [
      { id: "life", min: 9000, weight: 5, on: true },
      { id: "armor", min: 5000, weight: 3, on: true },
    ],
  });
  assert.ok(offense.builds[0].totals.crit > defense.builds[0].totals.crit);
  assert.ok(defense.builds[0].totals.life > offense.builds[0].totals.life);
});

test("a sorcerer aspect is refused on a barbarian", () => {
  const result = plan({ requiredAspects: ["control"] });
  assert.equal(result.ok, false);
});

test("evaluate adds the class base and amulet multiplier", () => {
  const ctx = contextFor("sorcerer", "wand");
  const slots = slotsFor("sorcerer", "wand");
  const gear = {
    amulet: {
      kind: "legendary",
      templateId: "offense",
      aspectId: "disobedience",
      affixes: { life: 100 },
    },
  };
  const { totals, powers } = evaluate(gear, ctx, slots);
  assert.ok(totals.life > 100);
  assert.equal(powers[0].multiplier, 1.5);
  assert.equal(powers[0].roll, 99);
});

test("slot equivalents rank affix substitutes and skip the worn piece", () => {
  const preset = getPreset("barb-whirlwind");
  const input = {
    classId: "barbarian",
    weaponStyle: "two-hand",
    targets: preset.targets.map((target) => ({ ...target, on: true })),
    requiredAspects: preset.requiredAspects,
    wantedAspects: preset.wantedAspects,
    requiredUniques: [],
    excludedUniques: [],
    locked: {},
  };
  const result = plan(input);
  assert.equal(result.ok, true, result.message);
  const rows = slotEquivalents(result.builds[0].gear, input, 3);
  const filled = Object.values(result.builds[0].gear).filter(Boolean).length;
  assert.equal(rows.length, filled);
  assert.ok(rows.length >= 5);
  for (const row of rows) {
    assert.ok(row.slotLabel);
    assert.ok(row.current.name);
    assert.ok(row.options.length >= 1);
    assert.equal(row.options[0].label, "一等效");
    if (row.options[1]) assert.equal(row.options[1].label, "二等效");
    const worn = result.builds[0].gear[row.slotId];
    for (const option of row.options) {
      assert.notEqual(option.name, row.current.name);
      if (worn.kind === "unique") assert.ok(!option.name.includes(row.current.name) || option.name !== row.current.name);
      for (const delta of option.deltas) {
        assert.equal(typeof delta.id, "string");
        assert.equal(typeof delta.delta, "number");
        assert.ok(Math.abs(delta.delta) >= 0.5);
      }
    }
  }
  const weapon = rows.find((row) => row.slotId === "weapon");
  assert.ok(weapon);
  assert.match(weapon.current.name, /无尽怒火/);
});

test("paragon paths offer a recommended route and two equivalents", () => {
  const plan = paragonFor("barb-whirlwind", "barbarian");
  assert.equal(plan.paths[0].rank, "推荐");
  assert.equal(plan.paths[1].rank, "一等效");
  assert.equal(plan.paths[2].rank, "二等效");
  assert.equal(plan.usingDefault, false);
  assert.equal(plan.paths[0].boards[1].name, "战争使者");
  const fallback = paragonFor(null, "paladin");
  assert.equal(fallback.usingDefault, true);
  assert.match(fallback.paths[0].summary, /客户端/);
  assert.equal(paragonFor("pala-hammer", "paladin").paths.length, 3);
});
