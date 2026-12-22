// The mock data of the screenshots and animations: three providers, five services, and the recorder's daily values of
// last month and this one. The clock is fixed, so that a capture only changes when the card does.
const NOW = new Date(2026, 5, 22, 4, 0).getTime();

// [id, name, this month so far, last month's total, icon]
const PROVIDERS = [["ovh_cost", "OVHcloud", 21.4, 28.6], ["scaleway_cost", "Scaleway", 11.3, 12], ["aws_month_to_date_cost", "AWS", 5.5, 8.8]];
const SERVICES = [["compute", "Compute", 17.6, 23.8], ["storage", "Object storage", 9.8, 9.6], ["databases", "Databases", 6.4, 8.9], ["traffic", "Traffic", 2.9, 3.8], ["other", "Other", 1.5, 2.2, "mdi:dots-horizontal"]];

// `scene`: budget (on budget, storage rising), over (past the budget).
export const setup = (s) => {
  const states = {};
  const stats = {};
  const gone = 21 + 4 / 24;
  const k = s.scene === "over" ? 1.6 : 1;
  for (const [id, name, cost, last] of [...PROVIDERS, ...SERVICES]) {
    const entity = `sensor.${id}`;
    const now = cost * k;
    states[entity] = { entity_id: entity, state: now.toFixed(2), attributes: { friendly_name: name, device_class: "monetary", unit_of_measurement: "EUR" } };
    const rows = [];
    for (let d = 1; d <= 31; d++) rows.push({ start: new Date(2026, 4, d).getTime(), state: (last / 31) * d });
    // A little slower at first, faster after the 11th.
    const pace = (d) => (d <= 11 ? d * 0.86 : 11 * 0.86 + (d - 11) * 1.15);
    for (let d = 1; d <= 21; d++) rows.push({ start: new Date(2026, 5, d).getTime(), state: (now * pace(d)) / pace(gone) });
    stats[entity] = rows;
  }
  return {
    hass: { language: "en", locale: { language: "en", time_format: "24" }, config: {}, areas: {}, devices: {}, entities: {}, states, __stats: stats },
    config: { budget: 60, services: SERVICES.map(([id, name, , , icon]) => ({ entity: `sensor.${id}`, name, ...(icon ? { icon } : {}) })), ...s.config },
    open: s.open,
  };
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return Object.fromEntries((msg.statistic_ids || []).map((id) => [id, this.__stats?.[id] ?? []]));
  };
})();`;
