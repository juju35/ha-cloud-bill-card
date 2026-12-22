// ── Bill ─────────────────────────────────────────────────────────────────────
// The month's bill: which sensors are cloud providers, what each one has cost this month, the same days of last month,
// the estimate for the month's end and what rises. Pure functions, shared by both cards and read by the tests.
import { rcParts, rcWall } from "./zone.js";

export const CB_DAY = 24 * 60 * 60 * 1000;

// The providers known by their names: [key, name, icon, colour, what a sensor's id or name says].
const CB_PROVIDERS = [
  ["aws", "AWS", "mdi:aws", "amber", /\b(aws|amazon web services)\b/],
  ["azure", "Azure", "mdi:microsoft-azure", "blue", /\bazure\b/],
  ["gcp", "Google Cloud", "mdi:google-cloud", "red", /\b(gcp|google cloud)\b/],
  ["ovh", "OVHcloud", "mdi:cloud", "blue", /\b(ovh|ovhcloud)\b/],
  ["scaleway", "Scaleway", "mdi:server", "violet", /\bscaleway\b/],
  ["hetzner", "Hetzner", "mdi:server-network", "red", /\bhetzner\b/],
  ["digitalocean", "DigitalOcean", "mdi:digital-ocean", "cyan", /\bdigital ?ocean\b/],
  ["cloudflare", "Cloudflare", "mdi:cloud-outline", "amber", /\bcloudflare\b/],
  ["backblaze", "Backblaze", "mdi:database", "red", /\bbackblaze\b/],
  ["oracle", "Oracle Cloud", "mdi:cloud", "red", /\boracle\b/],
];
const CB_TONES = ["blue", "violet", "cyan", "amber", "green", "red"];
const CB_SERVICES = [
  ["mdi:database", "cyan", /storage|bucket|s3|backup|stockage|sauvegarde/],
  ["mdi:database-cog", "violet", /database|sql|rds|redis|base/],
  ["mdi:swap-vertical", "amber", /traffic|network|egress|transfer|bandwidth|reseau|trafic/],
  ["mdi:chip", "blue", /compute|instance|ec2|server|vm|kubernetes|container|lambda|serveur|calcul/],
];

const cbPlain = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_\-.]+/g, " ")
    .toLowerCase();

const cbLabel = (hass, id) => cbPlain(`${id.slice(id.indexOf(".") + 1)} | ${hass.states[id]?.attributes?.friendly_name || ""}`);
// Not the month's cost so far: another day's, another month's, or an estimate.
const CB_OTHER = /forecast|estimat|projected|projection|predict|prevision|last|previous|yesterday|precedent|dernier|hier|daily|today|per day|budget|limit|credit|balance|year|annee/;
const CB_FORECAST = /forecast|estimat|projected|projection|predict|prevision/;

// The sensors that hold money: the device class, or a currency as the unit.
const cbMoney = (st) => st?.attributes?.device_class === "monetary" || /^(€|\$|£|[A-Z]{3})$/.test(st?.attributes?.unit_of_measurement || "");

// The providers: { id, name, icon, tone, forecast, services }. `providers` (YAML) replaces what is found by itself.
export const cbDiscover = (hass, config) => {
  const own = (Array.isArray(config.providers) ? config.providers : []).filter((p) => p?.entity);
  const known = (id) => CB_PROVIDERS.find((p) => p[4].test(cbLabel(hass, id)));
  if (own.length) {
    return own.map((p, i) => {
      const hit = known(p.entity);
      return { id: p.entity, name: p.name || hit?.[1] || hass.states[p.entity]?.attributes?.friendly_name || p.entity, icon: p.icon || hit?.[2] || "mdi:cloud", tone: hit?.[3] || CB_TONES[i % CB_TONES.length], forecast: p.forecast };
    });
  }
  const found = new Map();
  for (const id of Object.keys(hass.states).sort()) {
    if (!id.startsWith("sensor.") || hass.entities?.[id]?.hidden || !cbMoney(hass.states[id])) continue;
    const hit = known(id);
    if (!hit) continue;
    const row = found.get(hit[0]) || { name: hit[1], icon: hit[2], tone: hit[3] };
    const label = cbLabel(hass, id);
    if (CB_FORECAST.test(label)) row.forecast ??= id;
    else if (!CB_OTHER.test(label)) row.id ??= id;
    found.set(hit[0], row);
  }
  return [...found.values()].filter((p) => p.id);
};

export const cbServices = (hass, config) =>
  (Array.isArray(config.services) ? config.services : [])
    .filter((s) => s?.entity)
    .map((s, i) => {
      const name = s.name || hass.states[s.entity]?.attributes?.friendly_name || s.entity;
      const hit = CB_SERVICES.find((x) => x[2].test(cbPlain(name)));
      return { id: s.entity, name, icon: s.icon || hit?.[0] || "mdi:cube-outline", tone: hit?.[1] || CB_TONES[i % CB_TONES.length] };
    });

// ── Months ───────────────────────────────────────────────────────────────────
// This month and the last: their first midnights, the days in each, and how many days of this one have gone (22.4).
export const cbMonth = (now, tz) => {
  const p = rcParts(now, tz);
  const at = (add) => rcWall(p.y, p.mo + add, 1, 0, 0, tz);
  const [prev, start, end] = [at(-1), at(0), at(1)];
  return { prev, start, end, days: Math.round((end - start) / CB_DAY), prevDays: Math.round((start - prev) / CB_DAY), gone: (now - start) / CB_DAY };
};

// The cost so far at the end of each day of a month, from the recorder's rows [{ start, state, max }]: a day without a
// row keeps the day before's, and those before the first row stay unknown (null). Null without any row.
export const cbCurve = (rows, start, days, tz) => {
  const first = rcParts(start, tz);
  const out = new Array(days).fill(null);
  for (const r of rows || []) {
    const p = rcParts(typeof r.start === "number" ? r.start : Date.parse(r.start), tz);
    const v = r.state ?? r.max;
    if (p.y === first.y && p.mo === first.mo && v != null && Number.isFinite(Number(v))) out[p.d - 1] = Number(v);
  }
  if (out.every((v) => v == null)) return null;
  let held = null;
  return out.map((v) => {
    held = v ?? held;
    return held;
  });
};

// The cost `gone` days into a month, between two days' ends; null when that day is not known.
export const cbAt = (curve, gone) => {
  if (!curve) return null;
  const i = Math.floor(gone);
  if (i >= curve.length) return curve.at(-1);
  const from = i > 0 ? curve[i - 1] : 0;
  return from == null || curve[i] == null ? null : from + (curve[i] - from) * (gone - i);
};

// The history of a sensor without statistics ([{ s, lu }…], ten days by default), as daily rows: each day's last value.
export const cbDaily = (states, tz) => {
  const days = new Map();
  for (const x of states || []) {
    const t = (x.lu ?? x.lc) * 1000;
    const v = Number(x.s);
    if (!Number.isFinite(t) || x.s === "" || !Number.isFinite(v)) continue;
    const p = rcParts(t, tz);
    days.set(`${p.y}-${p.mo}-${p.d}`, { start: rcWall(p.y, p.mo, p.d, 0, 0, tz), state: v });
  }
  return [...days.values()];
};

// The month's end: the provider's own estimate when it has one, else the same pace until then. In the first two days a
// pace says nothing yet: last month's total, when there is one.
export const cbEstimate = (value, forecast, month, prevTotal) => {
  if (forecast != null && forecast >= value) return forecast;
  if (month.gone < 2) return prevTotal == null ? null : Math.max(value, prevTotal);
  return (value / month.gone) * month.days;
};

const cbNumber = (st) => {
  const v = Number(st?.state);
  return st && st.state !== "" && Number.isFinite(v) ? v : null;
};

// ── Model ────────────────────────────────────────────────────────────────────
// `stats`: the recorder's daily rows of each sensor, last month and this one.
export const cbModel = ({ hass, config, stats, now, tz }) => {
  const month = cbMonth(now, tz);
  const read = (x) => {
    const st = hass.states[x.id];
    const value = cbNumber(st);
    const rows = stats?.[x.id];
    const before = cbCurve(rows, month.prev, month.prevDays, tz);
    const curve = cbCurve(rows, month.start, month.days, tz);
    // The same moment of a month that may be shorter (31 March against February).
    const same = cbAt(before, Math.min(month.gone, month.prevDays));
    const change = value != null && same > 0 ? value / same - 1 : null;
    const estimate = value == null ? null : cbEstimate(value, x.forecast ? cbNumber(hass.states[x.forecast]) : null, month, before?.at(-1) ?? null);
    return { ...x, value, unit: st?.attributes?.unit_of_measurement || "", before, curve, same, change, estimate, delta: same == null || value == null ? null : value - same };
  };
  const all = cbDiscover(hass, config).map(read);
  const units = [...new Set(all.filter((p) => p.value != null).map((p) => p.unit))];
  // Two currencies are never added: the first provider's makes the total, the others keep their own line.
  const unit = units[0] ?? "";
  const counted = all.filter((p) => p.value != null && p.unit === unit);
  const sum = (key) => (counted.length && counted.every((p) => p[key] != null) ? counted.reduce((a, p) => a + p[key], 0) : null);
  const add = (key) => {
    const lines = counted.map((p) => p[key]);
    return lines.length && lines.every(Boolean) ? lines[0].map((_, i) => (lines.some((l) => l[i] == null) ? null : lines.reduce((a, l) => a + l[i], 0))) : null;
  };
  const budget = Number(config.budget) > 0 ? Number(config.budget) : null;
  const spent = sum("value");
  const estimate = sum("estimate");
  const services = cbServices(hass, config).map(read).filter((s) => s.value != null).sort((a, b) => b.value - a.value);
  const pct = Math.max(1, Number(config.rise) || 25) / 100;
  const least = Number(config.rise_min ?? 1) || 0;
  // A service says more than its provider: the providers only when no service rises.
  const rising = (list) => list.filter((x) => x.change != null && x.change >= pct && x.delta >= least).sort((a, b) => b.delta - a.delta);
  const rises = rising(services).length ? rising(services) : rising(all);
  const state = !all.length ? "none" : spent == null ? "offline" : budget && spent > budget ? "over" : budget && estimate > budget ? "risk" : "ok";
  return { state, icon: "mdi:cloud-outline", unit, spent, estimate, budget, providers: [...all].sort((a, b) => (b.value ?? -1) - (a.value ?? -1)), services, rises: rises.slice(0, 2), before: add("before"), curve: add("curve"), prevTotal: add("before")?.at(-1) ?? null, month, mixed: units.length > 1 };
};
