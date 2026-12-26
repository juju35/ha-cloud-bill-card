import assert from "node:assert/strict";
import { test } from "node:test";
import { cost, makeHass, NOW, rows, SENSORS } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const cb = load({ now: NOW });
const { cards } = cb;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
};
const make = async (tag, config = {}, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return card;
};
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/g, "");
const model = (hass, config = {}, stats = {}) => json(cb.cbModel({ hass, config, stats, now: NOW, tz: undefined }));

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["cloud-bill-card", "cloud-bill-mini-card"]) assert.ok(cb.customElements.get(tag) && cb.customElements.get(`${tag}-editor`), tag);
  assert.deepEqual(json(cb.window.customCards.map((c) => c.type)), ["cloud-bill-card", "cloud-bill-mini-card"]);
});

test("discovery: the providers by their names, a forecast beside its provider, nothing else that costs", () => {
  const list = json(cb.cbDiscover(makeHass(), {}));
  assert.deepEqual(list.map((p) => [p.name, p.id]).sort(), [["AWS", "sensor.aws_month_to_date_cost"], ["OVHcloud", "sensor.ovh_cost"], ["Scaleway", "sensor.scaleway_cost"]]);
  assert.equal(list.find((p) => p.name === "AWS").forecast, "sensor.aws_forecast_cost");
  const more = [...SENSORS, cost("sensor.ovh_last_month", "OVH last month", 50), cost("sensor.laws_cost", "Laws cost", 1)];
  assert.equal(cb.cbDiscover(makeHass({ sensors: more }), {}).length, 3, "another month, and a name that only holds the letters");
});

test("discovery: the YAML's own list replaces it", () => {
  const list = json(cb.cbDiscover(makeHass(), { providers: [{ entity: "sensor.electricity_cost", name: "Box", icon: "mdi:cube" }, {}] }));
  assert.deepEqual(list.map((p) => [p.name, p.icon]), [["Box", "mdi:cube"]]);
});

test("the month: its days, whatever its length and the change of year", () => {
  const at = (...d) => cb.cbMonth(new Date(...d).getTime(), undefined);
  assert.deepEqual([at(2026, 1, 10).days, at(2026, 1, 10).prevDays], [28, 31]);
  const jan = at(2027, 0, 1, 12);
  assert.deepEqual([new Date(jan.prev).getMonth(), jan.gone], [11, 0.5]);
  // Europe's clock change is in March: still 31 days, the 1st to the 31st.
  assert.equal(cb.cbMonth(Date.UTC(2026, 2, 30), "Europe/Paris").days, 31);
});

test("the curve holds a day without a row, reads another zone's midnights, and leaves other months out", () => {
  const start = new Date(2026, 5, 1).getTime();
  const row = (d, state) => ({ start: new Date(2026, 5, d).getTime(), state });
  assert.deepEqual(json(cb.cbCurve([row(1, 1), row(3, 4), { start: new Date(2026, 4, 9).getTime(), state: 99 }], start, 4)), [1, 1, 4, 4]);
  assert.deepEqual(json(cb.cbCurve([row(3, 4)], start, 4)), [null, null, 4, 4], "before the first row: not known, not free");
  assert.equal(cb.cbCurve([], start, 4), null);
  assert.deepEqual(json(cb.cbCurve([{ start, state: null, max: 2 }], start, 2)), [2, 2]);
  const paris = Date.UTC(2026, 4, 31, 22);
  assert.deepEqual(json(cb.cbCurve([{ start: paris, state: 3 }], paris, 2, "Europe/Paris")), [3, 3]);
});

test("between two days, and past a shorter month", () => {
  assert.equal(cb.cbAt([2, 4, 6], 1.5), 3);
  assert.equal(cb.cbAt([2, 4, 6], 0.5), 1);
  assert.equal(cb.cbAt([2, 4, 6], 9), 6);
  assert.equal(cb.cbAt(null, 1), null);
  assert.equal(cb.cbAt([null, null, 6], 1.5), null);
});

test("the estimate: the provider's, else the same pace; the first days say nothing without a past month", () => {
  const month = { gone: 10, days: 30 };
  assert.equal(cb.cbEstimate(10, null, month, null), 30);
  assert.equal(cb.cbEstimate(10, 42, month, null), 42);
  assert.equal(cb.cbEstimate(10, 5, month, null), 30, "an estimate under what is spent is stale");
  assert.equal(cb.cbEstimate(1, null, { gone: 0.5, days: 30 }, null), null);
  assert.equal(cb.cbEstimate(1, null, { gone: 0.5, days: 30 }, 47), 47);
});

test("on budget, at risk, over, and without a budget", () => {
  const h = makeHass();
  assert.equal(model(h).spent, 42);
  assert.deepEqual([100, 50, 40].map((budget) => model(h, { budget }).state), ["ok", "risk", "over"]);
  assert.deepEqual([model(h).state, model(h).budget], ["ok", null]);
});

test("two currencies are never added", () => {
  const m = model(makeHass({ sensors: [cost("sensor.ovh_cost", "OVH", 24), cost("sensor.aws_cost", "AWS", 6, { unit_of_measurement: "USD" })] }));
  assert.deepEqual([m.mixed, m.providers.length, m.spent], [true, 2, 6]);
});

test("one provider that does not answer: the others count; none: unavailable", () => {
  const some = makeHass({ sensors: [cost("sensor.ovh_cost", "OVH", "unavailable"), cost("sensor.scaleway_cost", "Scaleway", 12)] });
  assert.deepEqual([model(some).state, model(some).spent], ["ok", 12]);
  assert.equal(model(makeHass({ sensors: [cost("sensor.ovh_cost", "OVH", "unknown")] })).state, "offline");
  assert.equal(model(makeHass({ sensors: [] })).state, "none");
});

test("a rise: against the same time last month, big enough in share and in money", () => {
  const services = [{ entity: "sensor.storage", name: "Object storage" }, { entity: "sensor.small", name: "Small" }];
  const h = makeHass({ sensors: [...SENSORS, cost("sensor.storage", "Storage", 20), cost("sensor.small", "Small", 0.4)] });
  const stats = { "sensor.storage": rows(0.5, 1), "sensor.small": rows(0.01, 0.02) };
  const m = model(h, { services }, stats);
  assert.deepEqual(m.rises.map((r) => r.name), ["Object storage"]);
  assert.ok(Math.abs(m.rises[0].same - 9.75) < 1e-9);
  assert.equal(model(h, { services, rise: 200 }, stats).rises.length, 0);
});

test("the recorder: both months asked at once, by day; the curve drawn from it", async () => {
  const stats = Object.fromEntries(["sensor.ovh_cost", "sensor.scaleway_cost", "sensor.aws_month_to_date_cost"].map((id) => [id, rows(0.5, 0.6)]));
  const hass = makeHass({ stats });
  const card = await make("cloud-bill-card", { budget: 60 }, hass);
  assert.equal(hass.ws.length, 1);
  assert.deepEqual([hass.ws[0].type, hass.ws[0].period, hass.ws[0].start_time], ["recorder/statistics_during_period", "day", new Date(2026, 4, 1).toISOString()]);
  assert.match(html(card), /class="p-now"/);
  assert.match(html(card), /May/);
  card.hass = { ...hass };
  await settle();
  assert.equal(hass.ws.length, 1, "not asked again at each state");
});

test("a sensor without statistics: the last days of the history draw what they can", async () => {
  const at = (d, h, s) => ({ s: String(s), lu: new Date(2026, 5, d, h).getTime() / 1000 });
  const history = { "sensor.ovh_cost": [at(15, 8, 18), at(15, 20, 19), at(18, 9, "unavailable"), at(19, 9, 23)] };
  assert.deepEqual(json(cb.cbDaily(history["sensor.ovh_cost"])).map((r) => r.state), [19, 23]);
  const hass = makeHass({ sensors: [cost("sensor.ovh_cost", "OVH", 24)], history });
  const card = await make("cloud-bill-card", {}, hass);
  assert.deepEqual(hass.ws.map((m) => m.type), ["recorder/statistics_during_period", "history/history_during_period"]);
  assert.match(html(card), /class="p-now"/);
  assert.match(html(card), /No past month to compare/);
});

test("no recorder: the amounts without a curve, and no storm of requests", async () => {
  let n = 0;
  const hass = makeHass({ callWS: async () => { n++; throw new Error("no recorder"); } });
  const card = await make("cloud-bill-card", { budget: 60 }, hass);
  card.hass = { ...hass };
  await settle();
  assert.equal(n, 1);
  assert.match(html(card), /€42\.00/);
  assert.doesNotMatch(html(card), /class="p-now"/);
});

test("a unit that is not a currency code is written as it is", async () => {
  const card = await make("cloud-bill-card", {}, makeHass({ sensors: [cost("sensor.ovh_cost", "OVH", 3, { unit_of_measurement: "credits" })] }));
  assert.match(html(card), /3 credits/);
});

test("the receipt grows with the bill; past the budget the sky and the racks change", () => {
  const draw = (o) => cb.cbScene({ share: 0.2, over: false, night: false, uid: "u_", ...o });
  assert.ok(draw({ share: 0.9 }).scene.length > draw({}).scene.length, "more lines on it");
  assert.match(draw({ over: true }).scene, /#d2382b/);
  assert.notEqual(draw({ over: true }).back, draw({}).back);
  const both = draw({ night: true });
  const ids = [...`${both.scene}${both.back}`.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test("every language draws both cards, without a hole nor a missing key", async () => {
  const stats = { "sensor.ovh_cost": rows(0.5, 1), "sensor.scaleway_cost": rows(0.5, 0.6), "sensor.aws_month_to_date_cost": rows(0.2, 0.3) };
  const services = [{ entity: "sensor.scaleway_cost", name: "Storage" }];
  for (const language of Object.keys(cb.CB_I18N)) {
    assert.deepEqual(Object.keys(cb.CB_I18N[language]).sort(), Object.keys(cb.CB_I18N.en).sort(), language);
    for (const tag of ["cloud-bill-card", "cloud-bill-mini-card"]) {
      const out = html(await make(tag, { language, budget: 60, services, services_list: "open" }, makeHass({ stats })));
      assert.doesNotMatch(out, /undefined|NaN|\[object|\{\w+\}|Invalid|Infinity/, `${language} ${tag}`);
    }
  }
});

test("a name from the YAML is never read as HTML", async () => {
  const card = await make("cloud-bill-card", { title: "<b>x</b>", providers: [{ entity: "sensor.ovh_cost", name: "<img src=x>" }] });
  assert.doesNotMatch(html(card), /<img|<b>x/);
});

test("a sensor that says project is a cost, one that says projected is a forecast", () => {
  const hass = makeHass({ sensors: [cost("sensor.ovh_project_cost", "OVH project cost", 24), cost("sensor.ovh_projected_cost", "OVH projected cost", 40)] });
  const [p] = cb.cbDiscover(hass, {});
  assert.deepEqual([p.id, p.forecast], ["sensor.ovh_project_cost", "sensor.ovh_projected_cost"]);
});
