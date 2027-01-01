# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- On the mini card, the status pill is placed with the zoom button counted in: it no longer changes place after a drawing.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-22

### Features
- **Cloud Bill Card** (`custom:cloud-bill-card`): the month's cloud bill, all providers together: **spent**, **expected** at the end of the month, the **budget**, and the curve beside last month's.
- **What rises**: a service or a provider that costs much more than at the same time last month comes first.
- **Providers** found by their names, and **services**, foldable, each one compared with last month.
- **Illustrated header**: a cloud prints the bill over a small data centre; the receipt grows with the budget spent and reaches the ground past it; night with a dark theme.
- **Cloud Bill Mini Card** (`custom:cloud-bill-mini-card`): spent, expected and the budget, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
