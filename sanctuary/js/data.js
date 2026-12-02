/**
 * Curated Diablo IV gear. English names are the Codex names.
 * Chinese labels are the names used to match the season catalog.
 * Aspect sentences, the primary percent, temper caps, and unique lines
 * are replaced at load by js/season-apply.js. Until that runs, the numbers
 * below are only a fallback.
 */

export const AFFIXES = {
  life: { name: "生命", group: "defense", unit: "" },
  armor: { name: "护甲值", group: "defense", unit: "" },
  allRes: { name: "全抗性", group: "defense", unit: "%" },
  dr: { name: "伤害减免", group: "defense", unit: "%" },
  crit: { name: "暴击几率", group: "offense", unit: "%" },
  critDmg: { name: "暴击伤害", group: "offense", unit: "%" },
  atkSpd: { name: "攻击速度", group: "offense", unit: "%" },
  vuln: { name: "易伤伤害", group: "offense", unit: "%" },
  coreDmg: { name: "核心技能伤害", group: "offense", unit: "%" },
  overpower: { name: "压制伤害", group: "offense", unit: "%" },
  cdr: { name: "冷却时间缩减", group: "cycle", unit: "%" },
  resource: { name: "资源回复", group: "cycle", unit: "" },
  lucky: { name: "幸运一击几率", group: "cycle", unit: "%" },
  skills: { name: "所有技能等级", group: "cycle", unit: "" },
  move: { name: "移动速度", group: "mobility", unit: "%" },
  str: { name: "力量", group: "stat", unit: "" },
  dex: { name: "敏捷", group: "stat", unit: "" },
  int: { name: "智力", group: "stat", unit: "" },
  will: { name: "意志", group: "stat", unit: "" },
};

export const AFFIX_GROUPS = [
  { id: "defense", name: "生存" },
  { id: "offense", name: "输出" },
  { id: "cycle", name: "循环" },
  { id: "mobility", name: "机动" },
];

export const CATEGORIES = {
  offensive: { name: "攻击", tint: "offense" },
  defensive: { name: "防御", tint: "defense" },
  utility: { name: "通用", tint: "utility" },
  resource: { name: "资源", tint: "cycle" },
  mobility: { name: "机动", tint: "mobility" },
};

/** Categories a legendary imprint may use. Amulets accept every category. */
export const SLOT_CATEGORIES = {
  helm: ["defensive", "utility", "resource"],
  chest: ["defensive", "utility"],
  gloves: ["offensive", "utility"],
  pants: ["defensive"],
  boots: ["mobility", "utility"],
  weapon: ["offensive"],
  ring: ["offensive", "resource"],
  amulet: ["offensive", "defensive", "utility", "resource", "mobility"],
};

export const OFFHAND_CATEGORIES = {
  shield: ["defensive", "utility"],
  focus: ["offensive", "utility"],
  weapon: ["offensive"],
};

export const SLOT_LABELS = {
  helm: "头盔",
  chest: "胸甲",
  gloves: "手套",
  pants: "裤子",
  boots: "靴子",
  amulet: "护符",
  ring1: "戒指",
  ring2: "戒指",
  weapon: "武器",
  offhand: "副手",
};

export const ARMOR_SLOTS = ["helm", "chest", "gloves", "pants", "boots", "amulet", "ring1", "ring2"];

const MAIN_ON_TEMPLATE = {
  helm: 110,
  chest: 120,
  gloves: 100,
  pants: 110,
  boots: 90,
  amulet: 160,
  ring: 90,
  weapon: 140,
  offhand: 100,
};

/**
 * Four tempered ancestral packages per slot.
 * `main` is converted into the class primary stat when a loadout is scored.
 */
export const TEMPLATES = {
  helm: {
    offense: { name: "攻击", affixes: { crit: 5, cdr: 8, life: 700, lucky: 6, main: MAIN_ON_TEMPLATE.helm } },
    defense: { name: "生存", affixes: { life: 1100, armor: 900, allRes: 12, dr: 6, main: MAIN_ON_TEMPLATE.helm } },
    cycle: { name: "循环", affixes: { cdr: 12, resource: 10, life: 800, lucky: 8, main: MAIN_ON_TEMPLATE.helm } },
    speed: { name: "速度", affixes: { move: 8, atkSpd: 7, life: 600, cdr: 6, main: MAIN_ON_TEMPLATE.helm } },
  },
  chest: {
    offense: { name: "攻击", affixes: { life: 900, armor: 800, allRes: 10, crit: 4, main: MAIN_ON_TEMPLATE.chest } },
    defense: { name: "生存", affixes: { life: 1600, armor: 1400, allRes: 18, dr: 10, main: MAIN_ON_TEMPLATE.chest } },
    cycle: { name: "循环", affixes: { life: 1000, armor: 700, cdr: 6, resource: 8, main: MAIN_ON_TEMPLATE.chest } },
    speed: { name: "速度", affixes: { life: 800, armor: 600, move: 6, allRes: 8, main: MAIN_ON_TEMPLATE.chest } },
  },
  gloves: {
    offense: { name: "攻击", affixes: { crit: 8, atkSpd: 10, lucky: 8, coreDmg: 18, main: MAIN_ON_TEMPLATE.gloves } },
    defense: { name: "生存", affixes: { life: 700, armor: 400, allRes: 8, crit: 4, main: MAIN_ON_TEMPLATE.gloves } },
    cycle: { name: "循环", affixes: { atkSpd: 8, lucky: 10, resource: 8, crit: 4, main: MAIN_ON_TEMPLATE.gloves } },
    speed: { name: "速度", affixes: { atkSpd: 12, move: 6, crit: 5, lucky: 6, main: MAIN_ON_TEMPLATE.gloves } },
  },
  pants: {
    offense: { name: "攻击", affixes: { life: 900, armor: 700, allRes: 12, crit: 3, main: MAIN_ON_TEMPLATE.pants } },
    defense: { name: "生存", affixes: { life: 1500, armor: 1200, allRes: 20, dr: 8, main: MAIN_ON_TEMPLATE.pants } },
    cycle: { name: "循环", affixes: { life: 1100, armor: 800, cdr: 5, allRes: 12, main: MAIN_ON_TEMPLATE.pants } },
    speed: { name: "速度", affixes: { life: 800, armor: 500, move: 8, allRes: 10, main: MAIN_ON_TEMPLATE.pants } },
  },
  boots: {
    offense: { name: "攻击", affixes: { move: 12, allRes: 10, life: 600, atkSpd: 6, main: MAIN_ON_TEMPLATE.boots } },
    defense: { name: "生存", affixes: { move: 10, life: 900, armor: 500, allRes: 16, dr: 5, main: MAIN_ON_TEMPLATE.boots } },
    cycle: { name: "循环", affixes: { move: 12, resource: 8, life: 600, cdr: 5, main: MAIN_ON_TEMPLATE.boots } },
    speed: { name: "速度", affixes: { move: 18, atkSpd: 8, life: 500, allRes: 8, main: MAIN_ON_TEMPLATE.boots } },
  },
  amulet: {
    offense: { name: "攻击", affixes: { crit: 6, cdr: 8, coreDmg: 16, lucky: 6, main: MAIN_ON_TEMPLATE.amulet } },
    defense: { name: "生存", affixes: { dr: 12, allRes: 14, life: 800, cdr: 6, main: MAIN_ON_TEMPLATE.amulet } },
    cycle: { name: "循环", affixes: { cdr: 14, resource: 12, lucky: 8, life: 500, main: MAIN_ON_TEMPLATE.amulet } },
    speed: { name: "速度", affixes: { move: 10, cdr: 8, atkSpd: 6, crit: 4, main: MAIN_ON_TEMPLATE.amulet } },
  },
  ring: {
    offense: { name: "攻击", affixes: { crit: 6, critDmg: 40, vuln: 30, coreDmg: 14, main: MAIN_ON_TEMPLATE.ring } },
    defense: { name: "生存", affixes: { life: 700, allRes: 16, dr: 5, resource: 6, main: MAIN_ON_TEMPLATE.ring } },
    cycle: { name: "循环", affixes: { resource: 14, lucky: 10, crit: 4, cdr: 6, main: MAIN_ON_TEMPLATE.ring } },
    speed: { name: "速度", affixes: { atkSpd: 8, crit: 5, resource: 8, move: 4, main: MAIN_ON_TEMPLATE.ring } },
  },
  weapon: {
    offense: { name: "攻击", affixes: { coreDmg: 30, critDmg: 50, vuln: 36, atkSpd: 8, main: MAIN_ON_TEMPLATE.weapon } },
    defense: { name: "生存", affixes: { life: 800, coreDmg: 16, crit: 4, allRes: 6, main: MAIN_ON_TEMPLATE.weapon } },
    cycle: { name: "循环", affixes: { resource: 12, coreDmg: 20, lucky: 8, crit: 5, main: MAIN_ON_TEMPLATE.weapon } },
    speed: { name: "速度", affixes: { atkSpd: 14, coreDmg: 22, crit: 6, vuln: 18, main: MAIN_ON_TEMPLATE.weapon } },
  },
  offhand: {
    offense: { name: "攻击", affixes: { coreDmg: 18, crit: 5, lucky: 8, cdr: 6, main: MAIN_ON_TEMPLATE.offhand } },
    defense: { name: "生存", affixes: { life: 700, armor: 600, allRes: 12, dr: 8, main: MAIN_ON_TEMPLATE.offhand } },
    cycle: { name: "循环", affixes: { resource: 12, cdr: 8, lucky: 8, life: 400, main: MAIN_ON_TEMPLATE.offhand } },
    speed: { name: "速度", affixes: { atkSpd: 8, coreDmg: 12, move: 4, crit: 4, main: MAIN_ON_TEMPLATE.offhand } },
  },
};

export const TEMPLATE_IDS = ["offense", "defense", "cycle", "speed"];

function aspect(entry) {
  return { power: 3, classes: ["all"], tags: [], ...entry };
}

export const ASPECTS = [
  aspect({ id: "disobedience", name: "违抗之威能", en: "Aspect of Disobedience", category: "defensive", power: 4, tags: ["dr", "defense"], roll: 66, summary: "持续伤害会给你伤害减免，可叠加。" }),
  aspect({ id: "might", name: "勇力之威能", en: "Aspect of Might", category: "defensive", power: 4, tags: ["defense", "dr"], roll: 6, summary: "基础技能给你一段时间的伤害减免。" }),
  aspect({ id: "protector", name: "保护者之威能", en: "Aspect of the Protector", category: "defensive", power: 3, tags: ["defense", "barrier"], roll: 1, summary: "打到精英后获得一层屏障，有较长冷却。" }),
  aspect({ id: "protecting", name: "防护（旧）", en: "Protecting Aspect", category: "defensive", power: 3, tags: ["defense", "barrier"], roll: 1, summary: "受到攻击时有几率获得护盾。" }),
  aspect({ id: "inner-calm", name: "心如止水之威能", en: "Aspect of Inner Calm", category: "offensive", power: 4, tags: ["coreDmg", "offense"], roll: 30, summary: "站着不动时，造成的伤害逐渐提高。" }),
  aspect({ id: "retribution", name: "报应（旧）", en: "Aspect of Retribution", category: "offensive", power: 3, tags: ["offense", "control"], roll: 20, summary: "远处敌人击中你时有几率被击晕，你对击晕目标造成更高伤害。" }),
  aspect({ id: "expectant", name: "期待（旧）", en: "Aspect of the Expectant", category: "offensive", power: 4, tags: ["coreDmg", "offense"], roll: 30, summary: "基础技能提高下一次核心技能的伤害，可叠加。" }),
  aspect({ id: "elements", name: "元素命运之威能", en: "Aspect of Elements", category: "offensive", power: 3, tags: ["offense", "coreDmg"], roll: 30, summary: "在两组伤害类型之间轮换，提高对应的伤害。" }),
  aspect({ id: "accelerating", name: "加速威能", en: "Accelerating Aspect", category: "offensive", power: 4, tags: ["atkSpd", "crit"], roll: 25, summary: "核心技能造成暴击后，短时间提高攻击速度。" }),
  aspect({ id: "rapid", name: "迅捷（旧）", en: "Rapid Aspect", category: "offensive", power: 3, tags: ["atkSpd"], roll: 15, summary: "基础技能提高攻击速度。" }),
  aspect({ id: "edgemaster", name: "优势大师的威能", en: "Edgemaster's Aspect", category: "offensive", power: 4, tags: ["coreDmg", "resource"], roll: 20, summary: "可用的主要资源越多，技能伤害越高。" }),
  aspect({ id: "conceited", name: "嚣狂威能", en: "Conceited Aspect", category: "offensive", power: 3, tags: ["coreDmg", "barrier"], roll: 30, summary: "有屏障时造成更高伤害。" }),
  aspect({ id: "shared-misery", name: "共享苦难（旧）", en: "Aspect of Shared Misery", category: "utility", power: 3, tags: ["lucky", "control"], roll: 50, summary: "幸运一击：把控制效果扩散到另一个敌人。" }),
  aspect({ id: "audacity", name: "大胆（旧）", en: "Aspect of Audacity", category: "utility", power: 2, tags: ["control"], roll: 4, summary: "身边敌人足够多时将他们击晕，有独立冷却。" }),
  aspect({ id: "umbral", name: "暗影（旧）", en: "Aspect of the Umbral", category: "resource", power: 5, tags: ["resource", "control"], roll: 4, summary: "控制敌人时回复主要资源。" }),
  aspect({ id: "assimilation", name: "同化（旧）", en: "Aspect of Assimilation", category: "resource", power: 3, tags: ["resource"], roll: 6, summary: "造成与自身不同的伤害类型时有几率回复资源。" }),
  aspect({ id: "ghostwalker", name: "幽灵行者威能", en: "Ghostwalker Aspect", category: "mobility", power: 4, tags: ["move"], roll: 25, summary: "不可阻挡期间和结束后的短时间内提高移动速度，并进入无束。" }),
  aspect({ id: "slaughter", name: "屠戮之威能", en: "Aspect of Slaughter", category: "mobility", power: 3, tags: ["move"], roll: 20, summary: "提高移动速度。被近处的敌人打到后，会减速一段时间。" }),
  aspect({ id: "wind-striker", name: "袭风者威能", en: "Wind Striker Aspect", category: "mobility", power: 3, tags: ["move", "crit"], roll: 15, summary: "暴击后短时间提高移动速度，可叠加。" }),

  aspect({ id: "dire-whirlwind", name: "凶猛旋风（旧）", en: "Aspect of the Dire Whirlwind", category: "offensive", classes: ["barbarian"], power: 5, tags: ["crit", "coreDmg"], roll: 24, summary: "引导旋风斩时，每秒提高它的暴击几率，有上限。" }),
  aspect({ id: "grasping-whirlwind", name: "攫取旋风（旧）", en: "Aspect of Grasping Whirlwind", category: "utility", classes: ["barbarian"], power: 4, tags: ["control"], roll: 1, summary: "旋风斩会周期性地把敌人拉向你。" }),
  aspect({ id: "limitless-rage", name: "无尽怒火之威能", en: "Aspect of Limitless Rage", category: "offensive", classes: ["barbarian"], power: 5, tags: ["coreDmg", "resource"], roll: 30, summary: "每生成一点怒气就提高伤害，短时间后消退。" }),
  aspect({ id: "unrelenting-fury", name: "不灭怒火（旧）", en: "Aspect of Unrelenting Fury", category: "resource", classes: ["barbarian"], power: 4, tags: ["resource"], roll: 30, summary: "核心技能击杀或命中首领时，返还一部分怒气。" }),
  aspect({ id: "ancestral-force", name: "先祖之力（旧）", en: "Aspect of Ancestral Force", category: "offensive", classes: ["barbarian"], power: 4, tags: ["coreDmg"], roll: 15, summary: "先祖之锤会产生震波，并提高伤害。" }),
  aspect({ id: "iron-warrior", name: "钢铁战士（旧）", en: "Aspect of the Iron Warrior", category: "defensive", classes: ["barbarian"], power: 4, tags: ["defense", "dr"], roll: 28, summary: "钢铁之肤提供不可阻挡和额外伤害减免。" }),
  aspect({ id: "echoing-fury", name: "呼号充能之威能", en: "Aspect of Echoing Fury", category: "resource", classes: ["barbarian"], power: 3, tags: ["resource"], roll: 4, summary: "战吼持续期间获得主要资源回复。" }),

  aspect({ id: "tempest", name: "风暴（旧）", en: "Aspect of the Tempest", category: "offensive", classes: ["druid"], power: 5, tags: ["coreDmg"], roll: 18, summary: "龙卷风每持续一秒，伤害进一步提高。" }),
  aspect({ id: "natural-balance", name: "自然平衡之威能", en: "Aspect of Natural Balance", category: "offensive", classes: ["druid"], power: 4, tags: ["crit", "critDmg"], roll: 12, summary: "风暴技能提高大地技能的暴击伤害，大地技能提高风暴技能的暴击几率。" }),
  aspect({ id: "rampaging-werebeast", name: "狂暴野兽（旧）", en: "Aspect of the Rampaging Werebeast", category: "offensive", classes: ["druid"], power: 5, tags: ["critDmg"], roll: 5, summary: "延长灰熊狂怒，并在期间用暴击堆叠暴击伤害。" }),
  aspect({ id: "quicksand", name: "流沙（旧）", en: "Aspect of Quicksand", category: "utility", classes: ["druid"], power: 3, tags: ["control"], roll: 50, summary: "大地技能使敌人减速。" }),
  aspect({ id: "mending-stone", name: "疗愈石之威能", en: "Aspect of Mending Stone", category: "defensive", classes: ["druid"], power: 3, tags: ["defense", "barrier"], roll: 6, summary: "大地技能首次造成伤害时，按生命上限强固你。" }),
  aspect({ id: "ursine-horror", name: "巨熊惊骇（旧）", en: "Aspect of the Ursine Horror", category: "offensive", classes: ["druid"], power: 4, tags: ["coreDmg"], roll: 1, summary: "粉碎同时视为大地技能，并在身后留下尖刺。" }),
  aspect({ id: "trampled-earth", name: "践踏大地（旧）", en: "Aspect of the Trampled Earth", category: "offensive", classes: ["druid"], power: 4, tags: ["coreDmg"], roll: 80, summary: "践踏沿途召唤山崩土柱。" }),
  aspect({ id: "stampede", name: "群奔之威能", en: "Aspect of the Stampede", category: "offensive", classes: ["druid"], power: 4, tags: ["coreDmg"], roll: 26, summary: "额外获得一个同伴，并提高同伴技能的伤害。" }),

  aspect({ id: "grasping-veins", name: "攫取血脉（旧）", en: "Aspect of Grasping Veins", category: "offensive", classes: ["necromancer"], power: 5, tags: ["crit", "critDmg"], roll: 40, summary: "亡骸技能提高暴击几率，并提高对该目标的暴击伤害。" }),
  aspect({ id: "serration", name: "锯齿（旧）", en: "Aspect of Serration", category: "offensive", classes: ["necromancer"], power: 5, tags: ["critDmg", "resource"], roll: 40, summary: "骨化精魂同时按多余精魂提高白骨技能的暴击伤害。" }),
  aspect({ id: "exposed-flesh", name: "血肉暴露（旧）", en: "Aspect of Exposed Flesh", category: "resource", classes: ["necromancer"], power: 5, tags: ["resource", "lucky"], roll: 50, summary: "幸运一击：命中易伤敌人时回复精魂。" }),
  aspect({ id: "ultimate-shadow", name: "终极暗影之威能", en: "Aspect of Ultimate Shadow", category: "offensive", classes: ["necromancer"], power: 4, tags: ["coreDmg", "dot"], roll: 1, summary: "白骨风暴和血潮同时视为黑暗技能，并附加暗影效果。" }),
  aspect({ id: "potent-blood", name: "浓血（旧）", en: "Aspect of Potent Blood", category: "resource", classes: ["necromancer"], power: 3, tags: ["resource"], roll: 20, summary: "健康时，生命球回复精魂。" }),
  aspect({ id: "embalmer", name: "防腐师之威能", en: "Aspect of the Embalmer", category: "utility", classes: ["necromancer"], power: 3, tags: ["resource"], roll: 30, summary: "消耗一具亡骸时有几率生成生命球，并提高生命球的治疗。" }),
  aspect({ id: "hardened-bones", name: "坚骨（旧）", en: "Aspect of Hardened Bones", category: "defensive", classes: ["necromancer"], power: 3, tags: ["defense"], roll: 20, summary: "你的仆从获得伤害减免。" }),
  aspect({ id: "hungry-blood", name: "饥渴之血（旧）", en: "Aspect of Hungry Blood", category: "offensive", classes: ["necromancer"], power: 4, tags: ["coreDmg"], roll: 48, summary: "鲜血技能命中已带有该效果的敌人时，会再射出一支。" }),
  aspect({ id: "shielding-storm", name: "蔽护风暴（旧）", en: "Aspect of Shielding Storm", category: "defensive", classes: ["necromancer"], power: 4, tags: ["defense", "barrier"], roll: 5, summary: "白骨风暴每次伤害敌人时获得护盾。" }),
  aspect({ id: "occult-dominion", name: "秘仪统御（旧）", en: "Aspect of Occult Dominion", category: "utility", classes: ["necromancer"], power: 4, tags: ["minion"], roll: 2, summary: "骷髅法师的数量上限提高。" }),

  aspect({ id: "gravitational", name: "引力（旧）", en: "Gravitational Aspect", category: "offensive", classes: ["sorcerer"], power: 5, tags: ["coreDmg"], roll: 30, summary: "球状闪电环绕自身，并造成更高伤害。" }),
  aspect({ id: "unbroken-tether", name: "未断之索（旧）", en: "Aspect of the Unbroken Tether", category: "offensive", classes: ["sorcerer"], power: 4, tags: ["coreDmg"], roll: 1, summary: "球状闪电会把命中的敌人拉向自己。" }),
  aspect({ id: "piercing-cold", name: "刺骨之寒（旧）", en: "Aspect of Piercing Cold", category: "offensive", classes: ["sorcerer"], power: 4, tags: ["coreDmg"], roll: 25, summary: "寒冰碎片会穿透，并对冻结目标造成更高伤害。" }),
  aspect({ id: "control", name: "控场（旧）", en: "Aspect of Control", category: "offensive", classes: ["sorcerer"], power: 5, tags: ["coreDmg", "control"], roll: 30, summary: "对冻结、击晕或定身的敌人造成更高伤害，效果可叠加。" }),
  aspect({ id: "storm-swell", name: "风暴澎湃（旧）", en: "Storm Swell Aspect", category: "offensive", classes: ["sorcerer"], power: 4, tags: ["coreDmg", "barrier"], roll: 25, summary: "拥有护盾时，对易伤或冻结的敌人造成更高伤害。" }),
  aspect({ id: "efficiency", name: "效率（旧）", en: "Aspect of Efficiency", category: "resource", classes: ["sorcerer"], power: 4, tags: ["resource"], roll: 20, summary: "施放基础技能会降低下一次核心技能的法力消耗。" }),
  aspect({ id: "armageddon", name: "末日（旧）", en: "Aspect of Armageddon", category: "offensive", classes: ["sorcerer"], power: 3, tags: ["coreDmg"], roll: 1, summary: "战斗中周期性地落下陨石。" }),
  aspect({ id: "splintering-energy", name: "碎裂能量（旧）", en: "Aspect of Splintering Energy", category: "offensive", classes: ["sorcerer"], power: 3, tags: ["coreDmg", "lucky"], roll: 2, summary: "爆裂电花命中时有几率再生成一枚。" }),
  aspect({ id: "frozen-wake", name: "霜醒（旧）", en: "Aspect of the Frozen Wake", category: "offensive", classes: ["sorcerer"], power: 3, tags: ["coreDmg", "control"], roll: 1, summary: "寒冰甲在你移动时留下冰冻轨迹。" }),

  aspect({ id: "encircling-blades", name: "环绕刀锋（旧）", en: "Aspect of Encircling Blades", category: "offensive", classes: ["rogue"], power: 5, tags: ["coreDmg"], roll: 30, summary: "回旋刀锋返回后在身边环绕，对碰触的敌人造成伤害。" }),
  aspect({ id: "bladedancer", name: "刃舞者（旧）", en: "Bladedancer's Aspect", category: "offensive", classes: ["rogue"], power: 4, tags: ["coreDmg"], roll: 30, summary: "回旋刀锋往返时都会造成伤害。" }),
  aspect({ id: "trickshot", name: "巧射（旧）", en: "Trickshot Aspect", category: "offensive", classes: ["rogue"], power: 5, tags: ["coreDmg"], roll: 30, summary: "穿透射击的箭矢会在命中后分裂。" }),
  aspect({ id: "arrow-storms", name: "箭雨（旧）", en: "Aspect of Arrow Storms", category: "offensive", classes: ["rogue"], power: 3, tags: ["coreDmg", "lucky"], roll: 5, summary: "幸运一击：射击技能在目标处制造箭雨。" }),
  aspect({ id: "branching-volleys", name: "分叉齐射（旧）", en: "Aspect of Branching Volleys", category: "offensive", classes: ["rogue"], power: 4, tags: ["coreDmg"], roll: 25, summary: "弹幕的箭矢在反弹时有几率分裂。" }),
  aspect({ id: "corruption", name: "腐蚀之威能", en: "Aspect of Corruption", category: "offensive", classes: ["rogue"], power: 4, tags: ["coreDmg"], roll: 40, summary: "提高灌注技能的强度。" }),
  aspect({ id: "umbrous", name: "晦影（旧）", en: "Aspect of Umbrous", category: "defensive", classes: ["rogue"], power: 4, tags: ["defense", "lucky"], roll: 50, summary: "幸运一击：获得暗影笼罩。" }),
  aspect({ id: "volatile-shadows", name: "易爆暗影（旧）", en: "Aspect of Volatile Shadows", category: "offensive", classes: ["rogue"], power: 3, tags: ["coreDmg"], roll: 1, summary: "暗影笼罩消失时发生爆炸。" }),
];

function item(entry) {
  return { quality: "unique", classes: ["all"], tags: [], affixes: {}, ...entry };
}

export const ITEMS = [
  item({
    id: "shako", name: "谐角之冠", en: "Harlequin Crest", quality: "mythic", slot: "helm", tags: ["skills", "cdr"],
    affixes: { skills: 4, cdr: 12, life: 1100, resource: 16, allRes: 10 },
    power: "提高所有技能等级，并带有冷却时间缩减与资源回复。",
  }),
  item({
    id: "godslayer", name: "弑神者之冠", en: "Godslayer Crown", slot: "helm", tags: ["cdr", "offense"],
    affixes: { cdr: 10, crit: 6, life: 800, lucky: 8 },
    power: "对精英使用冷却技能时，使其易伤并短暂提高你的伤害。",
  }),
  item({
    id: "tyrael", name: "泰瑞尔之力", en: "Tyrael's Might", quality: "mythic", slot: "chest", tags: ["allRes", "defense", "move"],
    affixes: { allRes: 50, dr: 12, move: 10, life: 900 },
    power: "大量全抗性。受到元素伤害时有几率放出神圣新星。",
  }),
  item({
    id: "raiment", name: "无限法衣", en: "Raiment of the Infinite", slot: "chest", classes: ["sorcerer"], tags: ["control", "offense"],
    affixes: { int: 140, life: 800, armor: 700, cdr: 6 },
    power: "传送会拉取周围敌人并击晕，使其易伤。",
  }),
  item({
    id: "harrogath", name: "哈洛加斯之怒", en: "Rage of Harrogath", slot: "chest", classes: ["barbarian"], tags: ["cdr", "crit"],
    affixes: { str: 130, life: 1000, armor: 800, crit: 4 },
    power: "幸运一击：暴击降低你的喊叫与武器精通冷却。",
  }),
  item({
    id: "insatiable-fury", name: "无餍之怒", en: "Insatiable Fury", slot: "chest", classes: ["druid"], tags: ["defense", "werebear"],
    affixes: { will: 140, life: 1200, armor: 900, dr: 6 },
    power: "你被视为熊人，并提高熊人技能等级。",
  }),
  item({
    id: "blood-artisan", name: "鲜血匠师的胸甲", en: "Blood Artisan's Cuirass", slot: "chest", classes: ["necromancer"], tags: ["minion", "bone"],
    affixes: { int: 130, life: 900, armor: 700, lucky: 8 },
    power: "消耗亡骸时有几率生成一面骨牢。",
  }),
  item({
    id: "fists-of-fate", name: "命运之拳", en: "Fists of Fate", slot: "gloves", tags: ["lucky"],
    affixes: { lucky: 15, crit: 6, atkSpd: 8, life: 500 },
    power: "攻击附带随机的幸运一击效果，伤害在一个宽区间内浮动。",
  }),
  item({
    id: "frostburn", name: "霜燃", en: "Frostburn", slot: "gloves", tags: ["control"],
    affixes: { crit: 5, lucky: 8, life: 500, allRes: 8 },
    power: "幸运一击：冻结敌人。",
  }),
  item({
    id: "gohrs", name: "戈尔的毁灭之握", en: "Gohr's Devastating Grips", slot: "gloves", classes: ["barbarian"], tags: ["coreDmg"],
    affixes: { str: 120, crit: 6, atkSpd: 8, life: 600 },
    power: "旋风斩在停止引导时，按引导期间造成的伤害爆炸。",
  }),
  item({
    id: "howl-from-below", name: "地狱哀号", en: "Howl from Below", slot: "gloves", classes: ["necromancer"], tags: ["coreDmg"],
    affixes: { int: 120, crit: 5, lucky: 8, life: 500 },
    power: "亡骸爆炸会走出一具追踪敌人的骷髅。",
  }),
  item({
    id: "grasp-of-shadow", name: "暗影之握", en: "Grasp of Shadow", slot: "gloves", classes: ["rogue"], tags: ["lucky", "coreDmg"],
    affixes: { dex: 120, lucky: 10, crit: 6, atkSpd: 6 },
    power: "幸运一击：召唤暗影克隆使用你的穿刺技能。",
  }),
  item({
    id: "illuminator", name: "光照者之手", en: "Gloves of the Illuminator", slot: "gloves", classes: ["sorcerer"], tags: ["coreDmg"],
    affixes: { int: 120, crit: 6, lucky: 8, coreDmg: 12 },
    power: "爆焰在命中时爆炸，爆炸范围更大。",
  }),
  item({
    id: "tibault", name: "迪博特的意志", en: "Tibault's Will", slot: "pants", tags: ["resource", "offense"],
    affixes: { life: 1200, armor: 700, allRes: 14, dr: 6, resource: 10 },
    power: "获得不可阻挡时造成更高伤害，并回复资源。",
  }),
  item({
    id: "flickerstep", name: "摇曳之步", en: "Flickerstep", slot: "boots", tags: ["cdr", "move"],
    affixes: { move: 12, cdr: 8, life: 600, allRes: 10 },
    power: "闪避会降低终极技能的冷却。",
  }),
  item({
    id: "yens", name: "延的祝福", en: "Yen's Blessing", slot: "boots", tags: ["move", "cdr"],
    affixes: { move: 14, life: 550, allRes: 12, lucky: 6 },
    power: "施放技能会回复闪避的冷却。",
  }),
  item({
    id: "penitent", name: "悔罪护胫", en: "Penitent Greaves", slot: "boots", tags: ["control", "move"],
    affixes: { move: 12, life: 600, allRes: 12, armor: 300 },
    power: "你在周围留下冻霜光环，使敌人寒冷。",
  }),
  item({
    id: "esus", name: "艾苏的传家宝", en: "Esu's Heirloom", slot: "boots", classes: ["sorcerer"], tags: ["crit", "move"],
    affixes: { move: 16, int: 110, life: 500, crit: 4 },
    power: "移动速度会提高暴击几率，暴击伤害随移动速度提高。",
  }),
  item({
    id: "hundred-thousand-steps", name: "十万加行", en: "100,000 Steps", slot: "boots", classes: ["barbarian"], tags: ["coreDmg", "move"],
    affixes: { move: 12, str: 110, life: 700, allRes: 10 },
    power: "踢击在落点留下地震。",
  }),
  item({
    id: "selig", name: "塞利格的溶解之心", en: "Melted Heart of Selig", quality: "mythic", slot: "amulet", tags: ["resource", "defense"],
    affixes: { dr: 10, resource: 20, life: 700, cdr: 8 },
    power: "受到伤害时消耗资源，换取伤害减免。",
  }),
  item({
    id: "starless", name: "无星夜空之戒", en: "Ring of Starless Skies", quality: "mythic", slot: "ring", tags: ["resource", "coreDmg"],
    affixes: { crit: 6, coreDmg: 20, resource: 14, critDmg: 30 },
    power: "连续施放核心技能会提高伤害，并降低资源消耗。",
  }),
  item({
    id: "mothers", name: "圣母的拥抱", en: "Mother's Embrace", slot: "ring", tags: ["resource"],
    affixes: { resource: 12, life: 600, allRes: 12, crit: 4 },
    power: "技能击杀敌人时有几率返还资源。",
  }),
  item({
    id: "xfal", name: "埃克斯法的锈蚀玺戒", en: "X'Fal's Corroded Signet", slot: "ring", tags: ["dot", "lucky"],
    affixes: { lucky: 10, coreDmg: 12, crit: 4, life: 400 },
    power: "幸运一击：你的持续伤害在下一个脉冲引发爆炸。",
  }),
  item({
    id: "tal-rasha", name: "塔·拉夏的虹彩指环", en: "Tal Rasha's Iridescent Loop", slot: "ring", classes: ["sorcerer"], tags: ["coreDmg"],
    affixes: { int: 110, crit: 5, coreDmg: 12, lucky: 6 },
    power: "依次使用不同元素的技能，会获得可叠加的伤害加成。",
  }),
  item({
    id: "mendeln", name: "孟德恩之戒", en: "Ring of Mendeln", slot: "ring", classes: ["necromancer"], tags: ["minion", "lucky"],
    affixes: { int: 110, lucky: 10, life: 500, crit: 4 },
    power: "幸运一击：仆从攻击时召唤一枚爆炸的骷髅牧师。",
  }),
  item({
    id: "grandfather", name: "祖父", en: "The Grandfather", quality: "mythic", slot: "weapon", hands: "2h", tags: ["critDmg"],
    affixes: { critDmg: 120, str: 80, dex: 80, int: 80, will: 80, life: 800, coreDmg: 20 },
    power: "大幅提高暴击伤害，并增加所有属性。只出现在双手握法。",
  }),
  item({
    id: "doombringer", name: "末日使者", en: "Doombringer", quality: "mythic", slot: "weapon", hands: "1h", tags: ["life", "coreDmg"],
    affixes: { life: 1600, coreDmg: 20, crit: 5, str: 60, dex: 60, int: 60, will: 60 },
    power: "幸运一击有几率斩杀非首领，并提高生命上限。只出现在单手握法。",
  }),
  item({
    id: "ramaladni", name: "拉玛兰迪的杰作", en: "Ramaladni's Magnum Opus", slot: "weapon", hands: "1h", classes: ["barbarian"], tags: ["coreDmg", "resource"],
    affixes: { str: 160, coreDmg: 24, critDmg: 30, resource: 8 },
    power: "怒气上限会提高你的伤害。",
  }),
  item({
    id: "crone", name: "巫婆巨杖", en: "Greatstaff of the Crone", slot: "weapon", hands: "2h", classes: ["druid"], tags: ["coreDmg"],
    affixes: { will: 170, coreDmg: 22, atkSpd: 8, crit: 4, life: 500 },
    power: "爪击同时施放风暴打击。",
  }),
  item({
    id: "skyhunter", name: "猎天者", en: "Skyhunter", slot: "weapon", hands: "2h", classes: ["rogue"], tags: ["crit", "resource"],
    affixes: { dex: 160, critDmg: 40, coreDmg: 18, lucky: 8 },
    power: "暴击的第一发伤害获得能量，并提高暴击几率。",
  }),
  item({
    id: "condemnation", name: "定罪", en: "Condemnation", slot: "weapon", hands: "1h", classes: ["rogue"], tags: ["coreDmg", "resource"],
    affixes: { dex: 140, coreDmg: 20, resource: 10, crit: 5 },
    power: "用三个连击点数施放核心技能后，下一次核心技能更强并回复能量。",
  }),
  item({
    id: "tempest-roar", name: "风暴咆哮", en: "Tempest Roar", slot: "helm", classes: ["druid"], tags: ["werewolf", "coreDmg"],
    affixes: { will: 150, cdr: 8, life: 700, lucky: 6 },
    power: "灰熊狂怒同时使你变为狼人，并让风暴技能变为狼人技能。",
  }),
  item({
    id: "vasily", name: "瓦西里的祷告", en: "Vasily's Prayer", slot: "helm", classes: ["druid"], tags: ["werebear"],
    affixes: { will: 140, life: 900, armor: 600, dr: 5 },
    power: "大地技能同时视为熊人技能，并提高其等级。",
  }),
  item({
    id: "cowl-nameless", name: "无名者兜帽", en: "Cowl of the Nameless", slot: "helm", classes: ["rogue"], tags: ["control", "offense"],
    affixes: { dex: 130, cdr: 8, lucky: 8, life: 600 },
    power: "你对受控制的敌人造成更高伤害，并降低其伤害抗性。",
  }),
  item({
    id: "deathless", name: "不死之面", en: "Deathless Visage", slot: "helm", classes: ["necromancer"], tags: ["coreDmg", "bone"],
    affixes: { int: 130, crit: 5, life: 700, cdr: 6 },
    power: "白骨技能会爆出追踪敌人的骨片。",
  }),
  item({
    id: "lidless", name: "警戒之墙", en: "Lidless Wall", slot: "offhand", offhandKind: "shield", classes: ["necromancer"], tags: ["bone", "lucky"],
    affixes: { int: 120, life: 700, armor: 500, lucky: 8, allRes: 10 },
    power: "幸运一击：生成一面环绕你的骨牢。",
  }),
];

export const CLASSES = [
  { id: "barbarian", name: "野蛮人", main: "str", resource: "怒气", color: "#c4554a", blurb: "怒气、战吼，与站在怪堆里的武器技巧。" },
  { id: "druid", name: "德鲁伊", main: "will", resource: "灵力", color: "#7d9a55", blurb: "风暴、大地、熊与狼，形态决定孔位。" },
  { id: "necromancer", name: "死灵法师", main: "int", resource: "精魂", color: "#8fd18a", blurb: "白骨、鲜血、黑暗，以及一墙的仆从。资源是精魂。" },
  { id: "paladin", name: "圣骑士", main: "str", resource: "信仰", color: "#e6c56c", blurb: "武器与盾，光环和祝福之锤。专属暗金仍在核对。" },
  { id: "rogue", name: "游侠", main: "dex", resource: "能量", color: "#d2a15a", blurb: "弓弩或双持，灌注、连击与暗影。" },
  { id: "sorcerer", name: "巫师", main: "int", resource: "法力", color: "#6eb0e0", blurb: "爆焰、寒霜、电冲。法杖双手，或魔杖加聚能器。" },
  { id: "spiritborn", name: "灵巫", main: "dex", resource: "活力", color: "#d07a3a", blurb: "灵兽之灵与长柄武器。专属暗金仍在核对。" },
  { id: "warlock", name: "术士", main: "int", resource: "愤怒", color: "#b06ad4", blurb: "诅咒、召唤与混沌。专属暗金仍在核对。" },
];

export const CLASS_BASE = {
  barbarian: { life: 1400, armor: 250, str: 100, dex: 8, int: 8, will: 8 },
  druid: { life: 1100, armor: 160, will: 100, str: 20, dex: 8, int: 8 },
  necromancer: { life: 900, armor: 100, int: 100, str: 8, dex: 8, will: 30 },
  paladin: { life: 1300, armor: 220, str: 90, dex: 8, int: 8, will: 40 },
  rogue: { life: 950, armor: 120, dex: 100, str: 20, int: 8, will: 8 },
  sorcerer: { life: 800, armor: 80, int: 100, str: 8, dex: 8, will: 20 },
  spiritborn: { life: 1000, armor: 140, dex: 100, str: 16, int: 8, will: 16 },
  warlock: { life: 850, armor: 90, int: 100, str: 8, dex: 8, will: 24 },
};

export const WEAPON_STYLES = {
  barbarian: [
    { id: "two-hand", name: "双手武器", weaponKind: "2h" },
    { id: "dual", name: "双持", weaponKind: "1h", offhandKind: "weapon" },
  ],
  druid: [
    { id: "staff", name: "双手法杖", weaponKind: "2h" },
    { id: "totem", name: "单手 + 图腾", weaponKind: "1h", offhandKind: "focus" },
  ],
  necromancer: [
    { id: "scythe", name: "双手镰", weaponKind: "2h" },
    { id: "focus", name: "单手 + 聚能器", weaponKind: "1h", offhandKind: "focus" },
    { id: "shield", name: "单手 + 盾", weaponKind: "1h", offhandKind: "shield" },
  ],
  paladin: [
    { id: "shield", name: "单手 + 盾", weaponKind: "1h", offhandKind: "shield" },
    { id: "two-hand", name: "双手武器", weaponKind: "2h" },
  ],
  rogue: [
    { id: "bow", name: "弓弩", weaponKind: "2h" },
    { id: "dual", name: "双持", weaponKind: "1h", offhandKind: "weapon" },
  ],
  sorcerer: [
    { id: "staff", name: "法杖", weaponKind: "2h" },
    { id: "wand", name: "魔杖 + 聚能器", weaponKind: "1h", offhandKind: "focus" },
  ],
  spiritborn: [
    { id: "glaive", name: "长柄武器", weaponKind: "2h" },
    { id: "dual", name: "双持", weaponKind: "1h", offhandKind: "weapon" },
  ],
  warlock: [
    { id: "staff", name: "法杖", weaponKind: "2h" },
    { id: "focus", name: "单手 + 聚能器", weaponKind: "1h", offhandKind: "focus" },
  ],
};

const TARGET = (id, min, weight = 1) => ({ id, min, weight });

export const PRESETS = [
  {
    id: "barb-whirlwind",
    classId: "barbarian",
    weaponStyle: "two-hand",
    name: "旋风斩",
    note: "凶猛旋风不在本季图鉴里，不再自动填。双手放大无尽怒火之威能。减伤用违抗之威能和勇力之威能。",
    requiredAspects: ["limitless-rage", "disobedience"],
    wantedAspects: ["might", "echoing-fury"],
    targets: [TARGET("crit", 25, 3), TARGET("atkSpd", 25, 2), TARGET("coreDmg", 40, 2), TARGET("life", 7000, 1), TARGET("armor", 3000, 1), TARGET("resource", 20, 2)],
  },
  {
    id: "druid-tornado",
    classId: "druid",
    weaponStyle: "staff",
    name: "龙卷风",
    note: "旧的风暴威能不在本季图鉴。龙卷风用自然平衡之威能，同伴用群奔之威能。",
    requiredAspects: ["natural-balance", "stampede"],
    wantedAspects: ["disobedience", "mending-stone"],
    targets: [TARGET("crit", 20, 2), TARGET("critDmg", 80, 2), TARGET("will", 800, 1), TARGET("life", 6500, 1), TARGET("resource", 20, 2), TARGET("armor", 2500, 1)],
  },
  {
    id: "necro-bone",
    classId: "necromancer",
    weaponStyle: "focus",
    name: "白骨矛",
    note: "攫取血脉和血肉暴露不在本季图鉴。白骨用齿状骨刺之威能，精魂用涌能鲜血之威能。",
    requiredAspects: ["serration", "potent-blood"],
    wantedAspects: ["embalmer", "hardened-bones"],
    targets: [TARGET("crit", 30, 3), TARGET("critDmg", 120, 3), TARGET("resource", 30, 2), TARGET("cdr", 20, 1), TARGET("life", 5500, 1), TARGET("int", 700, 1)],
  },
  {
    id: "pala-hammer",
    classId: "paladin",
    weaponStyle: "shield",
    name: "祝福之锤",
    note: "用盾牌握法。圣骑士专属暗金尚未入库，此方案用通用威能和词缀目标求解。",
    requiredAspects: ["expectant", "might"],
    wantedAspects: ["elements", "accelerating", "disobedience"],
    targets: [TARGET("crit", 22, 2), TARGET("coreDmg", 36, 2), TARGET("cdr", 20, 2), TARGET("life", 7500, 2), TARGET("allRes", 50, 2), TARGET("str", 700, 1)],
  },
  {
    id: "rogue-pen",
    classId: "rogue",
    weaponStyle: "bow",
    name: "穿透射击",
    note: "巧射不在本季图鉴。弓上放箭镞风暴之威能，腐蚀之威能提高灌注强度。",
    requiredAspects: ["arrow-storms", "corruption"],
    wantedAspects: ["accelerating", "edgemaster"],
    targets: [TARGET("crit", 28, 3), TARGET("vuln", 40, 2), TARGET("coreDmg", 40, 2), TARGET("dex", 700, 1), TARGET("life", 5500, 1), TARGET("lucky", 20, 1)],
  },
  {
    id: "sorc-ball",
    classId: "sorcerer",
    weaponStyle: "wand",
    name: "球状闪电",
    note: "引力和控场不在本季图鉴。单手没有两倍武器，效能之威能放到护符。无限法衣可以在暗金里设为必须。",
    requiredAspects: ["efficiency", "accelerating"],
    wantedAspects: ["splintering-energy", "conceited", "inner-calm"],
    targets: [TARGET("crit", 25, 2), TARGET("cdr", 25, 2), TARGET("coreDmg", 40, 2), TARGET("resource", 25, 2), TARGET("life", 5000, 1), TARGET("int", 700, 1)],
  },
  {
    id: "spirit-eagle",
    classId: "spiritborn",
    weaponStyle: "glaive",
    name: "鹰羽",
    note: "灵巫专属暗金尚未入库。长柄武器放大攻击威能，速度回火拉高攻速。",
    requiredAspects: ["accelerating", "edgemaster"],
    wantedAspects: ["ghostwalker", "wind-striker"],
    targets: [TARGET("atkSpd", 30, 3), TARGET("crit", 22, 2), TARGET("vuln", 30, 2), TARGET("move", 25, 1), TARGET("dex", 700, 1), TARGET("life", 5500, 1)],
  },
  {
    id: "lock-apocalypse",
    classId: "warlock",
    weaponStyle: "staff",
    name: "灾变",
    note: "术士专属暗金尚未入库。法杖放大元素威能，资源威能放在戒指。",
    requiredAspects: ["elements", "umbral"],
    wantedAspects: ["inner-calm", "conceited", "disobedience"],
    targets: [TARGET("coreDmg", 45, 3), TARGET("crit", 20, 2), TARGET("resource", 25, 2), TARGET("cdr", 18, 1), TARGET("life", 5500, 1), TARGET("int", 700, 1)],
  },
  {
    id: "balanced",
    classId: null,
    weaponStyle: null,
    name: "均衡",
    note: "不绑定职业。保留当前握法，用通用的输出和生存目标搜索。",
    requiredAspects: [],
    wantedAspects: ["disobedience", "accelerating", "umbral", "ghostwalker"],
    targets: [TARGET("crit", 20, 2), TARGET("life", 7000, 2), TARGET("allRes", 40, 1), TARGET("armor", 3000, 1), TARGET("cdr", 15, 1), TARGET("coreDmg", 30, 1)],
  },
];

export const CHANGELOG = [
  { date: "2026-12-02", kind: "同步", text: "威能句子和主百分比改从第16赛季图鉴读取。词缀用图鉴给出的上限。对不上图鉴的旧威能不再自动填入。" },
  { date: "2026-12-02", kind: "用词", text: "中文改成暗黑破坏神 IV 国服叫法：巫师、精魂、意志、全抗性、核心技能伤害。暗金和仍在用的威能按当前资料改名。对不上当前图鉴的旧威能标了「旧」。" },
  { date: "2026-11-26", kind: "功能", text: "选定 BD 后自动填入装备，并给出巅峰盘的推荐、一等效、二等效。每个部位按词条差列出替换。" },
  { date: "2026-11-26", kind: "功能", text: "自动配装器第一版：八职业、握法、威能孔位、护符 1.5 倍与双手 2 倍。" },
  { date: "2026-11-26", kind: "数据", text: "入库通用威能、五职业经典威能，以及一批神话与暗金。数值为规划值。" },
  { date: "2026-11-26", kind: "说明", text: "圣骑士、灵巫、术士可求解通用威能。专属暗金待赛季资料核对后再补。" },
];

const ASPECT_BY_ID = new Map(ASPECTS.map((a) => [a.id, a]));
const ITEM_BY_ID = new Map(ITEMS.map((a) => [a.id, a]));
const CLASS_BY_ID = new Map(CLASSES.map((a) => [a.id, a]));
const PRESET_BY_ID = new Map(PRESETS.map((a) => [a.id, a]));

export function getAspect(id) {
  return ASPECT_BY_ID.get(id) || null;
}

export function getItem(id) {
  return ITEM_BY_ID.get(id) || null;
}

export function getClass(id) {
  return CLASS_BY_ID.get(id) || null;
}

export function getPreset(id) {
  return PRESET_BY_ID.get(id) || null;
}

export function stylesFor(classId) {
  return WEAPON_STYLES[classId] || [];
}

export function styleById(classId, styleId) {
  return stylesFor(classId).find((s) => s.id === styleId) || stylesFor(classId)[0];
}

export function slotsFor(classId, styleId) {
  const style = styleById(classId, styleId);
  const slots = ARMOR_SLOTS.map((id) => ({
    id,
    type: id === "ring1" || id === "ring2" ? "ring" : id,
    label: SLOT_LABELS[id],
  }));
  const weapon = { id: "weapon", type: "weapon", label: SLOT_LABELS.weapon };
  if (style?.offhandKind) {
    const offName = style.offhandKind === "shield" ? "盾牌" : style.offhandKind === "focus" ? "聚能器" : "副手武器";
    return [
      weapon,
      { id: "offhand", type: "offhand", label: offName, offhandKind: style.offhandKind },
      ...slots,
    ];
  }
  return [weapon, ...slots];
}

export function contextFor(classId, styleId) {
  const style = styleById(classId, styleId);
  const klass = getClass(classId);
  return {
    classId,
    styleId: style?.id,
    weaponKind: style?.weaponKind || "2h",
    offhandKind: style?.offhandKind || null,
    main: klass?.main || "str",
  };
}

export function categoriesFor(slot, ctx) {
  if (slot.type === "offhand") return OFFHAND_CATEGORIES[ctx.offhandKind] || OFFHAND_CATEGORIES[slot.offhandKind] || ["offensive"];
  return SLOT_CATEGORIES[slot.type] || [];
}

export function slotMultiplier(slot, ctx) {
  const type = typeof slot === "string" ? slot : slot.type;
  if (type === "amulet") return 1.5;
  if (type === "weapon" && ctx.weaponKind === "2h") return 2;
  return 1;
}

export function classAllows(entry, classId) {
  if (!entry.classes || entry.classes.includes("all")) return true;
  return entry.classes.includes(classId);
}

export function aspectFits(aspectEntry, slot, ctx) {
  if (!aspectEntry) return false;
  if (!classAllows(aspectEntry, ctx.classId)) return false;
  return categoriesFor(slot, ctx).includes(aspectEntry.category);
}

export function itemFits(itemEntry, slot, ctx) {
  if (!itemEntry) return false;
  if (!classAllows(itemEntry, ctx.classId)) return false;
  if (slot.type === "weapon") {
    if (itemEntry.slot !== "weapon") return false;
    return ctx.weaponKind === "2h" ? itemEntry.hands === "2h" : itemEntry.hands === "1h";
  }
  if (slot.type === "offhand") {
    if (ctx.offhandKind === "weapon") return itemEntry.slot === "weapon" && itemEntry.hands === "1h";
    return itemEntry.slot === "offhand" && itemEntry.offhandKind === ctx.offhandKind;
  }
  return itemEntry.slot === slot.type;
}

export function legalSlotsForAspect(aspectEntry, slots, ctx) {
  return slots.filter((slot) => aspectFits(aspectEntry, slot, ctx));
}

export function templateAffixes(slotType, templateId, classId, offhandKind) {
  const table = slotType === "offhand" && offhandKind && TEMPLATES[`offhand-${offhandKind}`]
    ? TEMPLATES[`offhand-${offhandKind}`]
    : TEMPLATES[slotType];
  const pack = table?.[templateId];
  if (!pack) return {};
  const main = getClass(classId)?.main;
  const affixes = { ...pack.affixes };
  const fromStat = main && pack.mainByStat?.[main];
  if (fromStat) affixes[main] = (affixes[main] || 0) + fromStat;
  else if (main && affixes.main) affixes[main] = (affixes[main] || 0) + affixes.main;
  delete affixes.main;
  return affixes;
}

export function aspectsForClass(classId) {
  return ASPECTS.filter((a) => classAllows(a, classId));
}

export function itemsForClass(classId) {
  return ITEMS.filter((a) => classAllows(a, classId));
}

export function defaultTargets() {
  return [
    { id: "crit", min: 20, weight: 2, on: true },
    { id: "critDmg", min: 80, weight: 1, on: false },
    { id: "atkSpd", min: 20, weight: 1, on: false },
    { id: "vuln", min: 30, weight: 1, on: false },
    { id: "coreDmg", min: 30, weight: 1, on: true },
    { id: "overpower", min: 40, weight: 1, on: false },
    { id: "life", min: 7000, weight: 2, on: true },
    { id: "armor", min: 3000, weight: 1, on: true },
    { id: "allRes", min: 40, weight: 1, on: true },
    { id: "dr", min: 20, weight: 1, on: false },
    { id: "cdr", min: 15, weight: 1, on: true },
    { id: "resource", min: 20, weight: 1, on: false },
    { id: "lucky", min: 20, weight: 1, on: false },
    { id: "skills", min: 4, weight: 3, on: false },
    { id: "move", min: 25, weight: 1, on: false },
    { id: "str", min: 700, weight: 1, on: false },
    { id: "dex", min: 700, weight: 1, on: false },
    { id: "int", min: 700, weight: 1, on: false },
    { id: "will", min: 700, weight: 1, on: false },
  ];
}

export function formatNumber(id, value) {
  const affix = AFFIXES[id];
  const n = Math.round((value || 0) * 10) / 10;
  const text = Number.isInteger(n) ? String(n) : n.toFixed(1);
  if (!affix) return text;
  return affix.unit === "%" ? `${text}%` : text;
}

export function categoryName(id) {
  return CATEGORIES[id]?.name || id;
}

export const PANEL_STATS = ["life", "armor", "allRes", "dr", "crit", "critDmg", "atkSpd", "vuln", "coreDmg", "cdr", "resource", "lucky", "move", "skills"];

export const RULE_ROWS = [
  ["头盔", "防御、通用、资源"],
  ["胸甲", "防御、通用"],
  ["手套", "攻击、通用"],
  ["裤子", "防御"],
  ["靴子", "机动、通用"],
  ["武器", "攻击。双手武器上的威能强度 ×2"],
  ["戒指", "攻击、资源"],
  ["护符", "全部类别，威能强度 ×1.5"],
  ["盾牌", "防御、通用"],
  ["聚能器", "攻击、通用"],
  ["双持副手", "攻击，强度 ×1"],
];
