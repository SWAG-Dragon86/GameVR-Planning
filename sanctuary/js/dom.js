export function el(tag, props, kids) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "html") node.innerHTML = value;
      else if (key === "checked") node.checked = Boolean(value);
      else if (key === "value" && "value" in node) node.value = value;
      else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
      else node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  for (const kid of kids || []) {
    if (kid == null || kid === false) continue;
    node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return node;
}

export function fill(node, kids) {
  const real = [];
  for (const kid of kids) {
    if (kid == null || kid === false) continue;
    real.push(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  node.replaceChildren(...real);
}

const ICONS = {
  helm: `<svg viewBox="0 0 24 24"><path d="M4 14 V9 a8 8 0 0 1 16 0 v5 l-2 4 H6 Z"/><path d="M9 13 h6"/></svg>`,
  chest: `<svg viewBox="0 0 24 24"><path d="M8 3 h8 l2 4 -2 14 H8 L6 7 Z"/><path d="M12 7 v14"/></svg>`,
  gloves: `<svg viewBox="0 0 24 24"><path d="M8 11 V5 h2 v6 h1 V4 h2 v7 h1 V6 h2 v8 a5 5 0 0 1 -5 5 H10 a4 4 0 0 1 -4 -4 v-4 Z"/></svg>`,
  pants: `<svg viewBox="0 0 24 24"><path d="M7 3 h10 l1 8 -3 10 h-3 l-1 -8 -1 8 H7 L4 11 Z"/></svg>`,
  boots: `<svg viewBox="0 0 24 24"><path d="M8 3 h6 v8 l4 3 v3 H6 v-4 l2 -2 Z"/></svg>`,
  amulet: `<svg viewBox="0 0 24 24"><path d="M8 4 h8 l-1 3 a5 5 0 1 1 -6 0 Z"/><circle cx="12" cy="14" r="1.2"/></svg>`,
  ring: `<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="5"/><path d="M12 8 V4 l2 2"/></svg>`,
  weapon: `<svg viewBox="0 0 24 24"><path d="M7 20 L18 5 l2 2 L9 22 H6 v-3 Z"/><path d="M14 6 l3 3"/></svg>`,
  offhand: `<svg viewBox="0 0 24 24"><path d="M7 3 h8 l2 4 v14 H7 Z"/><path d="M7 8 h10"/></svg>`,
};

export function icon(slotId) {
  const key = slotId === "ring1" || slotId === "ring2" ? "ring" : slotId;
  const wrap = el("span", { class: "ico", html: ICONS[key] || ICONS.weapon });
  return wrap;
}

export function mountChrome(active) {
  const host = document.querySelector("[data-chrome]");
  if (!host) return;
  const links = [
    ["index.html", "首页", "home"],
    ["builder.html", "自动配装", "builder"],
    ["codex.html", "威能图鉴", "codex"],
  ];
  host.replaceChildren(
    el("a", { class: "brand", href: "index.html" }, [
      el("span", { class: "brand-mark" }, ["庇"]),
      el("span", { class: "brand-text" }, [
        el("strong", { text: "庇护之地工坊" }),
        el("small", { text: "Sanctuary Atelier" }),
      ]),
    ]),
    el("nav", { class: "nav", "aria-label": "页面" }, links.map(([href, label, id]) =>
      el("a", { href, class: id === active ? "is-active" : "", "aria-current": id === active ? "page" : null }, [label]),
    )),
  );
}

export function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
