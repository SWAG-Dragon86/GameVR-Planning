import { CHANGELOG, PRESETS, RULE_ROWS, getClass } from "./data.js";
import { el, mountChrome } from "./dom.js";
import { SEASON_OFFLINE, onSeason, prepareSeason, refreshSeason, renderSeason } from "./season.js";

mountChrome("home");
prepareSeason();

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
      paintSeason();
      renderHome();
    },
  });
}

function renderHome() {
const grid = document.querySelector("#preset-grid");
grid.replaceChildren(...PRESETS.filter((preset) => preset.classId).map((preset) => {
  const klass = getClass(preset.classId);
  return el("a", { class: "preset-card", href: `builder.html?preset=${preset.id}` }, [
    el("p", { class: "step-no", text: klass.name }),
    el("h3", { text: preset.name }),
    el("p", { text: preset.note }),
  ]);
}));

const rules = document.querySelector("#rule-table");
rules.replaceChildren(
  el("thead", {}, [el("tr", {}, [el("th", { text: "部位" }), el("th", { text: "可印威能" })])]),
  el("tbody", {}, RULE_ROWS.map(([slot, cats]) => el("tr", {}, [el("td", { text: slot }), el("td", { text: cats })]))),
);

const log = document.querySelector("#changelog");
log.replaceChildren(...CHANGELOG.map((entry) => el("tr", {}, [
  el("td", {}, [el("time", { text: entry.date })]),
  el("td", { class: "kind", text: entry.kind }),
  el("td", { text: entry.text }),
])));

document.querySelector(".hero-card h2").id = "how";
}

renderHome();
paintSeason();
onSeason(() => {
  renderHome();
  paintSeason();
});
refreshSeason(false).catch(() => {});
