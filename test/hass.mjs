// A mock Home Assistant with cloud cost sensors, and callWS answering the recorder's daily values.
export const NOW = new Date(2026, 5, 20, 12, 0).getTime();
export const cost = (id, name, state, extra = {}) => ({ entity_id: id, state: String(state), attributes: { friendly_name: name, device_class: "monetary", unit_of_measurement: "EUR", ...extra } });

export const SENSORS = [
  cost("sensor.ovh_cost", "OVH month to date", 24),
  cost("sensor.scaleway_cost", "Scaleway cost", 12),
  cost("sensor.aws_month_to_date_cost", "AWS Month to date cost", 6),
  cost("sensor.aws_forecast_cost", "AWS Forecast cost", 11),
  cost("sensor.electricity_cost", "Electricity cost", 80),
];

// The daily rows of a sensor: `per` a day last month (31 days of May), `now` a day this month.
export const rows = (per, now) => {
  const out = [];
  for (let d = 1; d <= 31; d++) out.push({ start: new Date(2026, 4, d).getTime(), state: per * d });
  for (let d = 1; d <= 19; d++) out.push({ start: new Date(2026, 5, d).getTime(), state: now * d });
  return out;
};

export const makeHass = ({ sensors = SENSORS, stats = {}, history = {}, ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en", time_format: "24" },
    config: {},
    themes: { darkMode: false },
    areas: {},
    devices: {},
    entities: {},
    states: Object.fromEntries(sensors.map((s) => [s.entity_id, s])),
    ws: [],
    callService() {},
    ...overrides,
  };
  hass.callWS ??= async (msg) => {
    hass.ws.push(msg);
    if (msg.type === "history/history_during_period") return history;
    return Object.fromEntries(msg.statistic_ids.filter((id) => stats[id]).map((id) => [id, stats[id]]));
  };
  return hass;
};
