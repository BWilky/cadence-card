# Cadence Card

Lovelace cards for [Cadence](https://github.com/bwilky/cadence), the Home Assistant app that
runs a building's lights and music through the day. They read the entities Cadence publishes and
send it commands, so every Home Assistant account can use them, admin or not.

| Card | File | For |
| --- | --- | --- |
| `custom:cadence-card` | `cadence-card.js` | A tile for any dashboard. It opens a bottom sheet on phones and a dialog on tablets: auto mode, the current chapter, today's ribbon, away mode, and controls for all of them. |
| `custom:station-cadence-view` | `station-cadence-view.js` | A phone view that wraps a dashboard's light-zone rows and swaps the layout with Cadence's auto mode: the day's timeline while Cadence drives, the zones while it does not. |
| `custom:station-cadence-tablet` | `station-cadence-tablet.js` | The same idea for wall tablets: the Cadence panel beside condensed zone rows while Cadence drives, the zone tiles otherwise. View-only, no animation. Comes with a small toggle tile. |

They need Cadence **0.5.0** or later (`sensor.cadence_status`). Newer features appear when the app
has them: the template picker from 0.8.1, music on the timeline from 0.8.2, **away mode from 0.9.0**,
and from **0.10.0** the phone view's timeline shows the day's activity, tomorrow's chapters and a ring
while a chapter fades in. Older versions still work; those parts are simply left out.

## Install

1. Copy `cadence-card.js` and, if you want the phone view, `station-cadence-view.js` to
   `/config/www/` on the Home Assistant host.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**, once per file: URL
   `/local/cadence-card.js?v=1.2.0`, type *JavaScript module*. Bump the `?v=` after every update,
   because `/local/` is cached for 31 days.
3. Create the [command script](#command-script) so that non-admin screens can control Cadence.

With HACS: add this repository as a custom repository of type *Dashboard*. HACS installs
`cadence-card.js`; add `station-cadence-view.js` by hand as above.

## cadence-card

### Open it

| How | Example |
| --- | --- |
| Tile card | `type: custom:cadence-card` |
| Any button or tile | `tap_action: {action: navigate, navigation_path: "#cadence"}` |
| Straight to a page | `#cadence-today`, `#cadence-screen` (`#pop-up-cadence` also works) |
| JavaScript | `window.openCadenceSheet({ tab: "today" })` |
| Event | `window.dispatchEvent(new CustomEvent("cadence-sheet-open"))` |

### Tile options

| Option | Default | Meaning |
| --- | --- | --- |
| `name` | chapter name | Title on the tile |
| `icon` | follows the state | Icon on the tile |
| `ribbon` | `false` | Show today's ribbon under the tile |
| `vertical` | `false` | Icon above the text |
| `tab` | last used | Page to open: `now`, `today` or `screen` |
| `entity` | `sensor.cadence_status` | Status entity, if renamed |
| `popup` | see below | Pop-up defaults for screens showing this dashboard |

```yaml
type: custom:cadence-card
ribbon: true
popup:
  auto: true
  hold: true
  chapter: false
```

### Pop-ups

Each screen can open the card on its own. The settings live on the screen itself, under
**This screen** (the gear on phones), so a wall tablet and a phone can behave differently.

| Trigger | Tablets | Phones |
| --- | --- | --- |
| `ask`: Home Assistant asks | on | on |
| `auto`: auto mode turns on or off | off | off |
| `hold`: someone changes things by hand | off | off |
| `chapter`: a new chapter starts | off | off |

A pop-up says why it opened and closes after two minutes on a tablet, or one minute on a phone,
without a touch.

To ask from an automation, send Cadence the `show` command. `screens` is `all`, `tablets` or
`phones`, and `tab` picks the page:

```yaml
action: script.cadence_command
data:
  command: show
  tab: today
  screens: tablets
```

Pressing `input_button.cadence_show`, if you create one, also counts as asking. To open it on
chosen browsers only, Browser Mod can run `window.openCadenceSheet()` with
`browser_mod.javascript`.

## station-cadence-view

```yaml
type: custom:station-cadence-view
zones:                      # required: any card, shown as the light zones
  type: vertical-stack
  cards: []
```

| Option | Default | Meaning |
| --- | --- | --- |
| `zones` | required | The card that holds the light zones |
| `entity` | `sensor.cadence_status` | Status entity, if renamed |
| `script` | `script.cadence_command` | The command script |
| `height` | `calc(100dvh - 262px)` | Height of the view |
| `zones_title` | `Light Zones` | Title of the zones bar |
| `actions` | none | Extra tiles beside the Cadence tile: `name`, `icon`, `color`, `secondary`, `tap_action` (with an optional `confirmation: {title, text, go}`) |

| `panel_only` | `false` | Draw the Cadence panel alone (nothing while auto mode is off). `zones` is not needed then |
| `readonly` | `false` | No Turn off auto, Skip ahead, template or Away controls; Resume stays |

It opens the cadence-card sheet for the pages it does not draw itself, so install both files.

The timeline is the day's plan with what the building did inside it. Under each chapter's heading
come its events (Cadence 0.10.0+): motion turning the lights on, holds, fades, the building going
empty, auto and away mode turning on or off. A band beside them shows the building's state: solid
while lit, amber stripes on hold, dashed while fading off, empty or off. A brace marks the running
chapter, Now is a pill and a line kept in the middle (the timeline comes back to it 2 minutes after
your last scroll), and tomorrow's chapters follow today's. While a chapter fades in, the round icon
at the top fills as a ring. With an older Cadence the timeline shows the plan alone.

While a hold is on (someone changed the lights by hand) the kicker reads "Auto mode · paused" and an amber box
under the chapter says what was changed (the hold's own reason, in full), "Paused since 12:10 PM · carries on in
32 min" (counted down at least once a minute) and what comes next ("Then Daytime starts at 1:15 PM", or "Then fades
back to Daytime" for a timed hold). Resume stays beside the chapter name. It reads `hold.since`, `hold.until`,
`hold.reason` and `hold.timed`; an older Cadence without `since` or `timed` still draws a box. Version 1.13.0.

On a day that [runs only when occupied](https://github.com/bwilky/cadence/blob/main/cadence/DOCS.md),
a line under the progress bar says where the building stands: in use, quiet and when the lights fade
off, fading off, or empty.

## station-cadence-tablet

For wall tablets. Hand it the card that holds the zone tiles; while auto mode is on it shows the
Cadence panel on the left and the same zones as condensed rows on the right (the zone cards again,
with `layout: row` laid over each tile's own settings). With auto mode off, or after the toggle
tile is tapped, the tiles show exactly as the card you handed it draws them.

```yaml
type: custom:station-cadence-tablet
zones:                      # required: the card that holds the zone tiles
  type: grid
  columns: 2
  square: false
  cards: []
grid_options: { columns: full, rows: 10 }
```

```yaml
type: custom:station-cadence-tablet-button   # the toggle, anywhere on the same page
```

| Option | Default | Meaning |
| --- | --- | --- |
| `zones` | required | The card that holds the zone tiles |
| `entity` | `sensor.cadence_status` | Status entity, if renamed |
| `script` | `script.cadence_command` | The command script (Resume uses it) |
| `idle_minutes` | `5` | Zone tiles go back to Cadence after this long untouched; `0` keeps them |
| `row` | none | Keys laid over every generated row |
| `section_gap` | none | The sections page's own gap between its columns (px or a CSS length), set while the card is on the page |

- The panel is view-only. Resume is the one control, because the zone buttons on the same screen
  are what put Cadence on hold.
- The swap is instant and only the set that shows is kept up to date, so it stays light on slow
  tablets.
- Each screen flips on its own, and a reload starts on Cadence.
- While a hold is on, the toggle tile (with the zone tiles showing) reads "Paused · 32 min left", kept up to date (version 1.1.0; the panel's hold box comes with `station-cadence-view.js` 1.13.0).
- It needs `station-cadence-view.js` 1.10.0 or later loaded as a resource too: the panel is that
  card's own. Without it the zone tiles simply stay.

## Away mode

With Cadence 0.9.0 or later, both cards show and control
[away mode](https://github.com/bwilky/cadence/blob/main/cadence/DOCS.md#away-mode): the stretch when
nearly everyone is gone and the building runs a few "someone is home" lights while it is empty.

- **See it.** *Away until Sun, Jan 4*, and whether the building is on its away lights, has someone
  in it (and when the away lights return), or is fading back.
- **Start or schedule it.** From today or from a date, for a number of days or until a date. If
  people are in the building when it starts, nothing changes until it has been quiet.
- **Manage the queue.** Upcoming periods are listed and can be removed.
- **End it**, or, for the last one out, **Away lights now**.

Away is set up once in the Cadence app, under **Settings → Away mode** (the Away template, the
occupancy sensor and the quiet times). Until then the cards say so and offer nothing to start.

## Command script

The cards send commands as a `cadence_command` event. Only admins may fire events from the
browser, so the cards call this script when it exists. Create it under **Settings → Automations
& scenes → Scripts** in YAML mode:

```yaml
alias: Cadence command
mode: queued
max: 10
fields:
  command:
    required: true
    selector:
      select:
        options: [auto, resume, apply, template, away, recompute, show]
  mode:
    selector:
      select:
        options: ["on", "off", schedule]
  chapter_id:
    selector:
      text: {}
  variant_key:
    selector:
      text: {}
  tab:
    selector:
      select:
        options: [now, today, screen]
  screens:
    selector:
      select:
        options: [all, tablets, phones]
  template_id:
    selector:
      text: {}
  when:
    selector:
      select:
        options: [now, next_chapter]
  fade_minutes:
    selector:
      number: { min: 0, max: 120, step: 1 }
  music:
    selector:
      select:
        options: [auto, keep, restart]
  replace_own:
    selector:
      boolean: {}
  date:
    selector:
      text: {}
  action:
    selector:
      select:
        options: [add, remove, end, now]
  start:
    selector:
      text: {}
  end:
    selector:
      text: {}
  days:
    selector:
      number: { min: 1, max: 366, step: 1 }
  period_id:
    selector:
      text: {}
  note:
    selector:
      text: {}
sequence:
  - event: cadence_command
    event_data:
      command: "{{ command }}"
      mode: "{{ mode | default('') }}"
      chapter_id: "{{ chapter_id | default('') }}"
      variant_key: "{{ variant_key | default('') }}"
      tab: "{{ tab | default('') }}"
      screens: "{{ screens | default('all') }}"
      template_id: "{{ template_id | default('') }}"
      when: "{{ when | default('') }}"
      fade_minutes: "{{ fade_minutes | default('') }}"
      music: "{{ music | default('') }}"
      replace_own: "{{ replace_own | default('') }}"
      date: "{{ date | default('') }}"
      action: "{{ action | default('') }}"
      start: "{{ start | default('') }}"
      end: "{{ end | default('') }}"
      days: "{{ days | default('') }}"
      period_id: "{{ period_id | default('') }}"
      note: "{{ note | default('') }}"
```

| Command | Data | Effect |
| --- | --- | --- |
| `auto` | `mode: on`, `off` or `schedule` | Force auto mode for today, or follow the schedule again |
| `resume` | | End a hand-made hold |
| `apply` | `chapter_id`, optional `variant_key` | Start a chapter now |
| `template` | `template_id`, optional `when`, `fade_minutes`, `music`, `replace_own`, `date` | Change the template today runs on and apply it |
| `away` | `action: add` with `start`, `end` or `days`, optional `note`; `action: remove` with `period_id`; `action: end`; `action: now` | Add, remove or end an away period, or go to the away lights now |
| `recompute` | | Re-evaluate right away |
| `show` | optional `tab`, `screens` | Pop the card up on screens |

Cadence answers every command on `sensor.cadence_status` as `last_command` (`command`, `ok`,
`message`, `at`), which is what the cards show after a tap. The commands are described in full in
the [Cadence documentation](https://github.com/bwilky/cadence/blob/main/cadence/DOCS.md).

## Testing locally

`test/harness-card.html` and `test/harness-view.html` run the cards outside Home Assistant against
mock data. Serve the folder (`python3 -m http.server`) and open one with `?scene=` set to `off`,
`unconfigured`, `idle`, `queued`, `away`, `visit-active`, `visit-quiet` or `returning`; add
`&auto=off` for auto mode off.

`test/harness-view.html` also has scenes with Cadence 0.10.0's activity, on a pinned clock:
`activity`, `fading`, `quiet`, `old` (an older Cadence), `swap`, `midnight`, `odd`, `change` and
`broken`; the comment at the top of the file lists them and their switches.

`test/harness-tablet.html` lays the tablet card out like a wall tablet's page (`?scene=auto`,
`hold`, `occ`, `away`, `off`, `missing`), with a day of activity in its mock.

The view and tablet harnesses have hold scenes: `hold-reason`, `hold-long`, `hold-timed`, `hold-none`, `hold-pending`, `hold-open` and `hold-ends`.

Add `&check=1` to any of the three pages to run its self-checks: the tab title says `PASS n/n` or `FAIL`, and
the failures are listed under the card. (`harness-card.html` checks only what a hold says: open it with `&hold=1`, on `?scene=idle` and on `?scene=away`.)
