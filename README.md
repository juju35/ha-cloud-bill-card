# ha-cloud-bill-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-cloud-bill-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-cloud-bill-card)](https://github.com/juju35/ha-cloud-bill-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-cloud-bill-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/icon.svg" alt="Cloud Bill Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-cloud-bill-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://aws.amazon.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/aws.png" alt="AWS" height="48"></a>&nbsp;&nbsp;
  <a href="https://cloud.google.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/google_cloud.png" alt="Google Cloud" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.ovhcloud.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/ovh.png" alt="OVHcloud" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.hetzner.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/hetzner.png" alt="Hetzner" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.digitalocean.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/digital_ocean.png" alt="DigitalOcean" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.cloudflare.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/cloudflare.png" alt="Cloudflare" height="48"></a>&nbsp;&nbsp;
  <a href="https://azure.microsoft.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/azure.svg" alt="Azure" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.scaleway.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/scaleway.svg" alt="Scaleway" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.backblaze.com"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/backblaze.png" alt="Backblaze" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.oracle.com/cloud/"><img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/oracle.svg" alt="Oracle" height="48"></a>
</p>

An illustrated Lovelace card for **your cloud bill**: what is spent this month, what to expect at its end, the budget, each provider, and the service that suddenly costs more.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-cloud-bill-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Cloud bill](#screenshots) | `custom:cloud-bill-card` | The month's cost against the budget, its curve beside last month's, the providers, the services and what rises. |
| [Cloud bill mini](#cloud-bill-mini) | `custom:cloud-bill-mini-card` | Spent, expected and the budget, with a zoom to the full card. |

| On budget | Over budget |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-budget.png" alt="On budget" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-over.png" alt="Over budget" width="400"> |

## Features

- **Spent and expected**: the month so far, all providers together, and an estimate for the end of the month — the provider's own when it has one
- **Budget**: a bar with what is spent and, hatched, what is expected; *At risk* when the estimate goes past it, *Over budget* once it is
- **Curve of the month** beside last month's and the budget
- **Providers**: each one's cost, compared with the same time last month
- **What rises**: a service (or a provider) that costs 25 % more than at the same time last month comes first; the share and the smallest amount can be changed
- **Services**, folded by default: where the money goes
- **Illustrated header**: a cloud prints the bill over a small data centre; the receipt grows with the budget spent and reaches the ground past it, with red lights in the racks; night with a dark theme
- **Mini card**, with a zoom to the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The card reads **cost sensors of the running month**; it does not ask the providers itself.

| | Source | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/aws.png" alt="AWS" width="16"> | [AWS Cost](https://github.com/diego7marques/ha-aws-cost) | Found by itself: the month to date and the forecast |
| | [RESTful](https://www.home-assistant.io/integrations/rest/), [Template](https://www.home-assistant.io/integrations/template/) or [Command line](https://www.home-assistant.io/integrations/command_line/) (built in) | Any provider with a billing API (see [below](#a-sensor-for-a-provider)) |

A sensor of money whose name holds one of these providers is found by itself, with its icon: <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/aws.png" alt="AWS" width="16"> AWS, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/azure.svg" alt="Azure" width="16"> Azure, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/google_cloud.png" alt="Google Cloud" width="16"> Google Cloud, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/ovh.png" alt="OVHcloud" width="16"> OVHcloud, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/scaleway.svg" alt="Scaleway" width="16"> Scaleway, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/hetzner.png" alt="Hetzner" width="16"> Hetzner, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/digital_ocean.png" alt="DigitalOcean" width="16"> DigitalOcean, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/cloudflare.png" alt="Cloudflare" width="16"> Cloudflare, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/backblaze.png" alt="Backblaze" width="16"> Backblaze, <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/images/oracle.svg" alt="Oracle" width="16"> Oracle. Any other one is named in `providers`.

## Prerequisites

- Home Assistant 2024.8 or later
- A sensor per provider with the cost of the running month, from zero on the 1st
- The [recorder](https://www.home-assistant.io/integrations/recorder/), for the curve and the comparison with last month

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-cloud-bill-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-cloud-bill-card` — Type: **Dashboard**
3. Open **Cloud Bill Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-cloud-bill-card/ha-cloud-bill-card.js`.

### Manual

1. Download `ha-cloud-bill-card.js` and the `ha-cloud-bill-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-cloud-bill-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-cloud-bill-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor, except `providers` and `services`. In YAML:

```yaml
# The providers found by themselves
type: custom:cloud-bill-card
budget: 60

# Named ones, and their services
type: custom:cloud-bill-card
budget: 60
providers:
  - entity: sensor.ovh_month_cost
  - entity: sensor.aws_month_to_date
    forecast: sensor.aws_forecast
  - entity: sensor.my_host_cost
    name: My host
    icon: mdi:server
services:
  - entity: sensor.object_storage_cost
    name: Object storage
  - entity: sensor.compute_cost
    name: Compute

# The mini card
type: custom:cloud-bill-mini-card
budget: 60
```

| Option | Type | Default | Description |
|---|---|---|---|
| `budget` | number | | The month's budget, in the currency of the sensors |
| `providers` | list | those found | YAML only: `entity` (the month's cost), and `name`, `icon`, `forecast` (a sensor with the estimate) |
| `services` | list | | YAML only: `entity` (the month's cost of a service), `name`, `icon` |
| `rise` | number | `25` | A rise is flagged from this share (%), compared with the same time last month |
| `rise_min` | number | `1` | and from this amount |
| `show_curve` | boolean | `true` | The curve of the month |
| `services_list` | string | `folded` | The services: `folded`, `open` or `none` |
| `title` | string | `Cloud bill` | Card title |
| `show_title` | boolean | `true` | Show the title |
| `show_subtitle` | boolean | `true` | The line under the title |
| `navigation_path` | string | | A tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | The illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | The animations of the header. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Both cards take every option; the mini card uses the ones of its sections once zoomed in. Only `zoom` is its own.

Each item of `providers` and `services`:

| Key | Description |
|---|---|
| `entity` | The sensor with the cost of the running month |
| `name`, `icon` | Its name and its icon |
| `forecast` | `providers` only: a sensor with the provider's own estimate for the end of the month |

### A sensor for a provider

A provider with a billing API needs one sensor. Give it a state class, so that Home Assistant keeps its daily values and the card can compare the months. With an API that answers the month's total in JSON:

```yaml
rest:
  - resource: https://api.example.com/billing/current-month
    scan_interval: 21600
    headers:
      Authorization: !secret cloud_token
    sensor:
      - name: My host month cost
        unique_id: my_host_month_cost
        value_template: "{{ value_json.total }}"
        device_class: monetary
        state_class: total
        unit_of_measurement: EUR
```

Use a key that can only **read the billing**. Some APIs bill each request (AWS Cost Explorer does): ask a few times a day at most.

A sensor from an integration without a state class can be given one:

```yaml
homeassistant:
  customize:
    sensor.month_to_date_cost:
      state_class: total
```

### A notification when the budget is spent

A card only shows while it is open: for a message on the phone, an automation next to it.

```yaml
automation:
  - alias: Cloud budget spent
    triggers:
      - trigger: numeric_state
        entity_id: sensor.ovh_month_cost
        above: 60
    actions:
      - action: notify.notify
        data:
          message: "The cloud bill is past its budget"
```

## Screenshots

| Services | Narrow |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-services.png" alt="Services" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-narrow.png" alt="Narrow" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-services-dark.png" alt="Services, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-narrow-dark.png" alt="Narrow, dark" width="400"> |

| On budget, dark | Over budget, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-budget-dark.png" alt="On budget, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-over-dark.png" alt="Over budget, dark" width="400"> |

### Animations

**Receipt**: the cloud floats with its receipt, the data goes to the racks and their lights blink. **Over budget**: a grey sky, and red lights among them. Still with `animations: false`, or when the system asks for reduced motion.

| Receipt | Receipt, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-receipt.gif" alt="Receipt" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-receipt-dark.gif" alt="Receipt, dark" width="400"> |

| Over budget | Over budget, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-over-budget.gif" alt="Over budget" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-over-budget-dark.gif" alt="Over budget, dark" width="400"> |

### Cloud bill mini

Spent, expected and the budget. The button at the top right opens the full card in place; a second press folds it back.

| On budget | Over budget | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-budget.png" alt="On budget" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-over.png" alt="Over budget" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-zoom.png" alt="Zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-budget-dark.png" alt="On budget, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-over-dark.png" alt="Over budget, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-cloud-bill-card/main/screenshots/cloud-bill-mini-zoom-dark.png" alt="Zoomed in, dark" width="320"> |

## How it works

- **The month** is the calendar month, in Home Assistant's time zone
- **Expected**: the provider's own estimate when `forecast` gives one, else the same pace until the end of the month. In the first two days, last month's total is taken instead; without one, nothing is said
- **Compared with last month**: at the same moment of the month, from the recorder's daily statistics (`recorder/statistics_during_period`), read again every half hour. A sensor without a state class has none: the card then draws what the history still holds (ten days by default), without a comparison
- **Several currencies** are never added: the total is that of the first one, the other providers keep their own line
- **What rises**: the services first; the providers only when no service rises
- **Fixed subscriptions** have their own card: [ha-subscriptions-card](https://github.com/juju35/ha-subscriptions-card)

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-cloud-bill-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock data into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/cloud-bill-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-cloud-bill-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-cloud-bill-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-cloud-bill-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
