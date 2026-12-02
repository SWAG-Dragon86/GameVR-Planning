import {
  AFFIXES,
  ASPECTS,
  CATEGORIES,
  CLASSES,
  ITEMS,
  OFFHAND_CATEGORIES,
  SLOT_CATEGORIES,
  categoryName,
  classAllows,
  formatNumber,
  getClass,
} from "./data.js";
import { el, mountChrome } from "./dom.js";
import { SEASON_OFFLINE, onSeason, prepareSeason, refreshSeason, renderSeason, seasonState } from "./season.js";

mountChrome("codex");
prepareSeason();

const SLOT_NAME = {
  helm: "头盔",
  chest: "胸甲",
  gloves: "手套",
  pants: "裤子",
  boots: "靴子",
  weapon: "武器（双手 ×2）",
  ring: "戒指",
  amulet: "护符 ×1.5",
};

const state = {
  q: "",
  classId: "all",
  category: "all",
};

function slotHint(aspect) {
  const names = [];
  for (const [slot, cats] of Object.entries(SLOT_CATEGORIES)) {
    if (cats.includes(aspect.category)) names.push(SLOT_NAME[slot]);
  }
  if (OFFHAND_CATEGORIES.shield.includes(aspect.category)) names.push("盾牌");
  if (OFFHAND_CATEGORIES.focus.includes(aspect.category)) names.push("聚能器");
  return names.join("、");
}

function classLabel(entry) {
  if (!entry.classes || entry.classes.includes("all")) return "全职业";
  return entry.classes.map((id) => getClass(id)?.name || id).join("、");
}

function matches(entry) {
  if (state.classId !== "all" && !classAllows(entry, state.classId)) return false;
  if (state.category !== "all" && entry.category !== state.category) return false;
  if (!state.q) return true;
  const hay = `${entry.name} ${entry.en} ${entry.summary || ""} ${entry.power || ""}`.toLowerCase();
  return hay.includes(state.q);
}

function renderFilters() {
  const host = document.querySelector("#codex-filters");
  const search = el("input", {
    class: "text",
    type: "search",
    placeholder: "搜索中文、英文或效果",
    value: state.q,
    oninput: (event) => {
      state.q = event.target.value.trim().toLowerCase();
      renderLists();
    },
  });
  const classSelect = el("select", {
    class: "select",
    onchange: (event) => {
      state.classId = event.target.value;
      renderLists();
    },
  }, [
    el("option", { value: "all", text: "全部职业" }),
    ...CLASSES.map((klass) => el("option", { value: klass.id, text: klass.name })),
  ]);
  classSelect.value = state.classId;
  const chips = ["all", ...Object.keys(CATEGORIES)].map((id) => el("button", {
    class: `chip${state.category === id ? " is-on" : ""}`,
    type: "button",
    text: id === "all" ? "全部类别" : categoryName(id),
    onclick: () => {
      state.category = id;
      renderFilters();
      renderLists();
    },
  }));
  host.replaceChildren(search, classSelect, ...chips);
}

function catalogCards() {
  const catalog = seasonState();
  if (!catalog?.aspects?.length) return null;
  const solving = new Set(ASPECTS.filter((aspect) => aspect.live && matches(aspect)).map((aspect) => aspect.name));
  return catalog.aspects.filter((aspect) => {
    if (state.category !== "all" && CATEGORY[aspect.category] !== state.category) return false;
    if (state.classId !== "all") {
      const classId = CLASS_ID[aspect.className];
      if (classId && classId !== "all" && classId !== state.classId) return false;
    }
    if (!state.q) return true;
    return `${aspect.name} ${aspect.effect} ${aspect.slug}`.toLowerCase().includes(state.q);
  }).map((aspect) => el("article", { class: "card" }, [
    el("p", { class: "step-no", text: `${aspect.category} · ${aspect.className}${solving.has(aspect.name) ? " · 参与求解" : ""}` }),
    el("h3", { text: aspect.name }),
    el("p", { text: aspect.effect }),
    el("p", { text: aspect.roll == null ? "图鉴句子里没有单独的百分比。" : `主百分比 ${aspect.roll}。护符 ×1.5，双手武器 ×2，只乘这个数。` }),
  ]));
}

const CATEGORY = { 攻击: "offensive", 防御: "defensive", 通用: "utility", 资源: "resource", 机动: "mobility" };
const CLASS_ID = {
  全职业: "all", 野蛮人: "barbarian", 德鲁伊: "druid", 死灵法师: "necromancer", 圣骑士: "paladin",
  游侠: "rogue", 巫师: "sorcerer", 灵巫: "spiritborn", 术士: "warlock",
};

function fallbackAspects() {
  return ASPECTS.filter((aspect) => matches(aspect)).map((aspect) => el("article", {
    class: "card",
    id: `aspect-${aspect.id}`,
  }, [
    el("p", { class: "step-no", text: `${categoryName(aspect.category)} · ${classLabel(aspect)}` }),
    el("h3", { text: aspect.name }),
    el("p", { text: aspect.en }),
    el("p", { text: aspect.summary }),
    el("p", { text: aspect.roll == null ? "图鉴句子里没有单独的百分比。" : `主百分比 ${aspect.roll}。护符 ×1.5，双手武器 ×2，只乘这个数。可放：${slotHint(aspect)}。` }),
  ]));
}

function renderLists() {
  const aspects = catalogCards() || fallbackAspects();
  const items = ITEMS.filter((item) => {
    if (state.classId !== "all" && !classAllows(item, state.classId)) return false;
    if (!state.q) return true;
    const hay = `${item.name} ${item.en} ${item.power}`.toLowerCase();
    return hay.includes(state.q);
  });
  document.querySelector("#aspect-codex").replaceChildren(...aspects);
  document.querySelector("#item-codex").replaceChildren(...items.map((item) => {
    const affix = Object.entries(item.affixes)
      .map(([id, value]) => `${AFFIXES[id]?.name || id} ${formatNumber(id, value)}`)
      .join(" · ");
    const where = item.slot === "weapon"
      ? (item.hands === "2h" ? "双手武器" : "单手武器")
      : item.slot === "offhand"
        ? (item.offhandKind === "shield" ? "盾牌" : "副手")
        : SLOT_NAME[item.slot]?.replace("（双手 ×2）", "").replace(" ×1.5", "") || item.slot;
    const note = item.live ? "图鉴上的最大掷值。" : "这件还没对上赛季物品页。";
    return el("article", { class: "card", id: `item-${item.id}` }, [
      el("p", { class: `step-no quality-${item.quality}`, text: `${item.quality === "mythic" ? "神话" : "暗金"} · ${where} · ${classLabel(item)}` }),
      el("h3", { text: item.name }),
      el("p", { text: item.en }),
      el("p", { text: item.power }),
      el("p", { text: [affix, note].filter(Boolean).join(" ") }),
    ]);
  }));
  if (!aspects.length) document.querySelector("#aspect-codex").append(el("p", { class: "panel-note", text: "没有符合的威能。" }));
  if (!items.length) document.querySelector("#item-codex").append(el("p", { class: "panel-note", text: "没有符合的暗金。" }));
}

function paintSeason(extra = {}) {
  renderSeason(document.querySelector("#season-status"), {
    ...extra,
    onSync: async () => {
      paintSeason({ busy: true });
      try {
        await refreshSeason(true);
      } catch {
        paintSeason({ error: SEASON_OFFLINE });
        return;
      }
      renderLists();
      paintSeason();
    },
  });
}

renderFilters();
renderLists();
paintSeason();
onSeason(() => {
  renderLists();
  paintSeason();
});
refreshSeason(false).catch(() => {});

const hash = location.hash.replace("#", "");
if (hash) document.getElementById(hash)?.scrollIntoView({ block: "center" });
