/**
 * cloud-bill-card / cloud-bill-mini-card: the month's cloud bill, illustrated. What is spent, the estimate for the end of
 * the month against the budget, the curve beside last month's, each provider, and the service that rises.
 * https://github.com/juju35/ha-cloud-bill-card
 */

// The recorder's daily values are read again every half hour.
const CB_REFRESH = 30 * IL_MIN;
const CB_H = 130;

class CloudBillCard extends IlCard {
  static tag = "cloud-bill-card";
  static i18n = CB_I18N;
  static defaults = {
    rise: 25,
    rise_min: 1,
    show_curve: true,
    services_list: "folded",
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    animations: true,
  };

  getCardSize() {
    return 6 + (this._items?.providers.length ?? 1);
  }

  async _fetch(ids, month) {
    const h = this._hass;
    this._busy = true;
    const key = `${ids.join()}|${month.prev}`;
    try {
      const start_time = new Date(month.prev).toISOString();
      const rows = { ...(await h.callWS({ type: "recorder/statistics_during_period", start_time, statistic_ids: ids, period: "day", types: ["state", "max"] })) };
      // A sensor without a state class has no statistics: what the history still holds.
      const bare = ids.filter((id) => !rows[id]?.length);
      if (bare.length) {
        const past = await h.callWS({ type: "history/history_during_period", start_time, end_time: new Date().toISOString(), entity_ids: bare, minimal_response: true, no_attributes: true, significant_changes_only: false }).catch(() => ({}));
        for (const id of bare) rows[id] = cbDaily(past?.[id], rcZone(h));
      }
      this._stats = { key, rows, at: Date.now() };
    } catch {
      // No recorder, or no statistics: no curve and no comparison, asked again later.
      this._stats = { key, rows: this._stats?.key === key ? this._stats.rows : {}, at: Date.now() };
    } finally {
      this._busy = false;
    }
    this._again();
  }

  _collect() {
    const h = this._hass;
    const now = Date.now();
    const tz = rcZone(h);
    const m = cbModel({ hass: h, config: this._config, stats: this._stats?.rows, now, tz });
    const ids = [...m.providers, ...m.services].map((x) => x.id);
    const key = `${ids.join()}|${m.month.prev}`;
    if (ids.length && h.callWS && !this._busy && (this._stats?.key !== key || now - this._stats.at > CB_REFRESH)) this._fetch(ids, m.month);
    m.tz = tz;
    return m;
  }

  _scene(m, night, uid) {
    return cbScene({ share: m.spent == null ? 0 : m.budget ? m.spent / m.budget : m.month.gone / m.month.days, over: m.state === "over", night, uid });
  }

  // An amount in the sensors' own currency: a code or a symbol, written as the language does.
  _money(v, unit, digits = 2) {
    const code = { "€": "EUR", $: "USD", "£": "GBP" }[unit] || unit;
    try {
      return ilIntl(Intl.NumberFormat, this._lang(), { style: "currency", currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return `${this._fmt(v, digits)} ${unit}`;
    }
  }

  _pct(v, signDisplay = "exceptZero") {
    return ilIntl(Intl.NumberFormat, this._lang(), { style: "percent", maximumFractionDigits: 0, signDisplay }).format(v);
  }

  _status(m) {
    if (m.state === "none") return "";
    if (m.state === "ok" && !m.budget) return "";
    return this._t(`st_${m.state}`);
  }

  _sub(m) {
    if (m.state === "none" || m.state === "offline") return "";
    if (m.rises.length) return this._t("rising", { name: m.rises[0].name });
    // The days after today.
    const left = m.month.days - Math.floor(m.month.gone) - 1;
    return this._t("days_left", { n: this._fmt(left) });
  }

  _tone(m, v) {
    return !m.budget || v == null ? "" : v > m.budget ? "red" : v > m.budget * 0.95 ? "amber" : "green";
  }

  _budget(m) {
    if (!m.budget) return "";
    const part = (v) => Math.min(100, Math.max(0, (v / m.budget) * 100)).toFixed(1);
    return `<div class="bar${m.state === "over" ? " bad" : ""}"><i class="est" style="width:${part(m.estimate ?? m.spent)}%"></i><i style="width:${part(m.spent)}%"></i></div><div class="bl"><span class="mut">${rcEsc(this._t("spent_pct", { n: this._pct(m.spent / m.budget, "auto") }))}</span><span class="mut">${rcEsc(this._t("budget_of", { v: this._money(m.budget, m.unit, 0) }))}</span></div>`;
  }

  // The month so far, its estimate, last month's curve and the budget.
  _curve(m) {
    if (this._config.show_curve === false || !m.curve) return "";
    const { days, gone } = m.month;
    const today = Math.min(days - 1, Math.floor(gone));
    // A day not known is left out: the line goes straight over it.
    const known = (list) => list.map((v, i) => [i + 1, v]).filter(([, v]) => v != null);
    const line = [[0, 0], ...known(m.curve).filter(([d]) => d <= today), [gone, m.spent]];
    const top = Math.max(m.budget || 0, m.estimate || 0, m.spent, m.prevTotal || 0) * 1.08 || 1;
    const X = (d) => ((d / days) * 100).toFixed(2);
    const Y = (v) => (CB_H - (v / top) * CB_H).toFixed(1);
    const pts = (list) => list.map(([d, v]) => `${X(d)} ${Y(v)}`).join("L");
    const before = m.before && known(m.before).length ? `<path class="p-old" d="M${X(0)} ${Y(0)}L${pts(known(m.before).filter(([d]) => d <= days))}"/>` : "";
    const limit = m.budget ? `<path class="p-max" d="M0 ${Y(m.budget)}H100"/>` : "";
    const est = m.estimate == null ? "" : `<path class="p-est" d="M${X(gone)} ${Y(m.spent)}L${X(days)} ${Y(m.estimate)}"/>`;
    const dot = (d, v, cls) => `<i class="pt2 ${cls}" style="left:${X(d)}%;top:${Y(v)}px"></i>`;
    const day = (n) => this._date(rcWall(rcParts(m.month.start, m.tz).y, rcParts(m.month.start, m.tz).mo, n, 12, 0, m.tz), { day: "numeric", month: "short" }, m.tz);
    // "Today" gives way to the month's ends when it is too near one of them.
    const mid = gone / days > 0.18 && gone / days < 0.86 ? `<b style="left:${X(gone)}%">${rcEsc(this._t("today"))}</b>` : "";
    return `<div class="cv" style="height:${CB_H}px" role="img" aria-label="${rcEsc(this._t("curve"))}"><svg viewBox="0 0 100 ${CB_H}" preserveAspectRatio="none"><path class="p-area" d="M0 ${CB_H}L${pts(line)}L${X(gone)} ${CB_H}Z"/>${limit}${before}<path class="p-now" d="M${pts(line)}"/>${est}</svg>${m.budget ? `<span class="lm" style="top:${Y(m.budget)}px">${rcEsc(this._money(m.budget, m.unit, 0))}</span>` : ""}${dot(gone, m.spent, "")}${m.estimate == null ? "" : dot(days, m.estimate, "o")}</div>
      <div class="cx2"><span>${rcEsc(day(1))}</span>${mid}<span>${rcEsc(day(days))}</span></div>
      <div class="lg"><span><i class="g-now"></i>${rcEsc(this._t("this_month"))}</span>${before ? `<span><i class="g-old"></i>${rcEsc(this._date(m.month.prev + 12 * 60 * IL_MIN, { month: "long" }, m.tz))}</span>` : ""}</div>`;
  }

  _change(x) {
    if (x.value == null) return [this._t("no_value"), "grey"];
    if (x.change == null) return [this._t("no_past"), "grey"];
    const tone = x.change >= (Number(this._config.rise) || 25) / 100 ? "amber" : x.change <= -0.05 ? "green" : "grey";
    return [this._t("vs_last", { p: this._pct(x.change) }), tone];
  }

  _providers(m) {
    const rows = m.providers.map((p) => {
      const [state, stateTone] = this._change(p);
      return this._tile({ icon: p.icon, name: p.name, state, tone: p.tone, stateTone, attrs: `data-id="${rcEsc(p.id)}" data-k="${rcEsc(p.id)}"`, end: p.value == null ? "" : `<b class="v">${rcEsc(this._money(p.value, p.unit))}</b>` });
    });
    return `${this._sec(this._t("providers"), m.mixed ? this._t("mixed") : "")}<div class="stack">${rows.join("")}</div>`;
  }

  _services(m) {
    if (!m.services.length) return "";
    const most = Math.max(...m.services.map((s) => s.value)) || 1;
    const right = m.rises.length ? this._t("rises", { n: this._fmt(m.rises.length) }) : this._fmt(m.services.length);
    return this._fold("services_list", this._t("services"), right, () =>
      m.services
        .map((s) => {
          const [, tone] = this._change(s);
          return `<button class="sv" data-id="${rcEsc(s.id)}" data-k="s|${rcEsc(s.id)}"><span class="ci t-${s.tone}"><ha-icon icon="${rcEsc(s.icon)}"></ha-icon></span><span class="sb"><span class="sn"><span class="cn">${rcEsc(s.name)}</span><b>${rcEsc(this._money(s.value, s.unit))}</b>${s.change == null ? "" : `<span class="pc t-${tone} c">${rcEsc(this._pct(s.change))}</span>`}</span><span class="tr"><i class="t-${s.tone}" style="width:${((s.value / most) * 100).toFixed(1)}%"></i></span></span></button>`;
        })
        .join(""),
    );
  }

  _rises(m) {
    return m.rises.map((x) => `<div class="up">${this._tile({ icon: "mdi:trending-up", name: this._t("rise_of", { name: x.name, p: this._pct(x.change) }), state: this._t("rise_by", { v: this._money(x.delta, x.unit) }), tone: "amber", attrs: `data-id="${rcEsc(x.id)}" data-k="r|${rcEsc(x.id)}"` })}</div>`).join("");
  }

  _body(m) {
    if (m.state === "none" || m.state === "offline") return `<div class="hint">${rcEsc(this._t(m.state === "none" ? "no_provider" : "offline_hint"))}</div>`;
    const lead = this._lead(this._t("spent"), this._money(m.spent, m.unit), "", m.estimate == null ? "" : this._money(m.estimate, m.unit), this._t("expected"), this._tone(m, m.estimate));
    return lead + this._budget(m) + this._rises(m) + this._curve(m) + this._providers(m) + this._services(m);
  }

  _parts(m) {
    const row = (x) => [x.id, x.name, x.icon, x.value, x.unit, x.change == null ? null : Math.round(x.change * 100), x.estimate == null ? null : Math.round(x.estimate * 100)];
    // The pace changes with every minute: drawn again for a new amount, a new hour, or the recorder's answer.
    return [m.state, m.providers.map(row), m.services.map(row), Math.floor(m.month.gone * 24), this._stats?.at, this._open_services_list, this._night(), this._dark()];
  }

  _draw(m) {
    if (!this._changed(this._parts(m))) return;
    this._paint(m.state, this._head(m, this._sub(m), this._status(m)) + this._body(m), "", this._dark() ? " dk" : "");
    this._fitPill();
  }

  _bindAfter(root) {
    super._bindAfter(root);
    this._bindClicks(root, "[data-id]", ({ id }) => rcMoreInfo(this, id));
  }

  static styles = `${IlCard.styles}
    ha-card.lvl-ok { --c: var(--green); } ha-card.lvl-risk { --c: var(--amber); } ha-card.lvl-over { --c: var(--red); }
    .banner { --g1: #8cbf94; --g2: #5f9a74; --n1: #2f5a52; --n2: #1c3a38; }
    .bar { position: relative; height: 16px; margin-top: 8px; border-radius: 6px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .bar i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--blue); } .bar.bad i { background: var(--red); }
    .bar .est { background: repeating-linear-gradient(135deg, var(--blue) 0 4px, transparent 4px 8px); opacity: .55; }
    .bl { display: flex; justify-content: space-between; gap: 8px; margin: 5px 2px 0; }
    .up { margin-top: 10px; }
    /* The curve: drawn to the card's width, its lines keeping their own. */
    .cv { position: relative; margin: 14px 4px 0; border-bottom: 1px solid color-mix(in srgb, var(--primary-text-color) 16%, transparent); }
    .cv svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .cv path { fill: none; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .cv .p-area { fill: var(--blue); opacity: .13; } .p-now { stroke: var(--blue); stroke-width: 2.4; } .p-est { stroke: var(--blue); stroke-width: 2; stroke-dasharray: 4 4; }
    .p-old { stroke: var(--secondary-text-color); stroke-width: 1.5; stroke-dasharray: 2 3; } .p-max { stroke: var(--red); stroke-width: 1.3; stroke-dasharray: 5 4; }
    .lm { position: absolute; left: 0; transform: translateY(-100%); font-size: 11px; font-weight: 600; color: color-mix(in srgb, var(--red) 80%, var(--primary-text-color)); }
    .pt2 { position: absolute; width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; box-sizing: border-box; border-radius: 50%; background: var(--blue); border: 2px solid var(--ha-card-background, var(--card-background-color, #fff)); }
    .pt2.o { background: var(--ha-card-background, var(--card-background-color, #fff)); border-color: var(--blue); }
    .cx2 { position: relative; display: flex; justify-content: space-between; margin: 4px 4px 0; font-size: 11px; color: var(--secondary-text-color); } .cx2 b { position: absolute; transform: translateX(-50%); color: var(--primary-text-color); }
    .lg { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 6px 4px 0; font-size: 12px; color: var(--secondary-text-color); } .lg span { display: inline-flex; align-items: center; gap: 5px; } .lg i { width: 8px; height: 8px; border-radius: 50%; }
    .g-now { background: var(--blue); } .g-old { background: var(--secondary-text-color); }
    .sv { all: unset; cursor: pointer; display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; padding: 4px 2px; border-radius: 8px; } .sv:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
    .sb { flex: 1; min-width: 0; } .sn { display: flex; align-items: baseline; gap: 8px; } .sn .cn { flex: 1; min-width: 0; } .sn b { font-size: 13px; white-space: nowrap; color: var(--primary-text-color); } .pc { min-width: 44px; text-align: right; font-size: 12px; font-weight: 500; }
    .tr { display: block; height: 8px; margin-top: 5px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); } .tr i { display: block; height: 100%; border-radius: 4px; background: var(--t); }
    @keyframes cb-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-1.5px) } }
    @keyframes cb-led { 0%, 100% { opacity: 1 } 50% { opacity: .25 } }
    @keyframes cb-flow { to { stroke-dashoffset: -17.6 } }
    .float { animation: cb-float 4s ease-in-out infinite; } .flow { animation: cb-flow 2s linear infinite; }
    .led { animation: cb-led 2s ease-in-out infinite; } .l1 { animation-delay: -.5s; } .l2 { animation-delay: -1s; } .l3 { animation-delay: -1.5s; }
  `;
}

const cbSchema = (booleans) => (lang) => [
  { name: "budget", selector: { number: { min: 0, max: 1000000, step: 0.01, mode: "box" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ilNumber("rise", 1, 1000, "%"),
  { name: "rise_min", selector: { number: { min: 0, max: 100000, step: 0.1, mode: "box" } } },
  ilSelect(CB_I18N, lang, "services_list", ["folded", "open", "none"], "fold"),
  ...rcBooleans(...booleans),
  ilSelect(CB_I18N, lang, "illustration_theme", ["auto", "day", "night"]),
  ...rcAdvanced(CB_I18N, lang, "language"),
];
const CB_HELPERS = ["budget", "rise", "rise_min", "zoom", "language"];
const CB_BOOLEANS = ["show_title", "show_subtitle", "show_curve", "illustration", "animations"];

rcRegister(CloudBillCard, rcEditor({ card: CloudBillCard, helpers: CB_HELPERS, schema: cbSchema(CB_BOOLEANS) }), "Cloud Bill Card", "The month's cloud bill: spent, expected at the end of the month, the budget, each provider and what rises");

// ── Mini card ────────────────────────────────────────────────────────────────
// Spent, expected and the budget (last month without one); its zoom button opens the full card.
class CloudBillMiniCard extends rcMini(CloudBillCard, "cloud-bill-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 2;
  }

  _drawMini(m) {
    if (!this._changed(["mini", ...this._parts(m)])) return;
    const none = m.state === "none" || m.state === "offline";
    const money = (v) => (v == null ? "–" : this._money(v, m.unit, 0));
    const last = m.budget ? this._figure(this._t("m_budget"), money(m.budget)) : this._figure(this._t("m_last"), money(m.prevTotal));
    const row = none ? "" : `<div class="b3">${this._figure(this._t("m_spent"), money(m.spent), "", m.state === "over" ? "red" : "")}${this._figure(this._t("m_expected"), money(m.estimate), "", this._tone(m, m.estimate))}${last}</div>`;
    this._paint(m.state, this._head(m, m.state === "none" ? this._t("no_provider") : this._sub(m), this._status(m)) + row, "", `${this._dark() ? " dk" : ""}${row || this._config.illustration === false ? "" : " alone"}`);
    this._fitPill();
  }
}

rcRegister(CloudBillMiniCard, rcEditor({ card: CloudBillMiniCard, helpers: CB_HELPERS, schema: cbSchema([...CB_BOOLEANS, "zoom"]) }), "Cloud Bill Mini Card", "The month's cloud bill at a glance, with a zoom to the full card");
