# Cadence Card

Lovelace cards for [Cadence](https://github.com/bwilky/cadence), the Home Assistant app that
runs a building's lights and music through the day. They read the entities Cadence publishes and
send it commands, so every Home Assistant account can use them, admin or not.

| Card | File | For |
| --- | --- | --- |
| `custom:cadence-card` | `cadence-card.js` | A tile for any dashboard. It opens a bottom sheet on phones and a dialog on tablets: whether Cadence is on, the current chapter, today's ribbon, away mode, and controls for all of them. |
| `custom:station-cadence-view` | `station-cadence-view.js` | A phone view that wraps a dashboard's light-zone rows and swaps the layout with Cadence's switch: the day's timeline while Cadence runs, the zones while it is paused. |
| `custom:station-cadence-tablet` | `station-cadence-tablet.js` | The same idea for wall tablets: the Cadence panel beside condensed zone rows while Cadence is on, the zone tiles otherwise. View-only, no animation. Comes with a small toggle tile. |

Cadence can run more than one day beside each other, each with its own lights: "Station" inside, say,
and "Exterior" around it. It calls each a *storyline*. All three cards can show the others beside the
first: see [More than one storyline](#more-than-one-storyline).

### Versions

These are `cadence-card` 1.9.0, `station-cadence-view` 1.21.0 and `station-cadence-tablet` 1.7.0. They need Cadence 0.33.0: on an
older one a chapter [started early](#starting-a-chapter-early) goes away again within seconds. *Change playlist* needs Cadence 0.35.0. Update Cadence first.

## Install

1. Copy `cadence-card.js` to `/config/www/` on the Home Assistant host, and with it
   `station-cadence-view.js` if you want the phone view, or that one and `station-cadence-tablet.js` for wall
   tablets.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**, once per file: URL
   `/local/cadence-card.js?v=1.9.0`, type *JavaScript module*. Bump the `?v=` after every update,
   because `/local/` is cached for 31 days.
3. Create the [command script](#command-script) so that non-admin screens can control Cadence.

With HACS: add this repository as a custom repository of type *Dashboard*. HACS installs
`cadence-card.js`; add the other two by hand as above.

Coming from before `cadence-card` 1.6.0? Update Cadence and these files at the same time, and reload every screen that shows
one of the cards: a page that is already open goes on with the file it has, and an older file takes Cadence 0.31.0 for
switched off. A tile with `popup:` needs one word changed: the key for Cadence being paused or resumed is `switch:` now (see
[Pop-ups](#pop-ups)). A tile refuses a key it does not know, and shows an error that names it. A screen where that pop-up
was switched on under *This screen* has to be told again.

One more thing on dashboards from before 1.15.0: since then `station-cadence-view`
shows the audio zones' names in full, where older versions left one speaker brand's name off the front by themselves. If
your zones' names all start with the same words, name them in [`hide_text`](#words-left-out-of-names) on the phone view and
the wall tablet card. You can do so before you update: older files ignore it.

Coming from before `station-cadence-view` 1.20.0? The buttons at the top of the panel are in the menu of one
[action button](#the-action-button) now, on the wall tablet too. The switch between two storylines at the top is gone: add
`switch_storylines: true` to a card that should still show the other one in its panel. Update all three files together: a press on the
other one's chapters opens its pop-up, and only `cadence-card` 1.4.0 or later can.

To show a second storyline, go in this order:

1. Put the [command script](#command-script) in again: the one from before does not pass `storyline` on.
2. Update the card files, with their `?v=`. Then reload every screen that shows one of these cards, the wall
   tablets and the phone apps too: a page that is already open goes on with the file it has. A screen is done when
   *This screen* in the pop-up says `Cadence card 1.9.0` (the gear on phones; `#cadence-screen` at the end of the
   address opens it as well). A browser's console names all three: `CADENCE-CARD 1.9.0`,
   `STATION-CADENCE-VIEW 1.21.0` and `station-cadence-tablet 1.7.0`.
3. Only when every screen shows the new version, name the storyline on a dashboard. An older card file ignores
   `storyline: exterior`: it shows the first storyline there, and its buttons command the first storyline.

`show: track` came later, with `station-cadence-view` 1.16.0. An older file refuses it. The phone view then shows an error in
its place. A wall tablet shows an error too, or its zone tiles alone with a line on the console: that depends on which of the
two files the browser loads first. So name it on a dashboard only once every screen that shows the dashboard has the new
file. *This screen* does not tell, for it names `cadence-card` alone: reload every screen after you changed the `?v=`, or
look for `STATION-CADENCE-VIEW 1.16.0` on its console.

## The action button

The phone view and the wall tablet's panel have one button, at the top right. It reads **Actions** and opens a menu: a sheet from the bottom
on a phone, a drop-down on the button from 768 px wide.

| In the menu | What it does |
| --- | --- |
| Skip chapter | [Starts the next chapter early](#starting-a-chapter-early), or another one. While lights fade it is *Finish the fade now* |
| Hold chapter | Nothing yet, so it is grey |
| Pause | [Cadence stops](#pausing-cadence) until you resume it, or for the rest of today |
| Switch template | Another template for today |
| Change playlist | [Another playlist or album](#changing-what-a-chapter-plays) for a chapter |
| Away | The away times, where Away is set up |
| Show Exterior | The panel shows that [storyline](#more-than-one-storyline). Only with `switch_storylines: true` |
| More | Nothing yet, so it is grey |

While there is something to take back the button is that, and an arrow beside it opens the menu:

- **Resume** while Cadence is paused, and while it leaves the lights alone because someone changed them by hand.
- **Undo skip** after a chapter was started early, until its own time.

A line that cannot be used just now is grey and says why. What a card may not do, by its [`controls`](#more-than-one-storyline), is not in the
menu. The colour is the theme's own (`primary-color`).

## Changing what a chapter plays

**Change playlist** in the [action button's](#the-action-button) menu lists what each chapter plays from Spotify, in the order of the day. Press
one, search for a playlist or an album, pick it and press **Use**. Before you type it shows what the Spotify account has saved.

The chapter plays it from the next time it starts, and until someone changes it again. What is playing now plays on. A chapter that has other
music for some days has a line for each playlist, and says which plays today.

It needs Cadence 0.35.0, [SpotifyPlus](https://github.com/thlucas1/homeassistantcomponent_spotifyplus), and the
[command script](#command-script) below: with an older script the card says so and sends nothing. The line is there once a chapter has a
playlist; its first one is chosen in Cadence. `playlists: false` on the phone view or the wall tablet card leaves the line out.

The search is a picker that any card can open. It changes nothing by itself:

```js
const picked = await window.openCadenceMusicPicker({ hass, entity: "media_player.spotifyplus_you", title: "Music for tonight", go: "Use this" });
// { uri, name, image, type: "playlist" or "album" }, or null when it was closed. Also: sub (under the title), note (under the button), from (a card, for its theme)
```

## Starting a chapter early

A meal starts early, or is over early: **Skip chapter** in the [action button's](#the-action-button) menu starts the next one. It asks:

- **Fade over 5 min** or **Now**.
- **Pick another chapter**, when more than one is still to come today.

The chapter then stays on until the one after it starts, and those it jumped over do not run that day. Its music comes with it; one
that has none leaves what is playing alone. While the lights fade, *Finish the fade now* in the menu finishes the change.
**Undo skip** takes it back, until the chapter's own time comes.

When music is playing and the chapter has another playlist, it asks once more: **When this song ends** or **Now**. The lights change
either way. While the music waits, the card says "Music changes after this song". This needs Cadence 0.34.0 with its speaker chosen
there (Settings → System → Connections); without, the chapter's music starts at once, as before.

It is grey while Cadence is paused, during Away, and when nothing is left to come today. In the pop-up, a chapter's page asks the
same.

| Option | Default | Meaning |
| --- | --- | --- |
| `skip` | `true` | `false`: not in the menu, and in the pop-up only the running chapter can be started again |
| `skip_fade` | `5` | The minutes of the fade, 0 to 120. `0` offers *Now* alone |

Both go on any of the three cards, for its first storyline, and on an entry of [`storylines`](#more-than-one-storyline) for that one.
They hold on a `readonly` card and with any `controls`:

```yaml
type: custom:station-cadence-tablet
skip_fade: 3
storylines:
  - id: exterior
    skip: false
```

## More than one storyline

This needs a second storyline in Cadence (**Settings → System → Storylines**), and the
[command script](#command-script) as it stands below.

A card names a storyline by its **id**, which Cadence makes from the name you gave it: small letters, digits
and underscores. "Exterior" is `exterior`. You see it in the address of that storyline's pages
(`#/s/exterior/now`) and in its entity, `sensor.cadence_exterior_status`. The first storyline has no need to be
named: every card shows it unless told otherwise.

If you have one of these cards already, keep its `zones` as they are and add the `name` and `storylines` lines.

**A phone, with the other one's chapters as lines.** Each chapter Exterior starts is a thin line in Station's day. Press a line to
open Exterior's own page. With `switch_storylines: true` the action button's menu has *Show Exterior* as well, which shows it in the panel.

```yaml
type: custom:station-cadence-view
name: Station               # what the first one is called on this card
storylines:
  - id: exterior
    show: lines
zones:                      # your light zones, as you have them
  type: vertical-stack
  cards: []
```

**The other one on a track of its own.** Its day is a thin line down the right side, in its chapters' colours, with a
dot, the chapter's name and the time at each start. Every start has a row to itself, so the two never share a line: Station
on the left, Exterior on the right. What runs outside now is in bold. The name "Exterior" stands once, above the line, and
beside it whatever is so of it: "dry run", "by hand", "Cadence paused" or "Cadence paused until 7:42 AM". On a phone, press an entry to open Exterior's own page.

```yaml
type: custom:station-cadence-view
name: Station
storylines:
  - id: exterior
    show: track             # needs station-cadence-view 1.16.0 on every screen
zones:                      # your light zones, as you have them
  type: vertical-stack
  cards: []
```

The same on a wall tablet, in larger words:

```yaml
type: custom:station-cadence-tablet
name: Station
storylines:
  - id: exterior
    show: track
zones:                      # your zone tiles, as you have them
  type: grid
  columns: 2
  square: false
  cards: []
```

**A wall tablet, with a lane.** The same lines as on the phone, larger, and beside Station's day a column in the colours of
Exterior's chapters, so that you see at a glance what is on outside. When someone changed its lights by hand
the panel says "Exterior was changed by hand · 32 min left", with a Resume for it.

```yaml
type: custom:station-cadence-tablet
name: Station
storylines:
  - id: exterior
    show: lane
zones:                      # your zone tiles, as you have them
  type: grid
  columns: 2
  square: false
  cards: []
```

**A tile for the second storyline**, on any dashboard. It opens the pop-up on Exterior.

```yaml
type: custom:cadence-card
storyline: exterior
controls: basic
```

What each entry of `storylines` takes:

| Option | Default | Meaning |
| --- | --- | --- |
| `id` | required | The storyline's id in Cadence |
| `name` | as Cadence calls it | What it is called on this card |
| `show` | `lines` | In the first one's timeline: `lines`, its chapters' starts as thin rows; `lane`, the same rows and its day as a column; `track`, a thin line of its own on the right, each start in a row to itself (needs `station-cadence-view.js` 1.16.0); `none`, nothing |
| `controls` | `full` | What the card may do to it (below). A wall tablet's panel offers Resume after a change by hand, and the start of the next chapter, whatever this says |
| `hide_text` | none | [Words to leave out](#words-left-out-of-names) of this storyline's names |
| `skip`, `skip_fade` | `true`, `5` | [Starting a chapter early](#starting-a-chapter-early) |

And what `controls` allows:

| `controls` | You can |
| --- | --- |
| `full` | do all that the card offers for the first storyline |
| `basic` | Resume and Pause it |
| `none` | look |

- A line stands also where the other storyline goes back to its default: "Exterior · Daytime: all off" tells when
  its lights go off.
- A chapter that starts within ten minutes of another shares its line. On a track each has a row of its own.
- Beside a track there is no brace round the running chapter. The track goes on under *Tomorrow* when it is known until
  when its last chapter runs. While that storyline is paused it stops at Now, and what would still have started has a faint
  ring and no line. When it resumes by itself, what starts from then on is drawn as ever.
- Two storylines can have a track each, side by side, and one card can mix `lines`, `lane` and `track`.
- When someone changed the lights of a storyline that is not shown by hand, a line in the panel says so, with a Resume for it.
- Each storyline is [paused](#pausing-cadence) by itself. One that is paused keeps its panel, with *Resume*. One that Cadence is not running reads
  "Exterior is not running", and draws no lines, no lane and no track.
- While the other storyline is in a dry run, each of its lines ends in "dry run", and so does the line that says it was
  changed by hand. A track says it once, beside its name. Cadence only logs what it would do there, so the lights need not be
  as the line says.
- The light zones, the strip and the tiles above the panel are always the first storyline's.
- Away times are the whole site's: ending Away from one storyline ends it for all. The other storyline's Away page
  is offered with `controls: full`, once Away is set up for that storyline.
- To show the other storyline **alone**, give a phone view or a tile `storyline: exterior` instead of a list.
- The card says `script.cadence_command does not pass "storyline" on yet: see the README`? The script is the
  one from before. Nothing was sent, so nothing went to the wrong lights. Put in
  [the script below](#command-script).
- The phone view says `cadence-card does not open Exterior yet: see the README`? The pop-up belongs to
  `cadence-card.js`, and this screen has none, or one from before 1.4.0, which would open the first storyline
  instead. Add the file or update it to 1.4.0, as under [Install](#install), and reload the screen.

## Words left out of names

Chapters are often named for the one who sets up the day: "Dusk, unoccupied" beside "Dusk, occupied". On a card you may
want to read "Dusk". `hide_text` says which words to leave out. Names in Cadence do not change, and neither does what a
card sends.

```yaml
type: custom:station-cadence-view
hide_text: Living Audio                 # for the first storyline, and for the audio zones: "Living Audio Porch" reads "Porch"
storylines:
  - id: exterior
    hide_text: [unoccupied, occupied]   # for this one: "Dusk, unoccupied" reads "Dusk"
```

It takes one text, or a list of them. A text is found whole and anywhere in a name, in large or small letters, and never
inside a longer word: `occupied` leaves "unoccupied" alone. The comma, dash, brackets or the like that would be left hanging
go with it.

A text between slashes is a pattern (a JavaScript regular expression) for what plain words cannot say. This one takes the
words out only at the end of a name:

```yaml
hide_text: "/, (un)?occupied$/"         # large and small letters differ here; end it with /i and they do not
```

Put a pattern in quotes, above all in a list: YAML splits `[/, (un)?occupied$/]` at the comma, into two texts that mean
something else. Keep it simple as well. A pattern that repeats something which repeats itself, such as `(a+)+$`, can take
the browser for ever, and the card stands still with it.

- The phone view, the wall tablet card and the tile take it. The card's own is for the first storyline, or for the one that
  the card shows alone; each entry of `storylines` has its own. A tile has one, for the storyline it shows.
- It is for the names of chapters, of their looks and of the scenes a look runs, wherever a card says them, and for the names
  of audio zones. The zones go by the card's own words, and in another storyline's panel by that one's as well.
- **Templates keep their names**, because that is what you pick from: "Unoccupied night" and "Occupied night" must stay
  apart. So do storylines, lights, sensors and Cadence's own answers.
- A chapter or a zone of whose name nothing would be left keeps all of it. A look of whose name nothing is left is not
  shown, and so you cannot pick it in the pop-up to start a chapter with.
- The pop-up leaves out what the card you opened it from does. One that opens by itself goes by what a card on the page
  says for that storyline.
- A pattern that cannot be read, a text that begins with a slash and is no whole pattern, and anything that is not text are
  refused when the card is set up.
- In a language that is written without spaces, a word stands whole only beside a comma, a space or the like. Use a pattern
  for the rest.

## Pausing Cadence

Each storyline can be paused. While it is, Cadence changes nothing by itself there. The lights and the music stay as they are, and people
and scenes can still set them. ("Paused" means only this. When someone changes the lights by hand, the cards say "changed by hand".)

- **Pause** asks for how long. *Until I resume it* lasts across midnights and restarts. *For the rest of today* ends by itself, as a rule
  with the first chapter of the next morning.
- **Resume** brings back at once what is right now.

A card shows this as Cadence has it, so it changes once Cadence has answered. A refusal is said in Cadence's own words; when no answer comes
within six seconds the card says so. While Cadence is paused a card names no next chapter that would start before it resumes, and counts
down to none. Cadence's own pages, and the [command script](#command-script), call this its switch, on or off.

| Where | What |
| --- | --- |
| The pop-up | **Cadence**, Running and Paused, on the *Now* page. While it is paused the page says "Cadence is paused until 6:46 AM", with *Resume*. *Paused*, pressed again, changes for how long |
| The phone view | *Pause* in the [action button's](#the-action-button) menu. While Cadence is paused the light zones are open, under a strip that says "Paused until 6:46 AM", with *Resume*; on a card with a `name`, "Cadence paused until 6:46 AM" under that name. With `actions` the strip stands under the tiles |
| The wall tablet | The same menu. While Cadence is paused it shows the zone tiles, and the toggle tile says "Paused until 6:46 AM", with *Resume* |

A card says until when only if Cadence resumes by itself.

## cadence-card

### Open it

| How | Example |
| --- | --- |
| Tile card | `type: custom:cadence-card` |
| Any button or tile | `tap_action: {action: navigate, navigation_path: "#cadence"}` |
| Straight to a page | `#cadence-today`, `#cadence-screen` (`#pop-up-cadence` also works) |
| JavaScript | `window.openCadenceSheet({ tab: "today" })` |
| ... on another storyline | `window.openCadenceSheet({ tab: "today", storyline: "exterior", name: "Exterior", controls: "full" })`; with `entity: "sensor..."` too if its status entity is renamed, and `hide_text` for [words to leave out](#words-left-out-of-names) |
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
| `storyline` | the first one | [Another storyline](#more-than-one-storyline), by its id. The tile and its pop-up are then that one's, and `name` is what it is called |
| `controls` | `basic` | With `storyline`: `full`, `basic` or `none` |
| `hide_text` | none | [Words to leave out](#words-left-out-of-names) of the names on the tile and in its pop-up |
| `skip`, `skip_fade` | `true`, `5` | [Starting a chapter early](#starting-a-chapter-early), from the pop-up |

```yaml
type: custom:cadence-card
ribbon: true
popup:
  switch: true
  hold: true
  chapter: false
```

### Pop-ups

Each screen can open the card on its own. The settings live on the screen itself, under
**This screen** (the gear on phones), so a wall tablet and a phone can behave differently.

| Trigger | Tablets | Phones |
| --- | --- | --- |
| `ask`: Home Assistant asks | on | on |
| `switch`: Cadence is paused, or has resumed | off | off |
| `hold`: someone changes things by hand | off | off |
| `chapter`: a new chapter starts | off | off |

The pop-ups that open by themselves are the first storyline's. One does not take the place of a pop-up that
someone has open on another storyline.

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
| `name` | `Cadence` | What the first storyline is called on this card, beside others |
| `storylines` | none | [Others to show with it](#more-than-one-storyline) |
| `switch_storylines` | `false` | The [action button's](#the-action-button) menu can show each of `storylines` in the panel |
| `playlists` | `true` | `false` leaves [Change playlist](#changing-what-a-chapter-plays) out of the menu |
| `storyline` | the first one | Another storyline alone, by its id. `name` and `controls` are then that one's |
| `entity` | `sensor.cadence_status` | Status entity, if renamed |
| `script` | `script.cadence_command` | The command script |
| `height` | `calc(100dvh - 262px)` | Height of the view |
| `zones_title` | `Light Zones` | Title of the zones bar |
| `hide_text` | none | [Words to leave out](#words-left-out-of-names) of the first storyline's names, and of the audio zones': with `Living Audio`, "Living Audio Porch 30%" reads "Porch 30%" |
| `skip`, `skip_fade` | `true`, `5` | [Starting a chapter early](#starting-a-chapter-early) |
| `actions` | none | Extra tiles beside the Cadence tile: `name`, `icon`, `color`, `secondary`, `tap_action` (with an optional `confirmation: {title, text, go}`) |
| `panel_only` | `false` | Draw the Cadence panel alone (nothing while Cadence is paused). `zones` is not needed then |
| `readonly` | `false` | Nothing opens from the panel itself: not the icon, the chapters or the Away line. The [action button](#the-action-button) and Resume stay |

It opens the cadence-card sheet for the pages it does not draw itself, so install both files.

The timeline is the day's plan with what the building did inside it. Under each chapter's heading
come its events: motion turning the lights on, holds, fades, the building going
empty, Cadence paused and resumed, away mode. A band beside them shows the building's state: solid
while lit, amber stripes after a change by hand, dashed while fading off, empty or off. A brace marks the running
chapter, Now is a pill and a line kept in the middle (the timeline comes back to it 2 minutes after
your last scroll), and tomorrow's chapters follow today's. While a chapter fades in, the round icon
at the top fills as a ring.

A chapter with an end of its own runs to that end. Where none follows it, the default that runs meanwhile
stands in a quiet row where it takes over. A chapter that starts after midnight comes after today's others,
before *Tomorrow*. A start by the sun that may come sooner by light says so: "5:33 PM, or sooner from 2:33 PM".

While a hold is on (someone changed the lights by hand) the kicker reads "Cadence · by hand" and an amber box
under the chapter says what was changed (the hold's own reason, in full), "Since 12:10 PM · carries on in
32 min" (counted down at least once a minute) and what comes next ("Then Daytime starts at 1:15 PM", or "Then fades
back to Daytime" for a timed hold). The action button is *Resume* then. It reads `hold.since`, `hold.until`,
`hold.reason` and `hold.timed`. Version 1.13.0.

On a day that [runs only when occupied](https://github.com/bwilky/cadence/blob/main/cadence/DOCS.md),
a line under the progress bar says where the building stands: in use, quiet and when the lights fade
off, fading off, or empty.

## station-cadence-tablet

For wall tablets. Hand it the card that holds the zone tiles; while Cadence runs it shows the
Cadence panel on the left and the same zones as condensed rows on the right (the zone cards again,
with `layout: row` laid over each tile's own settings). While Cadence is paused, or after the toggle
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

Give every page with the card a toggle: while Cadence is paused its *Resume* is the page's way back.

| Option | Default | Meaning |
| --- | --- | --- |
| `zones` | required | The card that holds the zone tiles |
| `name` | `Cadence` | What the first storyline is called, beside others |
| `storylines` | none | [Others to show with it](#more-than-one-storyline), as a `track`, a `lane` or as `lines` |
| `switch_storylines` | `false` | The [action button's](#the-action-button) menu can show each of `storylines` in the panel (`station-cadence-view.js` 1.20.0) |
| `playlists` | `true` | `false` leaves [Change playlist](#changing-what-a-chapter-plays) out of the menu (`station-cadence-view.js` 1.21.0) |
| `entity` | `sensor.cadence_status` | Status entity, if renamed |
| `script` | `script.cadence_command` | The command script (Resume uses it) |
| `hide_text` | none | [Words to leave out](#words-left-out-of-names) of the first storyline's names, on the panel and the toggle, and of the audio zones' (`station-cadence-view.js` 1.16.0) |
| `skip`, `skip_fade` | `true`, `5` | [Starting a chapter early](#starting-a-chapter-early) (`station-cadence-view.js` 1.18.0) |
| `idle_minutes` | `5` | Zone tiles go back to Cadence after this long untouched; `0` keeps them |
| `row` | none | Keys laid over every generated row |
| `section_gap` | none | The sections page's own gap between its columns (px or a CSS length), set while the card is on the page |

- The panel has the phone view's [action button](#the-action-button), and nothing else in it opens. A storyline beside the first one whose lights
  were changed by hand has a line of its own, with its own Resume.
- *Resume* stands on the toggle while Cadence is paused, and asks nothing. What Cadence answers shows on the
  toggle when it did not resume. It is for the storyline whose status entity the toggle has (`entity`, with `script` if yours is
  renamed): the first one's, unless you name another's. One that is paused beside the first one is resumed from the panel with
  `switch_storylines: true`, from a `cadence-card` tile, the phone view or the app.
- The swap is instant and only the set that shows is kept up to date, so it stays light on slow
  tablets.
- Each screen flips on its own, and a reload starts on Cadence.
- While a hold is on, the toggle tile (with the zone tiles showing) reads "By hand · 32 min left", kept up to date.
- It needs `station-cadence-view.js` 1.10.0 or later loaded as a resource too: the panel is that card's own. Without it
  the zone tiles simply stay. `storylines` needs 1.14.0, `hide_text` and `show: track` need 1.16.0. An older one ignores the
  first two and refuses `track`.
- What changes in another storyline and is not shown here (its sky, music, motion, looks) does not make the
  panel draw again.

## Away mode

Both cards show and control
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
& scenes → Scripts** in YAML mode. If you have one from before, replace all of it with this one: the cards
look for its `storyline` field before they send anything to another storyline, and for `media_id` before they change a playlist.

```yaml
alias: Cadence command
mode: queued
max: 10
fields:
  command:
    required: true
    selector:
      select:
        options: [switch, resume, apply, schedule, template, away, condition, playlist, recompute, show]
  storyline:
    selector:
      text: {}
  mode:
    selector:
      select:
        options: ["on", "off", off_today]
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
  choice:
    selector:
      text: {}
  media_id:
    selector:
      text: {}
  media_title:
    selector:
      text: {}
  media_image:
    selector:
      text: {}
  id:
    selector:
      text: {}
  name:
    selector:
      text: {}
  value:
    selector:
      select:
        options: ["on", "off", auto]
sequence:
  - event: cadence_command
    event_data:
      command: "{{ command }}"
      storyline: "{{ storyline | default('') }}"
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
      choice: "{{ choice | default('') }}"
      media_id: "{{ media_id | default('') }}"
      media_title: "{{ media_title | default('') }}"
      media_image: "{{ media_image | default('') }}"
      id: "{{ id | default('') }}"
      name: "{{ name | default('') }}"
      value: "{{ value | default('') }}"
```

| Command | Data | Effect |
| --- | --- | --- |
| `switch` | `mode: "on"`, `"off"` or `off_today` | [Pause and resume](#pausing-cadence): on, off until it is switched on, or off for the rest of today |
| `resume` | | End a hand-made hold |
| `apply` | `chapter_id`, optional `variant_key`, `fade_minutes`, `music: auto` | Start a chapter of today that is still to come, at once or over so many minutes; the running one is sent again. `auto` leaves its music when that is on already |
| `schedule` | | Back to schedule: undo a start before its time |
| `template` | `template_id`, optional `when`, `fade_minutes`, `music`, `replace_own`, `date` | Change the template today runs on and apply it |
| `away` | `action: add` with `start`, `end` or `days`, optional `note`; `action: remove` with `period_id`; `action: end`; `action: now` | Add, remove or end an away period, or go to the away lights now |
| `condition` | `name` (as in Cadence's settings) or `id`, `value: on`, `off` or `auto`, optional `date` | Switch one of the site's named conditions by hand for a day, or put it back to its own rules |
| `playlist` | `chapter_id`, `media_id` (`spotify:playlist:…` or `spotify:album:…`), optional `choice`, `media_title`, `media_image` | [What a chapter plays](#changing-what-a-chapter-plays), from the next time it starts |
| `recompute` | | Re-evaluate right away |
| `show` | optional `tab`, `screens` | Pop the card up on screens |

Every command also takes `storyline`, the id of the storyline it is for. Without it, it is for the first one:

```yaml
action: script.cadence_command
data:
  command: resume
  storyline: exterior
```

Cadence switched off for the rest of today:

```yaml
action: script.cadence_command
data:
  command: switch
  mode: off_today
```

And a condition, switched on for today:

```yaml
action: script.cadence_command
data:
  command: condition
  name: Group in
  value: "on"
```

Cadence answers every command on `sensor.cadence_status` as `last_command` (`command`, `ok`,
`message`, `at`), or on the storyline's own `sensor.cadence_<id>_status`. That is what the cards show after a tap. The commands are described in full in
the [Cadence documentation](https://github.com/bwilky/cadence/blob/main/cadence/DOCS.md).

## Testing locally

`test/harness-card.html`, `test/harness-view.html` and `test/harness-tablet.html` run the cards outside Home
Assistant against mock data. Serve the folder (`python3 -m http.server`) and open one; the links at the top go
through its scenes, and the comment at the top of each file says what they are and which switches they take.
Some of them:

| Page | `?scene=` |
| --- | --- |
| card and view | `off`, `unconfigured`, `idle`, `queued`, `away`, `visit-active`, `visit-quiet`, `returning`; add `&off=1` for Cadence paused, or `&off=today` for the rest of today |
| view | the day's activity on a pinned clock: `activity`, `fading`, `quiet`, `old` (an older Cadence), `swap`, `midnight`, `odd`, `change`, `broken`; chapters that end: `ends` |
| view, a chapter started early | `skip`, `skip-fading`, `skip-early`, `skip-last`, `skip-music` |
| view, what the chapters play | `playlists`, `playlists-one`, `playlists-none` |
| view, another storyline alone | `ext-day`, `ext-dusk`, `ext-late`, `ext-small`, `ext-hold`, `ext-dry`, `ext-missing` |
| view, two on one card | `both-lines`, `both-lane`, `both-switch`, `both-off`, `both-hold`, `both-small`, `both-long` |
| card, another storyline | `&story=exterior`, with `&controls=full`, `basic` or `none` |
| tablet | `run`, `hold`, `occ`, `away`, `off`, `offtoday`, `missing`; with another storyline `both-lane`, `both-lines`, `ext-hold` |
| view and tablet, on hold | `hold-reason`, `hold-long`, `hold-timed`, `hold-none`, `hold-pending`, `hold-open`, `hold-ends` |

Add `&check=1` to run a page's self-checks: the tab title says `PASS n/n` or `FAIL`, and the failures are listed
under the card. The card page wants one more switch with it: `&hold=1` (on `idle` and on `away`),
`&story=exterior` or `&day=ends`.
