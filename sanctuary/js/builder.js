import {
  AFFIXES,
  AFFIX_GROUPS,
  CATEGORIES,
  CLASS_BASE,
  CLASSES,
  PANEL_STATS,
  TEMPLATES,
  TEMPLATE_IDS,
  aspectsForClass,
  categoryName,
  classAllows,
  contextFor,
  defaultTargets,
  formatNumber,
  getAspect,
  getClass,
  getItem,
  PRESETS,
  getPreset,
  itemFits,
  aspectFits,
  itemsForClass,
  slotsFor,
  stylesFor,
  templateAffixes,
} from "./data.js";
import { el, fill, formatDate, icon, mountChrome } from "./dom.js";
import { contributions, evaluate, slotEquivalents, solve } from "./solver.js";
import { paragonFor, pathByRank } from "./paragon.js";
import { loadBuilds, loadState, saveBuilds, saveState } from "./store.js";
import { SEASON_OFFLINE, onSeason, prepareSeason, refreshSeason, renderSeason } from "./season.js";

mountChrome("builder");
prepareSeason();

const MAINS = new Set(["str", "dex", "int", "will"]);
const WEIGHTS = [
  [1, "普通"],
  [2, "重要"],
  [3, "核心"],
];

function blankState() {
  return {
    classId: "barbarian",
    weaponStyle: "two-hand",
    targets: defaultTargets(),
    requiredAspects: [],
    wantedAspects: [],
    requiredUniques: [],
    excludedUniques: [],
    locks: {},
    gear: {},
    aspectQuery: "",
    aspectCategory: "all",
    presetId: null,
    paragonRank: "推荐",
    note: "这是暗黑破坏神 IV。写下词条下限，把关键威能标成必须。双手武器的攻击威能按两倍计算。",
  };
}

const state = hydrate(loadState());
let outcome = null;
let detailId = null;
let searching = false;

function ctx() {
  return contextFor(state.classId, state.weaponStyle);
}

function slots() {
  return slotsFor(state.classId, state.weaponStyle);
}

function ensureStyle() {
  const styles = stylesFor(state.classId);
  if (!styles.some((style) => style.id === state.weaponStyle)) state.weaponStyle = styles[0].id;
}

function normalizePiece(piece, slot, current) {
  if (!piece || typeof piece !== "object") return null;
  if (piece.kind === "unique") {
    const item = getItem(piece.itemId);
    if (!item || !itemFits(item, slot, current)) return null;
    return { kind: "unique", itemId: item.id, templateId: null, aspectId: null, affixes: { ...item.affixes } };
  }
  const aspect = getAspect(piece.aspectId);
  if (!aspect || !aspectFits(aspect, slot, current)) return null;
  const templateId = TEMPLATE_IDS.includes(piece.templateId) ? piece.templateId : "offense";
  return {
    kind: "legendary",
    itemId: null,
    templateId,
    aspectId: aspect.id,
    affixes: { ...templateAffixes(slot.type, templateId, current.classId, slot.offhandKind) },
  };
}

function sanitize() {
  ensureStyle();
  const current = ctx();
  const live = new Set(slots().map((slot) => slot.id));
  const next = {};
  const locks = {};
  for (const slot of slots()) {
    const piece = normalizePiece(state.gear[slot.id], slot, current);
    if (piece) next[slot.id] = piece;
    if (state.locks[slot.id] && piece) locks[slot.id] = true;
  }
  for (const id of Object.keys(state.gear)) {
    if (!live.has(id)) delete state.gear[id];
  }
  state.gear = next;
  state.locks = locks;
  const keep = (id, getter) => getter(id) && classAllows(getter(id), state.classId);
  state.requiredAspects = state.requiredAspects.filter((id) => keep(id, getAspect));
  state.wantedAspects = state.wantedAspects.filter((id) => keep(id, getAspect) && !state.requiredAspects.includes(id));
  state.requiredUniques = state.requiredUniques.filter((id) => keep(id, getItem));
  state.excludedUniques = state.excludedUniques.filter((id) => keep(id, getItem) && !state.requiredUniques.includes(id));
}

function hydrate(saved) {
  const next = blankState();
  if (!saved) return next;
  if (getClass(saved.classId)) next.classId = saved.classId;
  if (saved.weaponStyle) next.weaponStyle = saved.weaponStyle;
  const previous = new Map((saved.targets || []).map((target) => [target.id, target]));
  for (const target of next.targets) {
    const found = previous.get(target.id);
    if (!found) continue;
    target.min = Number(found.min) || 0;
    target.weight = [1, 2, 3].includes(Number(found.weight)) ? Number(found.weight) : 1;
    target.on = Boolean(found.on);
  }
  next.requiredAspects = Array.isArray(saved.requiredAspects) ? saved.requiredAspects : [];
  next.wantedAspects = Array.isArray(saved.wantedAspects) ? saved.wantedAspects : [];
  next.requiredUniques = Array.isArray(saved.requiredUniques) ? saved.requiredUniques : [];
  next.excludedUniques = Array.isArray(saved.excludedUniques) ? saved.excludedUniques : [];
  next.locks = saved.locks && typeof saved.locks === "object" ? saved.locks : {};
  next.gear = saved.gear && typeof saved.gear === "object" ? saved.gear : {};
  next.note = saved.note || next.note;
  next.presetId = getPreset(saved.presetId) ? saved.presetId : null;
  next.paragonRank = ["推荐", "一等效", "二等效"].includes(saved.paragonRank) ? saved.paragonRank : "推荐";
  return next;
}

function snapshot() {
  return {
    classId: state.classId,
    weaponStyle: state.weaponStyle,
    targets: state.targets.map((target) => ({ ...target })),
    requiredAspects: [...state.requiredAspects],
    wantedAspects: [...state.wantedAspects],
    requiredUniques: [...state.requiredUniques],
    excludedUniques: [...state.excludedUniques],
    locks: { ...state.locks },
    gear: Object.fromEntries(Object.entries(state.gear).map(([id, piece]) => [id, { ...piece, affixes: { ...piece.affixes } }])),
    note: state.note,
    presetId: state.presetId,
    paragonRank: state.paragonRank,
  };
}

function persist() {
  saveState(snapshot());
}

function visibleTargets() {
  const main = getClass(state.classId).main;
  return state.targets.filter((target) => !MAINS.has(target.id) || target.id === main);
}

function modeOfAspect(id) {
  if (state.requiredAspects.includes(id)) return "required";
  if (state.wantedAspects.includes(id)) return "wanted";
  return "off";
}

function setAspectMode(id, mode) {
  state.requiredAspects = state.requiredAspects.filter((item) => item !== id);
  state.wantedAspects = state.wantedAspects.filter((item) => item !== id);
  if (mode === "required") state.requiredAspects.push(id);
  if (mode === "wanted") state.wantedAspects.push(id);
  paintAspectModes();
  persist();
}

function modeOfUnique(id) {
  if (state.requiredUniques.includes(id)) return "required";
  if (state.excludedUniques.includes(id)) return "excluded";
  return "off";
}

function setUniqueMode(id, mode) {
  state.requiredUniques = state.requiredUniques.filter((item) => item !== id);
  state.excludedUniques = state.excludedUniques.filter((item) => item !== id);
  if (mode === "required") state.requiredUniques.push(id);
  if (mode === "excluded") state.excludedUniques.push(id);
  paintUniqueModes();
  persist();
}

function pieceTitle(piece) {
  if (!piece) return { name: "未装备", sub: "点击选择暗金或威能", quality: "empty" };
  if (piece.kind === "unique") {
    const item = getItem(piece.itemId);
    return { name: item?.name || piece.itemId, sub: item?.en || "", quality: item?.quality || "unique" };
  }
  const aspect = getAspect(piece.aspectId);
  return { name: aspect?.name || "传奇", sub: aspect?.en || "", quality: "legendary" };
}

function formatStat(id, value) {
  if (AFFIXES[id]?.unit === "%" || id === "skills") return formatNumber(id, value);
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(value || 0));
}

function renderBar() {
  const klass = getClass(state.classId);
  const bar = document.querySelector("#classbar");
  bar.replaceChildren(
    el("div", { class: "class-row" }, CLASSES.map((item) => {
      const button = el("button", {
        type: "button",
        class: `class-btn${item.id === state.classId ? " is-on" : ""}`,
        onclick: () => changeClass(item.id),
      }, [item.name, el("small", { text: item.resource })]);
      button.style.setProperty("--class", item.color);
      button.style.borderColor = item.id === state.classId ? item.color : "";
      return button;
    })),
    el("div", { class: "class-row" }, stylesFor(state.classId).map((style) => el("button", {
      type: "button",
      class: `style-btn${style.id === state.weaponStyle ? " is-on" : ""}`,
      text: style.name,
      onclick: () => changeStyle(style.id),
    }))),
    presetSelect(),
    el("button", {
      type: "button",
      class: "btn primary",
      id: "search-btn",
      text: searching ? "搜索中" : "自动配装",
      disabled: searching,
      onclick: () => runSearch(),
    }),
    el("span", { class: "panel-note", text: klass.blurb }),
  );
}

function presetSelect() {
  const select = el("select", {
    class: "select",
    "aria-label": "选择 BD",
    onchange: (event) => {
      const id = event.target.value;
      if (id) applyPreset(id);
    },
  }, [
    el("option", { value: "", text: "选择 BD" }),
    ...getPresetsForClass(),
    el("option", { value: "balanced", text: "均衡" }),
  ]);
  if (state.presetId && [...select.options].some((option) => option.value === state.presetId)) {
    select.value = state.presetId;
  }
  return select;
}

function getPresetsForClass() {
  return PRESETS.filter((preset) => preset.classId === state.classId).map((preset) => el("option", { value: preset.id, text: preset.name }));
}

function renderGoals() {
  const host = document.querySelector("#goals");
  const main = getClass(state.classId).main;
  host.replaceChildren(
    el("h2", { text: "目标" }),
    el("p", { class: "panel-note", id: "goal-note", text: state.note }),
    el("div", { class: "inline" }, [
      el("button", { type: "button", class: "btn ghost", text: "清空未锁定", onclick: clearUnlocked }),
      el("button", { type: "button", class: "btn ghost", text: "导入 / 导出", onclick: openIo }),
    ]),
  );
  for (const group of AFFIX_GROUPS) {
    const rows = visibleTargets().filter((target) => AFFIXES[target.id].group === group);
    if (!rows.length) continue;
    host.append(
      el("p", { class: "group-label", text: group.name }),
      ...rows.map((target) => targetRow(target, main)),
    );
  }
  host.append(
    el("p", { class: "group-label", text: "威能" }),
    el("div", { class: "filters" }, [
      el("input", {
        class: "text",
        type: "search",
        placeholder: "筛选威能",
        value: state.aspectQuery,
        oninput: (event) => {
          state.aspectQuery = event.target.value.trim().toLowerCase();
          filterAspects();
        },
      }),
      ...["all", ...Object.keys(CATEGORIES)].map((id) => el("button", {
        type: "button",
        class: `chip${state.aspectCategory === id ? " is-on" : ""}`,
        text: id === "all" ? "全部" : categoryName(id),
        onclick: () => {
          state.aspectCategory = id;
          renderGoals();
          persist();
        },
      })),
    ]),
    el("div", { class: "aspect-list", id: "aspect-list" }, aspectsForClass(state.classId).map(aspectRow)),
    el("p", { class: "group-label", text: "暗金" }),
    el("p", { class: "panel-note", id: "unique-count", text: "" }),
    el("div", { class: "unique-list", id: "unique-list" }, itemsForClass(state.classId).map(uniqueRow)),
    el("details", {}, [
      el("summary", { text: "搜索在做什么" }),
      el("p", { class: "panel-note", text: "必须威能会先分配到合法孔位，双手武器 ×2，护符 ×1.5，其余孔位 ×1。暗金占格后不能再印威能。剩下的部位用束搜索，在暗金和四套回火之间取舍，最后再逐格试换。同一件暗金、同一个威能只会出现一次。" }),
    ]),
  );
  filterAspects();
  paintAspectModes();
  paintUniqueModes();
}

function targetRow(target) {
  const weight = el("select", {
    class: "select",
    "aria-label": `${AFFIXES[target.id].name}权重`,
    onchange: (event) => {
      target.weight = Number(event.target.value);
      persist();
    },
  }, WEIGHTS.map(([value, label]) => el("option", { value: String(value), text: label })));
  weight.value = String(target.weight);
  return el("div", { class: "target-row" }, [
    el("input", {
      type: "checkbox",
      checked: target.on,
      "aria-label": `启用${AFFIXES[target.id].name}`,
      onchange: (event) => {
        target.on = event.target.checked;
        persist();
      },
    }),
    el("span", { text: AFFIXES[target.id].name }),
    el("input", {
      class: "num",
      type: "number",
      min: "0",
      step: AFFIXES[target.id].unit === "%" ? "1" : "10",
      value: String(target.min),
      "aria-label": `${AFFIXES[target.id].name}下限`,
      oninput: (event) => {
        target.min = Math.max(0, Number(event.target.value) || 0);
        persist();
      },
    }),
    weight,
  ]);
}

function aspectRow(aspect) {
  const row = el("div", {
    class: "aspect-row",
    "data-id": aspect.id,
    "data-cat": aspect.category,
    "data-q": `${aspect.name} ${aspect.en} ${aspect.summary}`.toLowerCase(),
  }, [
    el("div", { class: "aspect-name" }, [
      el("b", {}, [
        el("a", { href: `codex.html#aspect-${aspect.id}`, text: aspect.name }),
      ]),
      el("small", { text: `${categoryName(aspect.category)} · ${aspect.en}` }),
    ]),
    el("div", { class: "modes" }, [
      modeButton(aspect.id, "off", "不要", setAspectMode),
      modeButton(aspect.id, "wanted", "想要", setAspectMode),
      modeButton(aspect.id, "required", "必须", setAspectMode),
    ]),
  ]);
  return row;
}

function uniqueRow(item) {
  return el("div", { class: "unique-row", "data-id": item.id }, [
    el("div", { class: "aspect-name" }, [
      el("b", { class: `quality-${item.quality}` }, [el("a", { href: `codex.html#item-${item.id}`, text: item.name })]),
      el("small", { text: item.en }),
    ]),
    el("div", { class: "modes" }, [
      modeButton(item.id, "off", "不限", setUniqueMode),
      modeButton(item.id, "required", "必须", setUniqueMode),
      modeButton(item.id, "excluded", "排除", setUniqueMode),
    ]),
  ]);
}

function modeButton(id, mode, label, setter) {
  return el("button", {
    type: "button",
    class: "mode-btn",
    "data-mode": mode,
    text: label,
    onclick: () => setter(id, mode),
  });
}

function filterAspects() {
  const q = state.aspectQuery;
  for (const row of document.querySelectorAll("#aspect-list .aspect-row")) {
    const catOk = state.aspectCategory === "all" || row.dataset.cat === state.aspectCategory;
    const textOk = !q || row.dataset.q.includes(q);
    row.hidden = !(catOk && textOk);
  }
}

function paintAspectModes() {
  for (const row of document.querySelectorAll("#aspect-list .aspect-row")) {
    const mode = modeOfAspect(row.dataset.id);
    row.dataset.mode = mode;
    for (const button of row.querySelectorAll(".mode-btn")) {
      button.classList.toggle("is-on", button.dataset.mode === mode);
    }
  }
}

function paintUniqueModes() {
  let required = 0;
  let excluded = 0;
  for (const row of document.querySelectorAll("#unique-list .unique-row")) {
    const mode = modeOfUnique(row.dataset.id);
    if (mode === "required") required += 1;
    if (mode === "excluded") excluded += 1;
    for (const button of row.querySelectorAll(".mode-btn")) {
      button.classList.toggle("is-on", button.dataset.mode === mode);
    }
  }
  const note = document.querySelector("#unique-count");
  if (note) note.textContent = `必须 ${required} 件，排除 ${excluded} 件。神话和暗金不能印威能。`;
}

function renderStage() {
  const current = ctx();
  const list = slots();
  const { totals, powers } = evaluate(state.gear, current, list);
  const host = document.querySelector("#stage");
  const main = getClass(state.classId).main;
  const enabled = state.targets.filter((target) => target.on);
  const always = new Set(["life", "armor", "allRes", main]);
  const statIds = [main, ...PANEL_STATS.filter((id) => id !== main)].filter((id) => {
    if (always.has(id)) return true;
    if (enabled.some((target) => target.id === id)) return true;
    return (totals[id] || 0) > 0;
  });
  fill(host, [
    el("h2", { text: "状态面板" }),
    el("p", { class: "panel-note", text: `${getClass(state.classId).name} · ${stylesFor(state.classId).find((style) => style.id === state.weaponStyle)?.name || ""} · 含裸装基础` }),
    el("div", { class: "stats" }, statIds.map((id) => {
      const target = enabled.find((item) => item.id === id);
      const have = totals[id] || 0;
      const status = !target ? "" : have >= target.min ? "is-met" : "is-short";
      return el("button", {
        type: "button",
        class: `stat ${status}`,
        onclick: () => {
          detailId = detailId === id ? null : id;
          renderStage();
        },
      }, [
        el("span", { text: AFFIXES[id].name }),
        el("b", { text: formatStat(id, have) }),
      ]);
    })),
    detailId ? statDetail(detailId, totals, list) : null,
    el("div", { class: "slot-list" }, list.map((slot) => slotButton(slot, current))),
    el("p", { class: "group-label", text: "已装备效果" }),
    powers.length
      ? el("ul", { class: "power-list" }, powers.map((power) => el("li", {}, [
        el("b", { class: `quality-${power.quality}`, text: power.name }),
        power.kind === "aspect" && power.roll != null
          ? el("span", { class: "mult", text: ` 主数值 ×${power.multiplier} → ${power.roll}` })
          : el("span", { class: "mult", text: power.kind === "aspect" ? " 本季图鉴" : " 暗金固有" }),
        el("div", {}, [el("small", { text: power.text })]),
      ])))
      : el("p", { class: "panel-note", text: "还是空的。选一个预设，或直接自动配装。" }),
  ]);
}

function statDetail(id, totals, list) {
  const rows = contributions(state.gear, list, id);
  const base = CLASS_BASE[state.classId]?.[id] || 0;
  return el("div", { class: "stat-detail" }, [
    el("strong", { text: `${AFFIXES[id].name}来源` }),
    el("ul", {}, [
      base ? el("li", { text: `裸装基础 ${formatStat(id, base)}` }) : null,
      ...rows.map((row) => el("li", { text: `${row.slotLabel} · ${row.name} ${formatStat(id, row.value)}` })),
      el("li", { text: `合计 ${formatStat(id, totals[id] || 0)}` }),
    ]),
  ]);
}

function slotButton(slot, current) {
  const piece = state.gear[slot.id];
  const title = pieceTitle(piece);
  const locked = Boolean(state.locks[slot.id] && piece);
  let sub = title.sub;
  if (piece?.kind === "legendary") {
    const templateName = TEMPLATES[slot.type]?.[piece.templateId]?.name || "";
    const mult = slot.type === "amulet" ? " ×1.5" : slot.type === "weapon" && current.weaponKind === "2h" ? " ×2" : "";
    sub = `${templateName}回火${mult}`;
  }
  return el("button", {
    type: "button",
    class: `slot-row${locked ? " is-locked" : ""}`,
    onclick: () => openSlot(slot),
  }, [
    icon(slot.id),
    el("span", { class: "slot-copy" }, [
      el("small", { text: slot.label }),
      el("b", { class: `quality-${title.quality}`, text: title.name }),
      el("small", { text: sub }),
    ]),
    locked ? el("span", { class: "lock-dot", text: "锁定" }) : el("span", { class: "lock-dot", text: "更换" }),
  ]);
}

function renderResults() {
  const host = document.querySelector("#results");
  const builds = loadBuilds();
  fill(host, [
    el("h2", { text: "结果" }),
    outcome && !outcome.ok ? el("p", { class: "banner bad", text: outcome.message }) : null,
    outcome?.ok ? el("p", { class: "banner", text: outcome.message }) : el("p", { class: "panel-note", text: "搜索后，这里给出最多四套不同的组合。" }),
    el("div", { class: "result-list" }, (outcome?.builds || []).map((build) => resultCard(build))),
    el("p", { class: "group-label", text: "我的配装" }),
    el("div", { class: "inline" }, [
      el("input", { class: "text grow", id: "build-name", placeholder: "方案名称", value: defaultBuildName() }),
      el("button", { type: "button", class: "btn", text: "保存当前", onclick: saveCurrent }),
    ]),
    el("div", { class: "saved-list" }, builds.length ? builds.map(savedRow) : [el("p", { class: "panel-note", text: "保存在这台浏览器里，不会上传。" })]),
  ]);
}

function resultCard(build) {
  return el("article", { class: "result-card" }, [
    el("header", {}, [
      el("strong", { text: build.label }),
      el("span", { class: "score", text: String(build.score) }),
    ]),
    el("p", { class: "panel-note", text: build.totalTargets ? `达成 ${build.met}/${build.totalTargets}` : "未设词缀下限" }),
    el("div", { class: "gaps" }, build.gaps.map((gap) => el("span", {
      class: `pill ${gap.met ? "met" : "short"}`,
      text: `${AFFIXES[gap.id].name} ${formatStat(gap.id, gap.have)}`,
    }))),
    el("button", { type: "button", class: "btn", text: "套用到纸娃娃", onclick: () => applyBuild(build) }),
  ]);
}

function savedRow(build) {
  return el("div", { class: "saved-row" }, [
    el("div", {}, [
      el("b", { text: build.name }),
      el("div", {}, [el("small", { text: `${getClass(build.snapshot.classId)?.name || ""} · ${formatDate(build.savedAt)}` })]),
    ]),
    el("div", { class: "row-actions" }, [
      el("button", { type: "button", class: "btn ghost", text: "读取", onclick: () => loadSnapshot(build.snapshot) }),
      el("button", { type: "button", class: "btn ghost", text: "删除", onclick: () => removeBuild(build.id) }),
    ]),
  ]);
}

function defaultBuildName() {
  const klass = getClass(state.classId);
  const style = stylesFor(state.classId).find((item) => item.id === state.weaponStyle);
  return `${klass.name} · ${style?.name || "配装"}`;
}

function changeClass(classId) {
  state.classId = classId;
  const preset = getPreset(state.presetId);
  if (preset?.classId && preset.classId !== classId) {
    state.presetId = null;
    state.paragonRank = "推荐";
  }
  state.note = getClass(classId).blurb;
  sanitize();
  detailId = null;
  renderAll();
  persist();
}

function changeStyle(styleId) {
  state.weaponStyle = styleId;
  sanitize();
  detailId = null;
  renderAll();
  persist();
}

function clearUnlocked() {
  for (const slot of slots()) {
    if (state.locks[slot.id]) continue;
    delete state.gear[slot.id];
  }
  renderStage();
  renderEquivalents();
  persist();
}

function applyPreset(id) {
  const preset = getPreset(id);
  if (!preset) return;
  if (preset.classId) state.classId = preset.classId;
  if (preset.weaponStyle) state.weaponStyle = preset.weaponStyle;
  state.requiredAspects = [...preset.requiredAspects];
  state.wantedAspects = [...preset.wantedAspects];
  state.requiredUniques = [];
  state.excludedUniques = [];
  state.locks = {};
  state.gear = {};
  state.presetId = preset.id;
  state.paragonRank = "推荐";
  state.note = preset.note;
  const chosen = new Map(preset.targets.map((target) => [target.id, target]));
  for (const target of state.targets) {
    const next = chosen.get(target.id);
    target.on = Boolean(next);
    if (next) {
      target.min = next.min;
      target.weight = next.weight;
    }
  }
  sanitize();
  renderAll();
  persist();
  runSearch();
}

function runSearch() {
  if (searching) return;
  searching = true;
  renderBar();
  const locked = {};
  for (const slot of slots()) {
    if (state.locks[slot.id] && state.gear[slot.id]) locked[slot.id] = state.gear[slot.id];
  }
    window.setTimeout(() => {
      try {
        outcome = solve({
          classId: state.classId,
          weaponStyle: state.weaponStyle,
          targets: state.targets,
          requiredAspects: state.requiredAspects,
          wantedAspects: state.wantedAspects,
          requiredUniques: state.requiredUniques,
          excludedUniques: state.excludedUniques,
          locked,
        });
      } catch (error) {
        outcome = { ok: false, message: "搜索中断了。请放宽必须威能后再试。", builds: [] };
        console.error(error);
      }
      searching = false;
      renderBar();
      renderResults();
      if (outcome.ok && outcome.builds[0]) applyBuild(outcome.builds[0]);
    }, 30);
}

function applyBuild(build) {
  for (const slot of slots()) {
    if (state.locks[slot.id]) continue;
    const piece = build.gear[slot.id];
    state.gear[slot.id] = piece ? { ...piece, affixes: { ...piece.affixes } } : undefined;
    if (!piece) delete state.gear[slot.id];
  }
  renderStage();
  renderEquivalents();
  persist();
}

function saveCurrent() {
  const input = document.querySelector("#build-name");
  const name = (input?.value || defaultBuildName()).trim() || defaultBuildName();
  const builds = loadBuilds();
  builds.unshift({
    id: `${Date.now()}`,
    name,
    savedAt: new Date().toISOString(),
    snapshot: snapshot(),
  });
  saveBuilds(builds.slice(0, 24));
  renderResults();
}

function loadSnapshot(snap) {
  const next = hydrate(snap);
  Object.assign(state, next);
  sanitize();
  outcome = null;
  renderAll();
  persist();
}

function removeBuild(id) {
  saveBuilds(loadBuilds().filter((build) => build.id !== id));
  renderResults();
}

function openSlot(slot) {
  const dialog = document.querySelector("#slot-dialog");
  const current = ctx();
  const piece = state.gear[slot.id];
  const uniques = itemsForClass(state.classId).filter((item) => itemFits(item, slot, current));
  const aspects = aspectsForClass(state.classId).filter((aspect) => aspectFits(aspect, slot, current));
  const templateId = piece?.templateId || "offense";
  const aspectId = piece?.aspectId || aspects[0]?.id || "";
  const templateSelect = el("select", { class: "select", id: "dlg-template" }, TEMPLATE_IDS.map((id) => el("option", {
    value: id,
    text: TEMPLATES[slot.type][id].name,
  })));
  templateSelect.value = TEMPLATES[slot.type][templateId] ? templateId : "offense";
  const aspectSelect = el("select", { class: "select", id: "dlg-aspect" }, aspects.map((aspect) => el("option", {
    value: aspect.id,
    text: `${aspect.name} · ${aspect.en}`,
  })));
  if (aspectId) aspectSelect.value = aspectId;
  const summary = el("p", { class: "panel-note", id: "dlg-summary" });
  const refreshSummary = () => {
    const aspect = getAspect(aspectSelect.value);
    summary.textContent = aspect ? aspect.summary : "这个部位没有可印的威能。";
  };
  aspectSelect.addEventListener("change", refreshSummary);
  refreshSummary();
  dialog.replaceChildren(
    el("h2", { text: slot.label }),
    el("p", { class: "panel-note", text: "暗金占住这一格。传奇用这个部位在图鉴里的词缀上限，再印一个符合类别的威能。上限不是背包里那一件的实数。" }),
    el("p", { class: "group-label", text: "暗金" }),
    uniques.length
      ? el("div", { class: "choice-grid" }, uniques.map((item) => el("button", {
        type: "button",
        class: "choice",
        onclick: () => {
          equip(slot, { kind: "unique", itemId: item.id, templateId: null, aspectId: null, affixes: { ...item.affixes } });
          dialog.close();
        },
      }, [el("b", { class: `quality-${item.quality}`, text: item.name }), el("small", { text: item.power })])))
      : el("p", { class: "panel-note", text: "这个握法下没有可装的暗金，用传奇回火即可。" }),
    el("p", { class: "group-label", text: "传奇回火" }),
    el("div", { class: "stack" }, [templateSelect, aspectSelect, summary]),
    el("div", { class: "inline" }, [
      el("button", {
        type: "button",
        class: "btn primary",
        text: "印上威能",
        disabled: !aspects.length,
        onclick: () => {
          const chosen = getAspect(aspectSelect.value);
          if (!chosen) return;
          const pickedTemplate = templateSelect.value;
          equip(slot, {
            kind: "legendary",
            itemId: null,
            templateId: pickedTemplate,
            aspectId: chosen.id,
            affixes: { ...templateAffixes(slot.type, pickedTemplate, state.classId, slot.offhandKind) },
          });
          dialog.close();
        },
      }),
      el("button", { type: "button", class: "btn", id: "lock-btn", text: lockedLabel(slot), onclick: () => toggleLock(slot) }),
      el("button", { type: "button", class: "btn ghost", text: "卸下", onclick: () => { unequip(slot); dialog.close(); } }),
      el("button", { type: "button", class: "btn ghost", text: "关闭", onclick: () => dialog.close() }),
    ]),
  );
  dialog.showModal();
}

function lockedLabel(slot) {
  return state.locks[slot.id] ? "取消锁定" : "锁定此格";
}

function equip(slot, piece) {
  state.gear[slot.id] = piece;
  renderStage();
  renderEquivalents();
  persist();
}

function unequip(slot) {
  delete state.gear[slot.id];
  delete state.locks[slot.id];
  renderStage();
  renderEquivalents();
  persist();
}

function toggleLock(slot) {
  if (!state.gear[slot.id]) return;
  if (state.locks[slot.id]) delete state.locks[slot.id];
  else state.locks[slot.id] = true;
  const button = document.querySelector("#lock-btn");
  if (button) button.textContent = lockedLabel(slot);
  renderStage();
  persist();
}

function openIo() {
  const dialog = document.querySelector("#io-dialog");
  const box = el("textarea", { id: "io-box", text: JSON.stringify({ v: 1, ...snapshot() }, null, 2) });
  const message = el("p", { class: "panel-note", id: "io-msg", text: "导出的是当前纸娃娃和目标，不是搜索过程。" });
  dialog.replaceChildren(
    el("h2", { text: "导入或导出" }),
    message,
    box,
    el("div", { class: "inline" }, [
      el("button", {
        type: "button",
        class: "btn",
        text: "复制",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(box.value);
            message.textContent = "已复制。";
          } catch {
            message.textContent = "浏览器没有给剪贴板权限，请手动选择文本。";
          }
        },
      }),
      el("button", {
        type: "button",
        class: "btn primary",
        text: "导入此文本",
        onclick: () => {
          try {
            const data = JSON.parse(box.value);
            const snap = data.snapshot || data;
            if (!snap.classId) throw new Error("缺少职业");
            loadSnapshot(snap);
            message.textContent = "已导入。";
            dialog.close();
          } catch {
            message.textContent = "这段文本不是工坊导出的配装。";
          }
        },
      }),
      el("button", { type: "button", class: "btn ghost", text: "关闭", onclick: () => dialog.close() }),
    ]),
  );
  dialog.showModal();
}

function solverInput() {
  const locked = {};
  for (const slot of slots()) {
    if (state.locks[slot.id] && state.gear[slot.id]) locked[slot.id] = state.gear[slot.id];
  }
  return {
    classId: state.classId,
    weaponStyle: state.weaponStyle,
    targets: state.targets,
    requiredAspects: state.requiredAspects,
    wantedAspects: state.wantedAspects,
    requiredUniques: state.requiredUniques,
    excludedUniques: state.excludedUniques,
    locked,
  };
}

function formatDelta(id, delta) {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${formatStat(id, delta)}`;
}

function renderEquivalents() {
  const host = document.querySelector("#equivalents");
  if (!host) return;
  const filled = Object.keys(state.gear).length > 0;
  if (!filled) {
    fill(host, [
      el("h2", { text: "词条等效" }),
      el("p", { class: "panel-note", text: "选定 BD 并搜索后，每个部位会按词条差列出一等效、二等效和三等效。当前这格是最优。" }),
    ]);
    return;
  }
  const rows = slotEquivalents(state.gear, solverInput(), 3);
  fill(host, [
    el("h2", { text: "词条等效" }),
    el("p", { class: "panel-note", text: "同一部位换一件之后，相对当前装备的词条差。正数是换上去会多出来的，负数是会少的。必须威能通常会留在一等效里，只换回火。" }),
    ...rows.map((row) => el("section", { class: "eq-slot" }, [
      el("h3", { text: row.slotLabel }),
      el("div", { class: "eq-grid" }, [
        el("article", { class: "eq-card" }, [
          el("div", { class: "rank", text: "最优" }),
          el("b", { text: row.current.name }),
          row.current.detail ? el("p", { class: "panel-note", text: row.current.detail }) : null,
        ]),
        ...row.options.map((option) => el("article", { class: "eq-card" }, [
          el("div", { class: "rank", text: option.label }),
          el("b", { text: option.name }),
          option.detail ? el("p", { class: "panel-note", text: option.detail }) : null,
          el("div", { class: "gaps" }, option.deltas.length
            ? option.deltas.map((delta) => el("span", {
              class: `pill ${delta.delta >= 0 ? "met" : "short"}`,
              text: `${AFFIXES[delta.id]?.name || delta.id} ${formatDelta(delta.id, delta.delta)}`,
            }))
            : [el("span", { class: "pill", text: "词条几乎不变" })]),
        ])),
        row.options.length ? null : el("p", { class: "panel-note", text: "这一格没有别的合法替换。" }),
      ]),
    ])),
  ]);
}

function renderParagon() {
  const host = document.querySelector("#paragon");
  if (!host) return;
  const plan = paragonFor(state.presetId, state.classId);
  if (!plan) {
    fill(host, [el("h2", { text: "巅峰盘" }), el("p", { class: "panel-note", text: "先选择职业。" })]);
    return;
  }
  const chosen = pathByRank(plan, state.paragonRank);
  const preset = getPreset(state.presetId);
  let lead = `${preset?.name || "当前 BD"} · 约 ${plan.budget} 点。这是按词条排的规划路径，不是逐点模拟。传奇节点在雕文半径里才点，无效点跳过。`;
  if (plan.usingDefault && state.presetId === "balanced") {
    lead = "均衡不绑定专属 BD。巅峰盘按当前职业的代表构筑来排，选一个具体 BD 后会换成那一套。";
  } else if (plan.usingDefault) {
    lead = "还没选 BD。下面按这个职业的代表构筑排盘，选好 BD 后会换成对应的盘。";
  }
  fill(host, [
    el("h2", { text: "巅峰盘" }),
    el("p", { class: "panel-note", text: lead }),
    el("div", { class: "path-row" }, plan.paths.map((item) => el("button", {
      type: "button",
      class: `chip${item.rank === chosen.rank ? " is-on" : ""}`,
      text: `${item.rank} · ${item.name}`,
      onclick: () => {
        state.paragonRank = item.rank;
        persist();
        renderParagon();
      },
    }))),
    el("p", { text: chosen.summary }),
    el("div", { class: "board-list" }, chosen.boards.map((board) => el("article", { class: "board" }, [
      el("span", { class: "board-order", text: String(board.order) }),
      el("div", {}, [
        el("strong", { text: board.name }),
        el("small", { text: ` ${board.en}` }),
        el("p", { class: "panel-note", text: board.legendary ? `雕文 ${board.glyph} · 传奇节点 ${board.legendary}` : `雕文 ${board.glyph} · 先接到下一张盘` }),
        el("p", { text: `优先点：${board.take}` }),
        el("p", { class: "panel-note", text: board.why }),
        el("div", { class: "gaps" }, board.serves.map((id) => el("span", { class: "pill", text: AFFIXES[id]?.name || id }))),
      ]),
    ]))),
  ]);
}

function renderAll() {
  renderBar();
  renderGoals();
  renderStage();
  renderResults();
  renderEquivalents();
  renderParagon();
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
      sanitize();
      renderAll();
      if (state.presetId) runSearch();
      paintSeason();
    },
  });
}

sanitize();
const presetId = new URLSearchParams(location.search).get("preset");
if (presetId && getPreset(presetId)) applyPreset(presetId);
else renderAll();
paintSeason();
onSeason(() => {
  sanitize();
  renderAll();
  paintSeason();
});
refreshSeason(false).catch(() => {});
