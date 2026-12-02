/**
 * Paragon paths for each build.
 * Board and glyph names follow the common Codex names.
 * Paladin, Spiritborn and Warlock boards are ordered by affix priority;
 * their season-specific board titles are not invented here.
 */

function board(order, name, en, glyph, legendary, take, why, serves) {
  return { order, name, en, glyph, legendary, take, why, serves };
}

function path(rank, name, summary, boards) {
  return { rank, name, summary, boards };
}

const PLANS = {
  "barb-whirlwind": {
    classId: "barbarian",
    budget: 220,
    paths: [
      path("推荐", "易伤输出", "先让利用吃到敏捷，再点战争使者和处决者。约 220 点内放弃辐射外的无效点。", [
        board(1, "起始盘", "Starter", "领域", null, "力量、伤害减免", "用最少的点接到战争使者。领域吃辐射里的力量。", ["str", "life"]),
        board(2, "战争使者", "Warbringer", "利用", "战争使者", "敏捷、易伤伤害", "利用使受伤目标易伤。传奇节点在有坚韧时提高伤害。", ["vuln", "coreDmg"]),
        board(3, "处决者", "Decimator", "无畏", "处决者", "意志、对易伤伤害", "无畏同时给伤害和减伤。处决者吃易伤和压制层。", ["coreDmg", "dr"]),
        board(4, "杀戮", "Carnage", "怒意", "杀戮", "攻速、物理伤害", "杀戮给狂暴攻速。怒气词缀不够时，这条比纯暴击盘更稳。", ["atkSpd", "coreDmg"]),
      ]),
      path("一等效", "暴击盘", "暴击或暴击伤害达不到下限时，用无瑕技法和复仇替换处决者。易伤收益会下降。", [
        board(1, "起始盘", "Starter", "领域", null, "力量、暴击几率", "仍然先接出去，辐射里改点暴击。", ["crit", "str"]),
        board(2, "战争使者", "Warbringer", "利用", "战争使者", "敏捷、易伤伤害", "易伤来源留着，不把利用拿掉。", ["vuln", "coreDmg"]),
        board(3, "无瑕技法", "Flawless Technique", "复仇", "无瑕技法", "暴击几率、暴击伤害", "连续使用同一武器时堆暴击。旋风斩长按正好吃到。", ["crit", "critDmg"]),
        board(4, "浴血", "Blood Rage", "怒火", "浴血", "狂暴伤害、怒气", "浴血在狂暴时给一段独立伤害。怒火补核心技能伤害。", ["coreDmg", "resource"]),
      ]),
      path("二等效", "生存盘", "生命、护甲或冷却明显不够时走这条。核心技能伤害会掉一截，高层更不容易碎。", [
        board(1, "起始盘", "Starter", "痛饮", null, "意志、最大生命", "痛饮吃意志，顺手补生命和恢复。", ["life", "will"]),
        board(2, "战争使者", "Warbringer", "无畏", "战争使者", "坚韧、伤害减免", "无畏替换利用。易伤要靠装备词缀补。", ["dr", "life"]),
        board(3, "武器大师", "Weapons Master", "元帅", "武器大师", "冷却时间缩减、怒气", "元帅缩短战吼冷却，怒气词缀更稳。", ["cdr", "resource"]),
        board(4, "出血", "Hemorrhage", "领域", "出血", "最大生命、物理伤害", "出血盘的生命和减伤节点多，当作收尾盘。", ["life", "armor"]),
      ]),
    ],
  },
  "druid-tornado": {
    classId: "druid",
    budget: 220,
    paths: [
      path("推荐", "风暴盘", "龙卷风吃雷鸣的传奇节点。雕文先满足利用和灵体的属性门槛。", [
        board(1, "起始盘", "Starter", "领域", null, "意志、伤害减免", "意志是德鲁伊主属性，领域正好吃它。", ["will", "life"]),
        board(2, "雷鸣", "Thunderstruck", "利用", "雷鸣", "敏捷、暴击伤害", "雷鸣提高雷电伤害。利用负责易伤。", ["coreDmg", "critDmg"]),
        board(3, "大地崩坏", "Earthen Devastation", "灵体", "大地崩坏", "意志、暴击几率", "灵体按意志加伤害。大地和风暴一起点时收益最高。", ["will", "crit"]),
        board(4, "加剧恶意", "Heightened Malice", "牙爪", "加剧恶意", "对控制目标的伤害", "牙爪吃近战与变形。控制词缀来自流沙时，这张盘是收尾。", ["coreDmg", "crit"]),
      ]),
      path("一等效", "暴击变形", "暴击伤害堆不满时，把大地崩坏换成内在野兽，雕文改巨熊。", [
        board(1, "起始盘", "Starter", "领域", null, "意志、暴击几率", "起始盘改点暴击，少拿生命。", ["crit", "will"]),
        board(2, "雷鸣", "Thunderstruck", "利用", "雷鸣", "敏捷、暴击伤害", "雷鸣保留，龙卷风的主要伤害盘不动。", ["coreDmg", "critDmg"]),
        board(3, "内在野兽", "Inner Beast", "巨熊", "内在野兽", "暴击伤害、变形伤害", "巨熊之怒期间，巨熊雕文和这张盘叠在一起。", ["critDmg", "coreDmg"]),
        board(4, "加剧恶意", "Heightened Malice", "牙爪", "加剧恶意", "暴击几率", "收尾仍然要一段对受控目标的伤害。", ["crit", "coreDmg"]),
      ]),
      path("二等效", "生存盘", "生命和护甲不够时，用生存本能替换加剧恶意。风暴伤害会下降。", [
        board(1, "起始盘", "Starter", "领域", null, "意志、最大生命", "先把生命垫起来。", ["life", "will"]),
        board(2, "雷鸣", "Thunderstruck", "利用", "雷鸣", "伤害减免、敏捷", "雷鸣留着，否则龙卷风没有主盘。", ["coreDmg", "dr"]),
        board(3, "生存本能", "Survival Instincts", "坚韧", "生存本能", "护甲、伤害减免", "坚韧类雕文吃减伤节点。护甲词缀靠这张盘补。", ["armor", "dr"]),
        board(4, "大地崩坏", "Earthen Devastation", "灵体", "大地崩坏", "意志、最大生命", "灵体仍然吃意志，只是少了一张纯输出盘。", ["will", "life"]),
      ]),
    ],
  },
  "necro-bone": {
    classId: "necromancer",
    budget: 220,
    paths: [
      path("推荐", "白骨暴击", "骨矛吃暴击和精魂。死亡气息负责易伤，骨殖盘收精魂和冷却。", [
        board(1, "起始盘", "Starter", "实体", null, "智力、暴击几率", "实体吃智力，起始盘先把暴击点出来。", ["int", "crit"]),
        board(2, "死亡气息", "Scent of Death", "利用", "死亡气息", "敏捷、易伤伤害", "利用补易伤。骨矛本身不太易伤，这张盘是来源。", ["vuln", "coreDmg"]),
        board(3, "食尸", "Flesh-eater", "牺牲", "食尸", "暴击伤害、精魂", "牺牲用仆从换自己的伤害，骨矛通常不养骷髅法师。", ["critDmg", "resource"]),
        board(4, "骨殖", "Bone Graft", "控制", "骨殖", "冷却时间缩减、精魂上限", "控制吃精魂和冷却。骨矛的循环靠这张盘收尾。", ["cdr", "resource"]),
      ]),
      path("一等效", "精魂盘", "精魂或冷却先崩时，把食尸换成血债血偿，雕文仍用牺牲。暴击伤害会少一段。", [
        board(1, "起始盘", "Starter", "实体", null, "智力、精魂", "起始盘改点资源，暴击改由装备词缀承担。", ["resource", "int"]),
        board(2, "死亡气息", "Scent of Death", "利用", "死亡气息", "易伤伤害", "易伤盘保留。", ["vuln", "coreDmg"]),
        board(3, "血债血偿", "Blood Begets Blood", "牺牲", "血债血偿", "精魂回复、核心技能伤害", "用血资源节点顶精魂缺口。", ["resource", "coreDmg"]),
        board(4, "骨殖", "Bone Graft", "控制", "骨殖", "冷却时间缩减", "冷却仍然放在最后一张。", ["cdr", "resource"]),
      ]),
      path("二等效", "生存盘", "生命不够时，用巨怪替换食尸。骨矛伤害下降，站场更好。", [
        board(1, "起始盘", "Starter", "实体", null, "智力、最大生命", "先补生命。", ["life", "int"]),
        board(2, "死亡气息", "Scent of Death", "利用", "死亡气息", "伤害减免、易伤", "易伤还要，但辐射里改点减伤。", ["dr", "vuln"]),
        board(3, "巨怪", "Hulking Monstrosity", "坚韧", "巨怪", "最大生命、护甲", "巨怪是死灵的生命盘。", ["life", "armor"]),
        board(4, "骨殖", "Bone Graft", "控制", "骨殖", "冷却时间缩减、精魂", "循环盘不拿掉，否则骨矛断资源。", ["cdr", "resource"]),
      ]),
    ],
  },
  "rogue-pen": {
    classId: "rogue",
    budget: 220,
    paths: [
      path("推荐", "穿透盘", "穿透射击吃易伤和暴击。利用放在致命伏击，敏捷交给精明。", [
        board(1, "起始盘", "Starter", "精明", null, "敏捷、暴击几率", "精明吃敏捷，起始盘先满足门槛。", ["dex", "crit"]),
        board(2, "致命伏击", "Deadly Ambush", "利用", "致命伏击", "易伤伤害、暴击伤害", "伏击和利用叠在易伤上，和腐化威能是同一条线。", ["vuln", "critDmg"]),
        board(3, "利用弱点", "Exploit Weakness", "战斗", "利用弱点", "对控制与易伤的伤害", "战斗雕文补通用伤害。", ["coreDmg", "vuln"]),
        board(4, "不留活口", "No Witnesses", "地盘", "不留活口", "幸运一击、移速", "地盘吃敏捷。幸运一击词缀靠这张盘补。", ["lucky", "dex"]),
      ]),
      path("一等效", "暴击盘", "暴击不够、易伤已经够时，用偷袭替换利用弱点。", [
        board(1, "起始盘", "Starter", "精明", null, "敏捷、暴击几率", "暴击从起始盘就开始点。", ["crit", "dex"]),
        board(2, "致命伏击", "Deadly Ambush", "利用", "致命伏击", "暴击伤害", "利用保留。", ["critDmg", "vuln"]),
        board(3, "偷袭", "Cheap Shot", "削片", "偷袭", "暴击几率、控制伤害", "偷袭在目标被控制时给暴击。", ["crit", "coreDmg"]),
        board(4, "不留活口", "No Witnesses", "地盘", "不留活口", "暴击伤害、敏捷", "收尾改点暴击，少拿幸运一击。", ["critDmg", "dex"]),
      ]),
      path("二等效", "生存盘", "生命偏低时，用怪异赏金替换不留活口，雕文改坚韧。远程伤害会掉。", [
        board(1, "起始盘", "Starter", "精明", null, "敏捷、最大生命", "先补生命。", ["life", "dex"]),
        board(2, "致命伏击", "Deadly Ambush", "利用", "致命伏击", "伤害减免、易伤", "主盘留着，辐射里加点减伤。", ["dr", "vuln"]),
        board(3, "怪异赏金", "Eldritch Bounty", "坚韧", "怪异赏金", "护甲、全抗性", "这张盘的防御节点密。", ["armor", "allRes"]),
        board(4, "利用弱点", "Exploit Weakness", "战斗", "利用弱点", "核心技能伤害", "还留一张输出盘，避免变成纯肉。", ["coreDmg", "life"]),
      ]),
    ],
  },
  "sorc-ball": {
    classId: "sorcerer",
    budget: 220,
    paths: [
      path("推荐", "球电盘", "球状闪电吃攻速、冷却和易伤。无尽导管是主盘，战术家负责智力与冷却。", [
        board(1, "起始盘", "Starter", "战术家", null, "智力、冷却时间缩减", "战术家吃智力。球电要转起来，冷却先点。", ["int", "cdr"]),
        board(2, "无尽导管", "Ceaseless Conduit", "毁灭", "无尽导管", "电击伤害、暴击伤害", "毁灭是巫师的通用伤害雕文，导管盘的智力够它吃。", ["coreDmg", "critDmg"]),
        board(3, "静电涌流", "Static Surge", "利用", "静电涌流", "敏捷、易伤伤害", "利用补易伤。球电本身不太挂易伤。", ["vuln", "coreDmg"]),
        board(4, "附魔大师", "Enchantment Master", "释放", "附魔大师", "法力回复、冷却", "释放吃资源。法力词缀不够时靠这张盘。", ["resource", "cdr"]),
      ]),
      path("一等效", "冷却盘", "冷却或资源先不够时，把静电涌流换成燃烧本能以外的资源盘，利用改放到导管。", [
        board(1, "起始盘", "Starter", "战术家", null, "智力、冷却时间缩减", "冷却权重提高，少点伤害。", ["cdr", "int"]),
        board(2, "无尽导管", "Ceaseless Conduit", "利用", "无尽导管", "易伤、冷却", "利用挪到主盘，少占一张盘。", ["vuln", "cdr"]),
        board(3, "附魔大师", "Enchantment Master", "释放", "附魔大师", "法力、冷却时间缩减", "资源和冷却叠在同一张盘。", ["resource", "cdr"]),
        board(4, "元素召唤者", "Elemental Summoner", "毁灭", "元素召唤者", "核心技能伤害", "还留一张纯伤害盘。", ["coreDmg", "crit"]),
      ]),
      path("二等效", "生存盘", "生命和减伤不够时，用加固替换释放。球电的法力更紧。", [
        board(1, "起始盘", "Starter", "战术家", null, "智力、最大生命", "先补生命。", ["life", "int"]),
        board(2, "无尽导管", "Ceaseless Conduit", "毁灭", "无尽导管", "电击伤害", "主盘不动。", ["coreDmg", "critDmg"]),
        board(3, "严寒命运", "Frigid Fate", "加固", "严寒命运", "伤害减免、最大生命", "加固吃防御节点。", ["dr", "life"]),
        board(4, "静电涌流", "Static Surge", "利用", "静电涌流", "易伤、智力", "易伤还要，否则输出盘会空。", ["vuln", "int"]),
      ]),
    ],
  },
  "pala-hammer": {
    classId: "paladin",
    budget: 220,
    paths: [
      path("推荐", "锤击盘", "圣骑士专属盘名仍按赛季客户端核对。顺序按祝福之锤要的词条来：暴击、冷却、力量。", [
        board(1, "起始盘", "Starter", "吃力量的增伤雕文", null, "力量、暴击几率", "先满足雕文的力量门槛，再接第一块附加盘。", ["str", "crit"]),
        board(2, "第一附加盘", "Damage board", "易伤雕文", "与锤击直接相关的传奇节点", "暴击伤害、核心技能伤害", "传奇节点要打在祝福之锤的伤害上，无效点不点。", ["coreDmg", "critDmg"]),
        board(3, "第二附加盘", "Cooldown board", "冷却雕文", "缩短防御或祝福冷却的节点", "冷却时间缩减、信仰回复", "锤和盾的循环靠冷却，不靠攻速。", ["cdr", "resource"]),
        board(4, "收尾盘", "Closer", "范围增幅雕文", "辐射偏一侧的传奇节点", "力量、暴击", "只点单侧门槛，把点数留在 220 以内。", ["str", "crit"]),
      ]),
      path("一等效", "冷却优先", "冷却低于下限时，把第二张盘提前，伤害盘后置。", [
        board(1, "起始盘", "Starter", "冷却雕文", null, "力量、冷却时间缩减", "起始盘先拿冷却。", ["cdr", "str"]),
        board(2, "第一附加盘", "Cooldown board", "冷却雕文", "减冷却的传奇节点", "冷却、伤害减免", "先保证锤子转得起来。", ["cdr", "dr"]),
        board(3, "第二附加盘", "Damage board", "暴击雕文", "锤击伤害传奇节点", "暴击几率、核心技能伤害", "伤害盘后上。", ["crit", "coreDmg"]),
        board(4, "收尾盘", "Closer", "力量雕文", null, "力量", "只补主属性门槛。", ["str"]),
      ]),
      path("二等效", "生存盘", "生命或全抗性不够时，用防御传奇节点替换收尾的伤害盘。", [
        board(1, "起始盘", "Starter", "吃力量的防御雕文", null, "力量、最大生命", "先补生命。", ["life", "str"]),
        board(2, "第一附加盘", "Defense board", "减伤雕文", "坚韧或格挡相关节点", "伤害减免、全抗性", "盾牌握法的词条在这里补。", ["dr", "allRes"]),
        board(3, "第二附加盘", "Damage board", "暴击雕文", "锤击伤害节点", "暴击、核心技能伤害", "留一张输出盘。", ["crit", "coreDmg"]),
        board(4, "收尾盘", "Closer", "冷却雕文", null, "冷却时间缩减", "循环不能断。", ["cdr"]),
      ]),
    ],
  },
  "spirit-eagle": {
    classId: "spiritborn",
    budget: 220,
    paths: [
      path("推荐", "鹰速盘", "灵巫专属盘名仍按赛季客户端核对。鹰羽先堆攻速和暴击，雕文吃敏捷。", [
        board(1, "起始盘", "Starter", "吃敏捷的攻速雕文", null, "敏捷、攻击速度", "长柄武器已经放大了威能，盘上补攻速。", ["dex", "atkSpd"]),
        board(2, "第一附加盘", "Speed board", "暴击雕文", "与鹰灵伤害相关的传奇节点", "暴击几率、易伤伤害", "易伤不够时，这张盘优先于纯移速。", ["crit", "vuln"]),
        board(3, "第二附加盘", "Mobility board", "移速雕文", "位移或灵击节点", "移动速度、攻击速度", "移速词缀和攻速叠在一起。", ["move", "atkSpd"]),
        board(4, "收尾盘", "Closer", "范围增幅雕文", null, "敏捷", "只点辐射内的敏捷，控制在约 220 点。", ["dex"]),
      ]),
      path("一等效", "暴击盘", "暴击低于下限、攻速已经够时，把移速盘换成暴击盘。", [
        board(1, "起始盘", "Starter", "暴击雕文", null, "敏捷、暴击几率", "起始就拿暴击。", ["crit", "dex"]),
        board(2, "第一附加盘", "Crit board", "暴击伤害雕文", "鹰灵暴击节点", "暴击伤害、核心技能伤害", "攻速让给装备词缀。", ["critDmg", "coreDmg"]),
        board(3, "第二附加盘", "Vulnerable board", "易伤雕文", "易伤传奇节点", "易伤伤害", "易伤仍要有来源。", ["vuln"]),
        board(4, "收尾盘", "Closer", "敏捷雕文", null, "敏捷、攻击速度", "门槛收尾。", ["dex", "atkSpd"]),
      ]),
      path("二等效", "生存盘", "生命不够时少拿一张速度盘，改拿减伤。移速会掉。", [
        board(1, "起始盘", "Starter", "敏捷雕文", null, "敏捷、最大生命", "先补生命。", ["life", "dex"]),
        board(2, "第一附加盘", "Defense board", "减伤雕文", "防御传奇节点", "伤害减免、生命", "速度 BD 的生存盘只换一张。", ["dr", "life"]),
        board(3, "第二附加盘", "Speed board", "攻速雕文", "鹰灵伤害节点", "攻击速度、暴击", "主输出盘保留。", ["atkSpd", "crit"]),
        board(4, "收尾盘", "Closer", "易伤雕文", null, "易伤伤害", "不把易伤也拿掉。", ["vuln"]),
      ]),
    ],
  },
  "lock-apocalypse": {
    classId: "warlock",
    budget: 220,
    paths: [
      path("推荐", "灾变盘", "术士专属盘名仍按赛季客户端核对。灾变先堆核心技能伤害和资源，雕文吃智力。", [
        board(1, "起始盘", "Starter", "吃智力的伤害雕文", null, "智力、暴击几率", "起始盘满足智力门槛。", ["int", "crit"]),
        board(2, "第一附加盘", "Damage board", "持续或核心技能伤害雕文", "与灾变技能相关的传奇节点", "核心技能伤害、暴击伤害", "传奇节点要打在主技能上。", ["coreDmg", "critDmg"]),
        board(3, "第二附加盘", "Resource board", "资源雕文", "回资源的传奇节点", "资源回复、冷却时间缩减", "对应装备上的暗影威能，盘上再补一层。", ["resource", "cdr"]),
        board(4, "收尾盘", "Closer", "易伤或控制雕文", null, "智力、控制增伤", "只点单侧，把总点数留在 220 左右。", ["int", "coreDmg"]),
      ]),
      path("一等效", "资源盘", "资源回复先不够时，资源盘提前，伤害盘后置。", [
        board(1, "起始盘", "Starter", "资源雕文", null, "智力、资源", "起始就补资源。", ["resource", "int"]),
        board(2, "第一附加盘", "Resource board", "冷却雕文", "回资源节点", "冷却、资源", "循环优先。", ["cdr", "resource"]),
        board(3, "第二附加盘", "Damage board", "核心技能伤害雕文", "灾变伤害节点", "核心技能伤害", "伤害盘后上。", ["coreDmg"]),
        board(4, "收尾盘", "Closer", "暴击雕文", null, "暴击几率", "暴击用收尾盘补。", ["crit"]),
      ]),
      path("二等效", "生存盘", "生命不够时换一张减伤盘。灾变的伤害会明显下降。", [
        board(1, "起始盘", "Starter", "智力雕文", null, "智力、最大生命", "先补生命。", ["life", "int"]),
        board(2, "第一附加盘", "Defense board", "减伤雕文", "防御传奇节点", "伤害减免、生命", "和违抗威能是同一路。", ["dr", "life"]),
        board(3, "第二附加盘", "Damage board", "核心技能伤害雕文", "灾变伤害节点", "核心技能伤害", "留一张输出盘。", ["coreDmg"]),
        board(4, "收尾盘", "Closer", "资源雕文", null, "资源、冷却", "资源不能断。", ["resource", "cdr"]),
      ]),
    ],
  },
};

const SIGNATURE = {
  barbarian: "barb-whirlwind",
  druid: "druid-tornado",
  necromancer: "necro-bone",
  paladin: "pala-hammer",
  rogue: "rogue-pen",
  sorcerer: "sorc-ball",
  spiritborn: "spirit-eagle",
  warlock: "lock-apocalypse",
};

export function paragonFor(presetId, classId) {
  const direct = PLANS[presetId];
  if (direct) return { ...direct, id: presetId, usingDefault: presetId === "balanced" };
  const id = SIGNATURE[classId];
  const plan = id ? PLANS[id] : null;
  if (!plan) return null;
  return { ...plan, id, usingDefault: true };
}

export function pathByRank(plan, rank) {
  if (!plan) return null;
  return plan.paths.find((item) => item.rank === rank) || plan.paths[0];
}
