import assert from "node:assert/strict";
import test from "node:test";
import { ASPECTS, ITEMS, TEMPLATES, getAspect, templateAffixes } from "./js/data.js";
import { applyCatalog } from "./js/season-apply.js";
import { clearTemplateCache } from "./js/solver.js";
import {
  capsFromAffixRows,
  classifyAffix,
  parseAspectCatalog,
  parseUniquePage,
  primaryRoll,
  splitGearSlots,
} from "./js/season-parse.js";

const PAGE = `
<span class="sbn-season">第 16 赛季 <b>泰瑞尔之谋</b></span>
<a href="/zh-cn/aspects/of-disobedience" class="card">
  <span class="nm">违抗之威能</span>
  <span class="cls"><span class="catb">防御</span> 全职业</span>
  <div class="desc">你的持续性伤害会使你获得 1.5% 伤害减免，持续 2 秒，最多叠加 30 次。</div>
</a>
<a href="/zh-cn/aspects/of-the-stampede" class="card">
  <span class="nm">群奔之威能</span>
  <span class="cls"><span class="catb">攻击</span> 德鲁伊</span>
  <div class="desc">获得 1 个额外同伴。此外，你的同伴技能造成 55% 额外伤害。</div>
</a>
<a href="/zh-cn/aspects/accelerating" class="card">
  <span class="nm">加速威能</span>
  <span class="cls"><span class="catb">攻击</span> 全职业</span>
  <div class="desc">使用核心技能造成暴击会使你的攻击速度提高 +50.0%，持续 5 秒。</div>
</a>`;

test("a season page keeps the variable percent and ignores the stack cap", () => {
  const parsed = parseAspectCatalog(PAGE);
  assert.equal(parsed.seasonName, "泰瑞尔之谋");
  assert.equal(parsed.aspects.length, 3);
  const disobedience = parsed.aspects.find((aspect) => aspect.slug === "of-disobedience");
  assert.equal(disobedience.roll, 1.5);
  assert.equal(primaryRoll("持续 2 秒，最多叠加 30 次"), null);
  assert.equal(parsed.aspects.find((aspect) => aspect.name === "群奔之威能").roll, 55);
});

test("affix caps follow the slot and keep the higher listed line", () => {
  assert.deepEqual(splitGearSlots("HelmChest ArmorLegsAmuletShield"), ["helm", "chest", "pants", "amulet", "shield"]);
  assert.equal(classifyAffix("+1,500 Maximum Life"), "life");
  assert.equal(classifyAffix("+40% Damage to Close Enemies"), null);
  const caps = capsFromAffixRows([
    { type: "Tempered", slot: "HelmChest Armor", effect: "+1,500 Maximum Life" },
    { type: "Normal", slot: "Helm", effect: "+1,450 Maximum Life" },
    { type: "Normal", slot: "HelmGloves", effect: "+392 Resistance to All Elements" },
    { type: "Tempered", slot: "Helm", effect: "+70 Resistance to All Elements" },
    { type: "Tempered", slot: "Helm", effect: "+121 Strength" },
    { type: "Sanctified", slot: "Helm", effect: "+9,999 Maximum Life" },
  ]);
  assert.equal(caps.helm.life, 1500);
  assert.equal(caps.chest.life, 1500);
  assert.equal(caps.helm.allRes, 70);
  assert.equal(caps.gloves, undefined);
  assert.equal(caps.helm.str, 121);
  assert.equal(caps.helm.life === 9999, false);
});

test("a unique page replaces invented affixes with the listed maximums", () => {
  const page = `<div>基础属性</div><div>冷却时间缩减 10.0%</div><div>生命上限 +2,000</div><div>人物资源上限 +18</div><div>暗金之力</div><div>获得 +6 全技能级别。</div><div>显示数值为最大掷值。</div>`;
  const item = parseUniquePage(page);
  assert.equal(item.affixes.cdr, 10);
  assert.equal(item.affixes.life, 2000);
  assert.equal(item.affixes.skills, 6);
  assert.equal(item.affixes.resource, undefined);
  assert.match(item.power, /全技能/);
});

test("applying the catalog overwrites the handwritten disobedience roll and hides missing aspects", () => {
  const before = ASPECTS.map((aspect) => ({ ...aspect, classes: [...(aspect.classes || [])] }));
  const items = ITEMS.map((item) => ({ ...item, affixes: { ...item.affixes } }));
  const templates = structuredClone(TEMPLATES);
  try {
    const report = applyCatalog({
      aspects: parseAspectCatalog(PAGE).aspects,
      caps: { helm: { life: 1500, armor: 2000, str: 121, dex: 121, int: 121, will: 121, crit: 5 } },
      items: [{ name: "谐角之冠", power: "获得 +6 全技能级别。", affixes: { cdr: 10, life: 2000, skills: 6 }, lines: ["冷却时间缩减 10.0%"] }],
    });
    assert.equal(getAspect("disobedience").roll, 1.5);
    assert.match(getAspect("disobedience").summary, /1\.5%/);
    assert.equal(getAspect("disobedience").live, true);
    assert.equal(getAspect("dire-whirlwind").live, false);
    assert.equal(report.missing.includes("disobedience"), false);
    assert.equal(templateAffixes("helm", "defense", "barbarian").life, 1500);
    assert.equal(templateAffixes("helm", "defense", "barbarian").str, 121);
    assert.equal(templateAffixes("helm", "defense", "sorcerer").int, 121);
    const shako = ITEMS.find((item) => item.id === "shako");
    assert.equal(shako.affixes.skills, 6);
    assert.equal(shako.affixes.resource, undefined);
  } finally {
    for (const aspect of ASPECTS) {
      const saved = before.find((item) => item.id === aspect.id);
      Object.assign(aspect, saved);
      if (saved.live === undefined) delete aspect.live;
    }
    for (const item of ITEMS) {
      const saved = items.find((savedItem) => savedItem.id === item.id);
      Object.assign(item, saved);
      if (saved.live === undefined) delete item.live;
      if (saved.lines === undefined) delete item.lines;
    }
    for (const key of Object.keys(TEMPLATES)) delete TEMPLATES[key];
    Object.assign(TEMPLATES, templates);
    clearTemplateCache();
  }
});
