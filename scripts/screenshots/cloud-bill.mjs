// Renders the cloud bill cards with mock costs, and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/cloud-bill.mjs
// Renders cloud-bill-budget, cloud-bill-services, cloud-bill-over, cloud-bill-narrow, cloud-bill-mini-budget,
// cloud-bill-mini-over and cloud-bill-mini-zoom, each with its -dark twin (the GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "cloud-bill",
  tag: "cloud-bill-card",
  shots: [...still("budget", { scene: "budget" }), ...still("services", { scene: "budget", config: { services_list: "open", show_curve: false } }), ...still("over", { scene: "over" }), ...still("narrow", { scene: "budget", width: 300 })],
  setup,
  ws: pageScript(),
});
await shoot({ prefix: "cloud-bill-mini", tag: "cloud-bill-mini-card", shots: [...still("budget", { scene: "budget" }), ...still("over", { scene: "over" }), ...still("zoom", { scene: "budget", open: ".zoom" })], setup, ws: pageScript() });
