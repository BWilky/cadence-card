/**
 * station-cadence-view — Cadence + light zones for phones
 * ---------------------------------------------------------------------------
 * Wraps the phone's zone rows and swaps the layout with Cadence's switch.
 *
 *   Cadence on (running, hold or idle):
 *     Cadence panel fills the space: current chapter + variant (the round
 *     icon a ring that fills while a fade runs), how far it has run, the
 *     action button, during a hold an amber box saying what was changed,
 *     since when, until when and what comes next, and today as a
 *     vertical timeline that scrolls: the chapters with the day's activity
 *     under each (Cadence 0.10.0+), sunrise / sunset, a band for the
 *     building's state, a brace round the running chapter, Now as a pill and
 *     a line, and tomorrow's chapters below. Now is kept in the middle: the
 *     timeline comes back to it 2 min after the user's last scroll, and
 *     whenever Now moves. The timeline is view-only.
 *     The action button reads "Actions" and opens a menu: skip to a chapter,
 *     pause, switch the template, away. While there is something to take back
 *     it is that (Resume, Undo skip), with the menu on an arrow beside it.
 *     Above it one card that alternates: "Light Zones" while Cadence shows;
 *     tap it and the zone rows fold out under it while the card turns into
 *     a one-line Cadence summary; tap that to swap back.
 *   Cadence paused (or not running):
 *     A one-line Cadence strip (tap = Cadence sheet) above the zone rows,
 *     which stay open as before. It says until when Cadence is paused, when
 *     that is known, and has the action button, as Resume.
 *   Away mode (Cadence 0.9.0+; nothing shows on older versions):
 *     While an away period runs, a banner says until when and what the
 *     building is doing (away lights on, someone is here, going back), with
 *     "End away" (asks first) and, during a visit, "Away lights now". It sits
 *     in the Cadence panel; while the zone rows show, the Cadence tile on top
 *     reads "Away until …" and nothing else is added there.
 *     "Away" in the menu opens a sheet: where it stands,
 *     the away times queued (removing one asks first) and "Add away time":
 *     start today or on a date, end after 1 day to 2 weeks or on a date.
 *     Whole days in Home Assistant's time zone. A queued away time shows as
 *     one line in the same place as the banner.
 *
 * Config:
 *   type: custom:station-cadence-view
 *   zones: { any card, normally the zone grid }     (required)
 *   entity: sensor.cadence_status                     (default)
 *   storyline: exterior                               (another of Cadence's storylines instead of the first, by its id;
 *                                                      the card reads sensor.cadence_exterior_status and commands that one.
 *                                                      An `entity` still says what is read. Needs Cadence 0.27.0, and a
 *                                                      script that passes `storyline` on)
 *   name: Exterior                                    (what the card's storyline is called; default: as its entity is, "Cadence
 *                                                      (Exterior)", and "Cadence" for the first)
 *   controls: full                                    (what the card does to that storyline: full; basic = Resume and Pause;
 *                                                      none = it only shows)
 *   storylines:                                       (others to show with the first, in its timeline; not with `storyline`)
 *     - id: exterior
 *       name: Exterior                                (default: as its entity is)
 *       show: lines                                   (in the first one's timeline: lines = its chapters' starts as thin rows, a press
 *                                                      opens its pop-up; lane = the same rows and its day as a column; track = a thin
 *                                                      line of its own on the right with their names beside it, each in a row of its
 *                                                      own; none)
 *       controls: full                                (as above)
 *       hide_text: [unoccupied, occupied]             (as below, for this storyline's names: "Dusk, unoccupied" reads "Dusk")
 *   switch_storylines: true                           (the menu can show each of those in the panel: "Show Exterior"; default false)
 *   playlists: false                                  (leaves "Change playlist" out of the menu; default true)
 *   script: script.cadence_command                    (default)
 *   height: calc(100dvh - 262px)                      (area it fills; default)
 *   zones_title: Light Zones                          (default)
 *   hide_text: Living Audio                           (words to leave out of names, one text or a list: of the chapters and looks of the
 *                                                      card's own storyline, and of the audio zones: "Living Audio Porch 30%" reads "Porch 30%".
 *                                                      Found whole, in large or small letters; between slashes it is a pattern: /, un.*$/.
 *                                                      Names in Cadence do not change)
 *   panel_gap: 16                                     (space under the Cadence card; px or a CSS length)
 *   zones_gap: 16                                     (space under the zone list)
 *   zones_footer: true                                (stamped line at the end of the zone list: lights on, zones lit,
 *                                                      zones occupied, time since an occupancy sensor last changed)
 *   actions:                                          (optional: turns the top into a tile row)
 *     - name: Defaults
 *       icon: mdi:equalizer
 *       color: purple                                 (HA colour name or a CSS colour)
 *       secondary: All zones                          (second line, optional)
 *       tap_action: { action: perform-action, perform_action: script.x, data: {...},
 *                     confirmation: { title, text, go } }   (asked in Cadence's own prompt)
 *   With `actions` the top is one row of equal tiles: the Light Zones / Cadence tile (double
 *   wide, alternates as before; with Cadence paused it opens its sheet, and the strip stands under it) and one
 *   square tile per action. Without `actions` the card looks as it always has.
 *
 * Data: sensor.cadence_status (Cadence app 0.5+). Commands go through
 * script.cadence_command, so every account can use them.
 * No outside downloads: built on Home Assistant's own Lit, like the sheets.
 * Added 13 Dec 2026. Up to 1.9.0: the alternating top card, templates (Cadence 0.8.1+), music in the timeline (0.8.2+), `actions`,
 *   the gaps and the footer, Away mode (0.9.0+), and where the building stands on a day that runs only when occupied.
 * 1.10.0 to 1.13.0: panel_only and readonly, for station-cadence-tablet; the day's activity under each chapter (Cadence 0.10.0+), with Now in
 *   the middle; the box that says what was changed by hand.
 * 1.14.0: another storyline (Cadence 0.27.0+): `storyline`, with `name` and `controls`; or `storylines`, others beside the first:
 *   their chapters' starts in the first one's timeline, as thin rows or with a lane. Their commands name them, and are not sent while the
 *   script does not pass `storyline` on. A line says that another storyline was changed by hand, with a Resume of its own. Rows and line say "dry run" while that storyline is in one.
 *   What a day can hold since Cadence 0.23.0 is drawn, for any storyline: a chapter's own end, the default beneath the day (a
 *   quiet row where it takes over), a chapter that starts after midnight (before "Tomorrow", and from its own time once it runs),
 *   and a start by the sun that may come sooner by light.
 * 1.16.0: `show: track` for an entry of `storylines`: a thin line down the right of the first one's timeline, in the colours of what that
 *   storyline runs, a dot and a row for each start (never on a line with the first one's words), its name once above. No brace beside it.
 *   `hide_text`: words to leave out of names, for the first one, and for each entry of `storylines` its own. They are handed on to the pop-up.
 * 1.17.0: one switch, Cadence on or off, for each storyline (Cadence 0.31.0+): until it is switched on, or for the rest of today. The card says
 *   until when it is off, under the name of the storyline that is; nothing is called next, or counted down to, that comes before then, and
 *   beside the first one's timeline only such a start is marked as one that will not come.
 * 1.18.0: skip to the next chapter (Cadence 0.33.0+), or another still to come, over 5 min or now, and back. `skip` and `skip_fade`, for the
 *   first storyline and for each entry of `storylines`. On a wide screen a question stands in the middle.
 * 1.19.0: a skip to a chapter that has other music than what plays asks when it changes: when this song ends, or now (Cadence 0.34.0+). A line says
 *   when the music waits for a song to end, or is changing.
 * 1.20.0: one action button and its menu in place of the buttons, also on a wall tablet (a drop-down there). Switched off reads "paused", a hold
 *   "changed by hand". In the theme's blue, no longer green. The switch between storylines is a menu line, by `switch_storylines`.
 * 1.20.1: the template and Away sheets stand in the middle of a wide screen, as the questions do.
 * 1.21.0: "Change playlist" in the menu: another playlist or album for a chapter, searched for on Spotify (Cadence 0.35.0+ and SpotifyPlus). The
 *   search is a picker of its own for any card, `window.openCadenceMusicPicker`.
 */
(async () => {
  if (window.__stationCadenceView) return;
  window.__stationCadenceView = true;

  await Promise.race([
    customElements.whenDefined("ha-panel-lovelace"),
    customElements.whenDefined("hc-lovelace"),
  ]);
  const Base = Object.getPrototypeOf(
    customElements.get("ha-panel-lovelace") || customElements.get("hc-lovelace")
  );
  const html = Base.prototype.html;
  const css = Base.prototype.css;

  const VERSION = "1.21.0";
  const DEF = {
    entity: "sensor.cadence_status",
    script: "script.cadence_command",
    height: "calc(100dvh - 262px)",
    zonesTitle: "Light Zones",
  };
  const DEAD = ["unavailable", "unknown"];
  const RECENTRE_MS = 120000;     // back to Now this long after the user's last scroll of the timeline
  const PALETTE = ["#f2b24a", "#6fa8dc", "#93c47d", "#e06666", "#8e7cc3", "#f6b26b", "#76a5af", "#c27ba0"];

  const inApp = () => !!(window.externalApp || window.webkit?.messageHandlers?.externalBus);
  const haptic = (type = "light") => {
    const e = new Event("haptic", { bubbles: true, composed: true });
    e.detail = type;
    window.dispatchEvent(e);
    if (!inApp() && navigator.vibrate) {
      try { navigator.vibrate(["heavy", "warning", "failure"].includes(type) ? [18, 40, 18] : type === "selection" ? 5 : 10); } catch (err) { /* ignore */ }
    }
  };

  /* ---------- time (all in Home Assistant's zone, like cadence-card) ---------- */
  const tzOf = (hass) => hass?.config?.time_zone || undefined;
  /* one formatter per language and options (zone and hour cycle included): making one costs more than using it */
  const fmts = new Map();
  const dtf = (lang, o) => {
    const k = `${lang || ""}|${JSON.stringify(o)}`;
    let f = fmts.get(k);
    if (!f) fmts.set(k, (f = new Intl.DateTimeFormat(lang || [], o)));
    return f;
  };
  const fmtT = (hass, iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return "";
    try { return dtf(hass?.locale?.language, { hour: "numeric", minute: "2-digit", timeZone: tzOf(hass) }).format(d); }
    catch (e) { return String(iso).slice(11, 16); }
  };
  const fmtHHMM = (hass, hhmm) => {
    const m = String(hhmm || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return "";
    try { return dtf(hass?.locale?.language, { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, +m[1], +m[2])); }
    catch (e) { return `${m[1]}:${m[2]}`; }
  };
  const minOf = (iso) => {
    const m = String(iso || "").match(/T(\d{2}):(\d{2})/);
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const minLabel = (hass, min) => (min == null ? "" : fmtHHMM(hass, `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`));
  const nowParts = (hass, ms = Date.now()) => {
    const d = new Date(ms);
    try {
      const p = dtf("en-CA", {
        timeZone: tzOf(hass), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
      }).formatToParts(d);
      const g = (t) => p.find((x) => x.type === t)?.value;
      return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute"), sec: +g("second") };
    } catch (e) {
      return { date: d.toISOString().slice(0, 10), min: d.getHours() * 60 + d.getMinutes(), sec: d.getSeconds() };
    }
  };
  /* whole days ("YYYY-MM-DD", as away periods are): noon UTC stands for the day, so no zone can move it */
  const dayMs = (ymd) => {
    const m = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 12) : NaN;
  };
  const addDays = (ymd, n) => { const t = dayMs(ymd); return isNaN(t) ? "" : new Date(t + n * 86400000).toISOString().slice(0, 10); };
  const daysApart = (a, b) => Math.round((dayMs(b) - dayMs(a)) / 86400000);
  /* "Sat, Dec 27"; wd "long": "Saturday, Dec 27"; wd false: "Dec 27" */
  const fmtDay = (hass, ymd, wd = "short") => {
    const t = dayMs(ymd);
    if (isNaN(t)) return "";
    try { return dtf(hass?.locale?.language, { ...(wd ? { weekday: wd } : {}), month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(t)); }
    catch (e) { return String(ymd).slice(0, 10); }
  };
  const dur = (min) => {
    if (min == null || min < 0) return "";
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60), r = min % 60;
    return r ? `${h} h ${r} min` : `${h} h`;
  };
  const friendly = (hass, eid) => hass?.states?.[eid]?.attributes?.friendly_name || eid;
  const cap = (s) => { s = String(s ?? ""); return s && s[0].toUpperCase() + s.slice(1); };
  const len = (v) => (v == null || v === "" ? "0px" : typeof v === "number" ? `${v}px` : String(v));
  const tone = (c) => (!c ? "var(--primary-color)" : /^(#|rgb|hsl|var\()/.test(c) ? c : `var(--${c}-color)`);

  /* ---------- hide_text: words a card leaves out of names. This part is written alike in station-cadence-view.js, station-cadence-tablet.js
     and cadence-card.js: keep the three identical ---------- */
  const LETTER = /^[\p{L}\p{N}\p{M}]/u;   // (of any script: \b knows a to z alone)
  const lastChar = (s) => (s.codePointAt(s.length - 2) > 0xffff ? s.slice(-2) : s.slice(-1));
  // whether a word goes on there: the text before a place, and the text after it (Night's is one word)
  const wordBefore = (s) => LETTER.test(lastChar(s.replace(/['\u2019]$/, ""))), wordAfter = (s) => LETTER.test(s.replace(/^['\u2019]/, ""));
  const TAKEN = "\u0000";   // stands where something was taken out, until what is left is tidied
  // what stands between a name's words: spaces, commas, dashes, dots and their like
  const BETWEEN = "\\s,.:;|/_\\-\u00b7\u2022\u2010-\u2015\u3001\u3002\uff0c", OPENS = "([{\u3010\uff08", CLOSES = ")]}\u3011\uff09", QUOTES = "\"'\u2018\u2019\u201a\u201c\u201d\u201e\u00ab\u00bb\u2039\u203a";
  const EMPTY_PAIR = new RegExp(`[(\\[{\u3010\uff08][${BETWEEN}${TAKEN}&+]*${TAKEN}[${BETWEEN}${TAKEN}&+]*[)\\]}\u3011\uff09]|[${QUOTES}]${TAKEN}(?:[${BETWEEN}${TAKEN}]*${TAKEN})?[${QUOTES}]`, "g");
  // (an & or a + is one of them where it stands free: "Level A+" keeps its own)
  const GAP = new RegExp(`(?:[${BETWEEN}]|\\s[&+](?=[\\s${TAKEN}]))*${TAKEN}(?:[${BETWEEN}${TAKEN}]|[&+](?=[\\s${TAKEN}]|$))*`, "g");
  /* a name with holes in it, closed up: at an end nothing is left hanging, in the middle one separator stands, and no empty brackets or quotes */
  function closeUp(s) {
    for (let was = ""; was !== s;) { was = s; s = s.replace(EMPTY_PAIR, TAKEN); }
    return s.replace(GAP, (gap, at) => {
      const before = s[at - 1], after = s[at + gap.length];
      if (!before || !after || OPENS.includes(before) || CLOSES.includes(after) || "!?".includes(after)) return "";
      if ((gap[0] === TAKEN && QUOTES.includes(before)) || (gap.endsWith(TAKEN) && QUOTES.includes(after))) return "";
      const right = gap.slice(gap.lastIndexOf(TAKEN) + 1), keep = right || gap.slice(0, gap.indexOf(TAKEN)), mark = keep.trim();
      if (!mark) return /\s/.test(gap) ? " " : "";
      return `${/^\s/.test(keep) && !/^[,.:;]/.test(mark) ? " " : ""}${mark}${/\s$/.test(keep) ? " " : ""}`;
    }).replace(/\s{2,}/g, " ").trim();
  }
  /* one text of the setting as (name) => the name with a hole for each place it is found. Between slashes it is a pattern, and one that only
     begins with a slash is a pattern gone wrong (a list without quotes splits it at its comma); else it is found whole, in large or small
     letters, never inside a longer word */
  function takerOf(text, key) {
    if (text.trim().startsWith("/")) {
      const [, body, flags] = text.trim().match(/^\/([\s\S]+)\/([gimsuy]*)$/) || [];
      let re = null;
      try { re = body && new RegExp(body, `g${flags.replace("g", "")}`); } catch (err) { /* said below */ }
      if (!re) throw new Error(`${key} has a pattern that cannot be read: ${text.trim()}`);
      return (s) => s.replace(re, (found) => (found ? TAKEN : ""));
    }
    const plain = text.normalize("NFC").trim(), re = new RegExp(plain.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&").replace(/\s+/g, "\\s+"), "giu");
    const starts = LETTER.test(plain), ends = LETTER.test(lastChar(plain));
    return (s) => {
      let out = "", from = 0;
      re.lastIndex = 0;
      for (let f; (f = re.exec(s));) {
        const to = f.index + f[0].length;
        if ((starts && wordBefore(s.slice(0, f.index))) || (ends && wordAfter(s.slice(to)))) { re.lastIndex = f.index + (s.codePointAt(f.index) > 0xffff ? 2 : 1); continue; }
        out += s.slice(from, f.index) + TAKEN;
        from = to;
      }
      return out + s.slice(from);
    };
  }
  /* The setting, read: null when it leaves nothing out, else {raw: as given, key: to tell two apart, look(s): what is left of a name, "" when
     that is nothing, name(s): the same, but all of it when nothing would be left}. Throws, in words, on what cannot be read */
  function hiding(setting, key = '"hide_text"') {
    if (setting == null) return null;
    const list = Array.isArray(setting) ? setting : [setting], bad = list.findIndex((t) => typeof t !== "string");
    if (bad >= 0) throw new Error(`${key} is text, or a list of texts, not ${JSON.stringify(list[bad])}${/number|boolean/.test(typeof list[bad]) ? ": put it in quotes" : ""}`);
    const takers = list.filter((t) => t.trim()).map((t) => takerOf(t, key)), known = new Map();
    if (!takers.length) return null;
    const look = (s) => {
      if (typeof s !== "string" || !s) return s;
      if (!known.has(s)) {
        let left = s;
        for (const take of takers) { const cut = take(left.normalize("NFC")); if (cut.includes(TAKEN)) left = closeUp(cut); }
        if (known.size > 500) known.clear();
        known.set(s, left === s || /[\p{L}\p{N}\p{S}]/u.test(left) ? left : "");
      }
      return known.get(s);
    };
    return { raw: setting, key: JSON.stringify(setting), look, name: (s) => look(s) || s };
  }
  /* ---------- end of hide_text ---------- */
  /* A status with those words left out of its names: chapters', looks', and those of a look's scenes. Copies: Home Assistant's own objects stay
     as they are. A chapter always keeps a name; a look with nothing left is not there at all (`looks`: how many the chapter has), and a change
     between two that read the same is `unsaid`. Written alike in station-cadence-view.js and cadence-card.js */
  function shorter(a, hide) {
    if (!hide) return a;
    const { name, look } = hide, is = (x) => !!x && typeof x === "object", list = (l, f) => (Array.isArray(l) ? l.map((x) => (is(x) ? f(x) : x)) : l);
    const named = (x) => (is(x) ? { ...x, name: name(x.name) } : x);
    const looks = (l) => l.filter((v) => !is(v) || !v.label || look(v.label)).map((v) => (is(v) ? { ...v, label: look(v.label) } : v));
    const row = (x) => {
      const r = typeof x.held_by === "string" ? { ...x, held_by: name(x.held_by) } : x;   // (another chapter, by its name)
      if (!Array.isArray(r.variants)) return named(r);
      const variants = looks(r.variants), gone = r.variants.some((v) => v?.key === r.forced) && !variants.some((v) => v?.key === r.forced);
      return { ...named(r), variants, looks: r.variants.length, words: hide.key, ...(gone ? { forced: null } : {}) };
    };
    // a hold's reason names scenes in two ways: "The lights of <a look's scenes> were changed by hand" and "The scene <one> was pressed at a wall keypad"
    const reason = (s) => (typeof s === "string" ? s.replace(/^(The lights of )([\s\S]+)( were changed by hand)|^(The scene )([\s\S]+?)( was pressed )/, (all, a1, them, a2, b1, one, b2) => (them ? a1 + name(them) + a2 : b1 + name(one) + b2)) : s);
    const event = (e) => {
      if (e.type === "hold") return { ...e, reason: reason(e.reason) };
      if (e.type === "variant") { const from = look(e.from), to = look(e.to); return { ...e, from, to, unsaid: (from !== e.from || to !== e.to) && (from || "") === (to || "") }; }
      return /^(chapter|applied|chapter_hold_released)$/.test(e.type) ? { ...named(e), ...(e.variant ? { variant: look(e.variant) } : {}) } : e;
    };
    try {
      return { ...a, chapter: named(a.chapter), next: named(a.next), carry_over: named(a.carry_over), beneath: named(a.beneath),
        variant: is(a.variant) ? looks([a.variant])[0] || null : a.variant, timeline: list(a.timeline, row), after_midnight: list(a.after_midnight, row),
        scenes: Array.isArray(a.scenes) ? a.scenes.map(look).filter(Boolean) : a.scenes, hold: is(a.hold) ? { ...a.hold, reason: reason(a.hold.reason) } : a.hold, events: list(a.events, event),
        transition: is(a.transition) ? { ...a.transition, label: (a.transition.what === "variant" ? look : name)(a.transition.label) } : a.transition,
        tomorrow: is(a.tomorrow) ? { ...a.tomorrow, beneath: named(a.tomorrow.beneath), chapters: list(a.tomorrow.chapters, row) } : a.tomorrow };
    } catch (err) { return a; }   // a status that cannot be read through: its names as they are
  }
  /* What the cards on this page leave out of names, for a pop-up of cadence-card's: card -> {storyline ("" for the first): its hide_text, null
     when it has none}. `left`: what those said that have gone. Written alike in both files too */
  const hidden = window.__cadenceHideText || (window.__cadenceHideText = Object.assign(new Map(), { left: {} }));
  function sayHidden(card, words) {   // words null: the card has gone
    const had = hidden.get(card), said = (w) => (w && Object.values(w).some((x) => x != null) ? JSON.stringify(w) : "");   // (nothing but nulls is nothing said)
    hidden.delete(card);   // (the one that came last stands at the end)
    if (words) hidden.set(card, words);
    else if (had) Object.assign(hidden.left, had);
    if (said(had) !== said(words)) window.dispatchEvent(new Event("cadence-data"));   // an open pop-up reads it again
  }

  /* ---------- storylines: Cadence can run several days beside each other (0.27.0+). null is the first, which needs no naming ---------- */
  const statusOf = (sid) => (sid ? `sensor.cadence_${sid}_status` : DEF.entity);
  const oneOf = (key, v, words) => {
    if (v == null) return words[0];
    if (!words.includes(v)) throw new Error(`"${key}" is ${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}, not "${v}"`);
    return v;
  };
  /* one storyline as a config gives it, checked: {id, name, show, controls, hide}; name is null when it is not given, and hide not there */
  /* the button that starts the next chapter early: null without it, else over how many minutes it offers to fade (0: it does not) */
  const SKIP_FADE = 5;
  function skipOf({ skip, skip_fade }, of = "") {
    if (skip != null && typeof skip !== "boolean") throw new Error(`"skip"${of} is true or false, not "${skip}"`);
    const min = Number(skip_fade ?? SKIP_FADE);
    if (!(min >= 0 && min <= 120)) throw new Error(`"skip_fade"${of} is minutes, 0 to 120, not "${skip_fade}"`);
    return skip === false ? null : min;
  }
  function storyOf(key, { id, name, show, controls, hide_text, skip, skip_fade }) {
    const sid = String(id ?? "");
    if (!sid) throw new Error(`"${key}" does not say which storyline: give it as Cadence has it, such as "exterior"`);
    if (!/^[a-z0-9_]{1,32}$/.test(sid)) throw new Error(`"${key}" is small letters, digits and _, at most 32 of them, not "${sid}"`);
    if (sid === "main") throw new Error(`"${key}" is for the others: the first storyline is shown without being named`);
    const hide = hiding(hide_text, `"hide_text" of "${sid}"`);
    return { id: sid, name: name ? String(name) : null, show: oneOf("show", show, ["lines", "lane", "track", "none"]), controls: oneOf("controls", controls, ["full", "basic", "none"]), skip: skipOf({ skip, skip_fade }, ` of "${sid}"`), ...(hide ? { hide } : {}) };
  }
  /* The storylines beside the first that a config names: [{id, name, show, controls}]. With `storyline` that one alone, with the
     card's own `name` and `controls`; or the list in `storylines`. Throws, in words, on one that cannot be. */
  function STORY(config) {
    // (a key left blank in YAML is null; one emptied in an editor is undefined, and that is the first storyline's card again)
    if (config.storyline === null) throw new Error("storyline is empty: give the id, or take the line out");
    if (config.storyline != null && config.storylines != null) throw new Error('give "storyline" for one alone, or "storylines" for others beside the first, not both');
    if (config.storyline != null) return [storyOf("storyline", { ...config, id: config.storyline, hide_text: undefined })];
    if (config.storylines == null) return [];
    if (!Array.isArray(config.storylines)) throw new Error('"storylines" is a list: one "- id: ..." for each');
    const list = config.storylines.map((s) => storyOf("storylines", s && typeof s === "object" ? s : {}));
    const twice = list.find((s, i) => list.some((o, j) => j < i && o.id === s.id));
    if (twice) throw new Error(`"storylines" names "${twice.id}" twice`);
    return list;
  }
  /* the storyline an entity is the status of, by its name: null for the first, undefined for any other name */
  function sidOf(entity) {
    if (entity === DEF.entity) return null;
    const sid = String(entity || "").match(/^sensor\.cadence_([a-z0-9_]{1,32})_status$/)?.[1];
    return sid === "main" ? null : sid;
  }

  /* ---------- the model (same shape as cadence-card) ---------- */
  const isDefault = (id) => String(id ?? "").startsWith("default:");   // the chapter that runs beneath the day, while no other does
  function norm(state, a) {
    const rows = (list, from) => list.filter((r) => r && r.enabled !== false)
      .map((r, i) => ({ ...r, color: r.color || PALETTE[(from + i) % PALETTE.length], variants: r.variants || [] }));
    const tl = rows(a.timeline || [], 0);
    return {
      state, date: a.date, dry_run: !!a.dry_run,
      paused: a.paused || null,   // only while Cadence is paused (switched off): {since, until}; until null: until someone resumes it
      template: a.template,
      chapter: a.chapter || null, variant: a.variant || null, next: a.next || null,
      hold: a.hold || { active: false }, carry_over: a.carry_over || null,
      sunrise: a.sunrise, sunset: a.sunset, timeline: tl,
      // Cadence 0.8.1+: template picker and command results (absent on older versions)
      templates: Array.isArray(a.templates) ? a.templates : null, template_id: a.template_id ?? null,
      template_kind: a.template_kind || null, template_reason: a.template_reason || null,
      day_detached: !!a.day_detached, last_command: a.last_command || null,
      // Cadence 0.9.0+: Away mode (absent on older versions: then there is no Away UI anywhere)
      away: a.away && typeof a.away === "object" ? a.away : undefined,
      // run only when occupied: where the building stands (null on other days)
      presence: a.presence && typeof a.presence === "object" ? a.presence : null,
      // Cadence 0.10.0+: today's journal and tomorrow (absent on older versions: no event rows)
      events: Array.isArray(a.events) ? a.events.filter((e) => e && e.type && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(e.t) && !isNaN(Date.parse(e.t))) : null,
      events_dropped: +a.events_dropped || 0,
      tomorrow: a.tomorrow && typeof a.tomorrow === "object" ? a.tomorrow : null,
      transition: a.transition && typeof a.transition === "object" ? a.transition : null,
      music_change: a.music_change || null,
      // Cadence 0.23.0+: the default beneath the day {id, name, color}; 0.24.0+: tonight's chapters that start after midnight.
      // Both only on a day that has them
      beneath: a.beneath?.name ? a.beneath : null,
      after: rows(Array.isArray(a.after_midnight) ? a.after_midnight : [], tl.length),
    };
  }
  /* the same status as a Cadence older than 0.10.0 would give it: what the timeline falls back to */
  const older = (m) => ({ ...m, events: null, tomorrow: null, beneath: null, after: [], carry_over: m.carry_over && { ...m.carry_over, since: null }, next: isDefault(m.next?.id) ? null : m.next,
    timeline: m.timeline.map(({ end, end_pending, light_from, ...r }) => r) });
  /* off, hold, idle or running: the status entity's own word; one it does not know is running. Written alike in cadence-card.js and
     station-cadence-tablet.js */
  const stateOf = (m) => (!m || m.state === "off" || m.paused ? "off" : m.state === "hold" || m.state === "idle" ? m.state : "running");
  /* whether it stands as the switch was asked for: on, off (until someone resumes it) or off_today. As in cadence-card.js */
  const isSwitched = (m, mode) => !!m && (stateOf(m) !== "off" ? "on" : m.paused?.until ? "off_today" : "off") === mode;
  /* how it is paused: "paused", or "paused until 6:46 AM" when it resumes by itself */
  const offText = (hass, m) => `paused${m.paused?.until ? ` until ${fmtT(hass, m.paused.until)}` : ""}`;
  const switchText = (hass, m) => `Cadence is ${stateOf(m) === "off" ? offText(hass, m) : "running"}`;
  const SILENT = "Cadence did not answer";
  /* What is said of a command once it is answered. The card's own sentence (`own`: {stands(m), says(m)}) when Cadence has taken it and the state
     stands as it asked; else Cadence's own words. Written alike in cadence-card.js and station-cadence-tablet.js */
  const saying = (res, m, own) => (res.ok && own?.stands(m) ? own.says(m) : res.message) || (res.ok ? "Done" : "Cadence refused that");
  const switching = (hass, mode) => ({ stands: (m) => isSwitched(m, mode), says: (m) => switchText(hass, m) });
  /* the same in short, under a title. The name of a storyline or a place does not say who is paused, so the text does: "Cadence paused until
     6:46 AM"; under "Cadence" it is "Paused until 6:46 AM" */
  const offUnder = (title, hass, m) => (title === "Cadence" ? cap(offText(hass, m)) : `Cadence ${offText(hass, m)}`);
  /* a time in minutes since the midnight of the status's day */
  const minIn = (m, iso) => { const t = minOf(iso); return t == null ? null : daysApart(m.date, String(iso).slice(0, 10)) * 1440 + t; };
  /* until when it is paused, in those minutes: null while it runs, Infinity when someone has to resume it. offBy: whether
     it still is at that minute, so that nothing starts or ends there; `min` null: nobody can say when. As in cadence-card.js */
  const offTo = (m) => (stateOf(m) !== "off" ? null : m.paused?.until ? minIn(m, m.paused.until) : Infinity);
  const offBy = (off, min) => off != null && (min == null || min < off);
  const STATE_COLOR = { running: "var(--cad-on)", hold: "var(--cad-hold)", off: "var(--cad-off)", idle: "var(--cad-idle)" };
  const STATE_ICON = { running: "mdi:robot-outline", hold: "mdi:hand-back-left-outline", off: "mdi:robot-off-outline", idle: "mdi:robot-confused-outline" };
  const KIND = {
    clock: ["mdi:clock-outline", "at a set time"], sun: ["mdi:weather-sunset", "with the sun"], motion: ["mdi:motion-sensor", "on motion"],
    asleep: ["mdi:sleep", "when the building is asleep"], sensor: ["mdi:radar", "on a sensor"],
  };

  /* The hold box (newer versions of Cadence send hold.since and hold.timed; an older one leaves them out, and a missing timed reads as false) */
  // ": holding until 13:15", " — holding until …", a bare "holding until 13:15" or one on a line of its own: the box's own line says when
  const HOLD_TAIL = /(?:^|\s*[:;,.\u2014\u2013-]+|\s*\n)\s*holding until\b[\s\S]*$/i;
  const holdWhat = (hold) => cap((typeof hold?.reason === "string" ? hold.reason.replace(HOLD_TAIL, "").trim() : "") || "The lights were changed by hand");
  /* When the hold lets go, in ms (null with nothing to count to): its end; the next chapter's time when it holds until then;
     and for a timed hold with a next chapter (not waiting) at or before its end, that chapter's time. Kept identical in
     station-cadence-tablet.js and cadence-card.js. */
  function holdEnd(m) {
    const h = m.hold || {}, nx = m.next;
    const until = h.until ? Date.parse(h.until) : NaN, nxAt = nx && !nx.pending && nx.at ? Date.parse(nx.at) : NaN;
    if (!isNaN(until)) return h.timed && !isNaN(nxAt) && nxAt <= until ? nxAt : until;
    return !h.timed && !isNaN(nxAt) ? nxAt : null;
  }
  function holdLeft(m, now = Date.now()) {
    const at = holdEnd(m);
    return at == null ? null : at - now;
  }
  const holdSpan = (left) => (left < 60000 ? "under a minute" : dur(Math.floor(left / 60000)));   // the words for a time left, wherever it shows
  const holdIn = (left) => (left <= 0 ? "any moment" : `in ${holdSpan(left)}`);
  /* the short form: "By hand · 32 min left" (the strip, the tiles; the tablet toggle says the same), "Changed by hand" with nothing to count to */
  function holdShort(m, now = Date.now()) {
    const left = holdLeft(m, now);
    return left == null ? "Changed by hand" : `By hand · ${holdSpan(left)} left`;
  }
  function holdLine(hass, m) {
    const since = fmtT(hass, m.hold?.since), left = holdLeft(m), go = left == null ? "" : `carries on ${holdIn(left)}`;
    return since ? `Since ${since}${go ? ` · ${go}` : ""}` : go ? cap(go) : "Cadence leaves it as it is";
  }
  function holdThen(hass, m) {
    const h = m.hold || {}, nx = m.next;
    if (nx && !nx.name) return "";
    const until = h.until ? Date.parse(h.until) : NaN, nxAt = nx?.at ? Date.parse(nx.at) : NaN;
    const starts = () => {
      const at = fmtT(hass, nx.at);
      return nx.pending ? `Then ${nx.name} starts when it is ready${at ? `, ${at} at the earliest` : ""}` : `Then ${nx.name} starts${at ? ` at ${at}` : ""}`;
    };
    if (h.timed) return nx && !nx.pending && !isNaN(nxAt) && !isNaN(until) && nxAt <= until ? starts() : m.chapter?.name ? `Then fades back to ${m.chapter.name}` : "";
    // not timed: it ends at the next chapter or at this chapter's own end, whichever comes first
    if (!isNaN(until) && (!nx || (!isNaN(nxAt) && until < nxAt - 60000))) return m.chapter?.name ? `Then ${m.chapter.name} ends at ${fmtT(hass, h.until)}` : "";
    return nx ? starts() : "";
  }
  const nextShort = (hass, m) => (m.next ? `next ${m.next.name}${m.next.at && !m.next.pending ? ` ${fmtT(hass, m.next.at)}` : ""}` : "");

  /* ---------- Away mode: the same words wherever it shows ---------- */
  const AWAY_ICON = "mdi:home-export-outline";
  const AWAY_STATE_ICON = { away: AWAY_ICON, visit: "mdi:walk", returning: "mdi:transition" };
  const awayOf = (m) => (m && m.away && typeof m.away === "object" ? m.away : null);
  const awayPeriods = (a) => (Array.isArray(a?.periods) ? a.periods.filter((p) => p && p.start && p.end) : []);
  const awayNext = (a) => awayPeriods(a).find((p) => !p.current) || null;   // soonest first: the next one queued
  const awayEnd = (a) => a.period?.end || awayPeriods(a).find((p) => p.current)?.end || "";
  const spanText = (hass, p) => (p.start === p.end ? fmtDay(hass, p.start) : `${fmtDay(hass, p.start)} to ${fmtDay(hass, p.end)}`);
  const awayFrom = (hass, p) => (p.start === p.end ? `Away on ${fmtDay(hass, p.start)}` : `Away from ${spanText(hass, p)}`);
  const awayUntil = (hass, a, wd) => (awayEnd(a) ? `Away until ${fmtDay(hass, awayEnd(a), wd)}` : "Away");
  function awayLine(hass, a) {
    if (a.state === "visit") {
      if (a.sensor_down) return "Sensors unavailable · staying as it is";
      if (a.sensor_active) return `Someone is here${a.normal_template ? ` · ${a.normal_template}` : ""}`;
      return `Someone was here${a.back_at ? ` · away lights at ${fmtT(hass, a.back_at)}` : ""}`;
    }
    if (a.state === "returning") {
      const left = a.fade_ends_at ? Math.ceil((Date.parse(a.fade_ends_at) - Date.now()) / 60000) : 0;
      return `Going back to away lights${left >= 1 ? ` · ${left} min left` : ""}`;
    }
    return "Away lights on";
  }
  /* Run only when occupied: [icon, where the building stands], or null on other days */
  function presOf(hass, m) {
    const p = m?.presence;
    if (!p || !p.state) return null;
    if (p.state === "empty") return ["mdi:lightbulb-off-outline", `Empty · lights off since ${fmtT(hass, p.since)}`];
    if (p.state === "fading_off") {
      const left = p.fade_ends_at ? Math.ceil((Date.parse(p.fade_ends_at) - Date.now()) / 60000) : 0;
      return ["mdi:transition", `Nobody here · lights fading off${left >= 1 ? ` · ${left} min left` : ""}`];
    }
    if (p.sensor_down) return ["mdi:alert-circle-outline", "Sensors unavailable · lights stay as they are"];
    if (p.active) return ["mdi:account-check-outline", p.kept_awake_by ? `In use · kept awake by ${p.kept_awake_by}` : "In use · someone is here"];
    return ["mdi:timer-sand", p.off_at ? `Quiet · lights fade off at ${fmtT(hass, p.off_at)}` : "In use"];
  }
  /* Today's events (Cadence 0.10.0+): type -> [icon, (hass, e) => [lead, rest]] */
  const BAND_WORDS = { lit: ["Lights on"], hold: ["Changed by hand"], fading: ["Fading off"], empty: ["Empty", "lights off"], off: ["Nothing scheduled"], away: ["Away lights on"] };
  const RELEASED = { resume: "resumed", chapter: "new chapter", timeout: "time up", away: "away mode", template: "new template", in_use: "someone came in", empty: "building empty" };
  const AWAY_WORDS = { started: ["Away", "away lights on"], visit: ["Someone came in"], returning: ["Going back", "to the away lights"], ended: ["Away ended"] };
  const EVENT = {
    state: ["mdi:information-outline", (h, e) => BAND_WORDS[e.band] || ["State"]],
    lights_on: ["mdi:motion-sensor", (h, e) => (e.by_hand ? ["By hand", "lights on", "mdi:hand-back-left-outline"] : e.cause ? ["Motion", `${e.cause}, lights on`] : ["Lights on"])],
    fading_off: ["mdi:transition", (h, e) => [e.quiet != null ? `Quiet ${e.quiet} min` : "Nobody here", "fading off"]],
    empty: ["mdi:lightbulb-off-outline", (h, e) => (e.by_hand ? ["Off by hand", "lights off"] : ["Empty", e.quiet != null ? `lights off after ${e.quiet} quiet min` : "lights off"])],
    hold: ["mdi:hand-back-left-outline", (h, e) => { const u = fmtT(h, e.until); return [!e.reason || /by hand/i.test(e.reason) ? "Changed by hand" : cap(String(e.reason).replace(HOLD_TAIL, "").trim()) || "Changed by hand", u ? `until ${u}` : ""]; }],
    hold_released: ["mdi:play-circle-outline", (h, e) => ["Hold released", RELEASED[e.why]]],
    variant: ["mdi:swap-horizontal", (h, e) => [e.to ? (e.from ? `${e.from} to ${e.to}` : e.to) : "Variant changed"]],
    chapter_hold_released: ["mdi:lock-open-outline", (h, e) => [`${e.name || "Chapter"} released`, { sensor_cleared: "sensor cleared", hard_end: "reached its end" }[e.why]]],
    applied: ["mdi:check-circle-outline", (h, e) => ["Applied", [e.name, e.variant].filter(Boolean).join(" · ")]],
    template: ["mdi:calendar-sync-outline", (h, e) => ["Template changed", `${e.name || ""}${e.when === "next_chapter" ? " from the next chapter" : ""}`.trim()]],
    pause: ["mdi:robot-outline", (h, e) => (e.off ? ["Cadence paused", "", "mdi:robot-off-outline"] : ["Cadence resumed"])],
    music_failed: ["mdi:music-note-off-outline", (h, e, zone) => ["Music did not start", [e.label || (e.entity_id && zone(e.entity_id)), e.error && musicError(e.error)].filter(Boolean).join(": ")]],
    away: [AWAY_ICON, (h, e) => { const [lead, rest] = AWAY_WORDS[e.what] || ["Away"]; return [lead, rest || e.cause]; }],
    sensor: ["mdi:radar", (h, e) => [e.down ? "Sensors unavailable" : "Sensors back", e.which === "away" ? "away mode" : "presence"]],
  };
  const evWords = (hass, e, zone = (id) => friendly(hass, id)) => {
    const [icon, fn] = Object.prototype.hasOwnProperty.call(EVENT, e.type) ? EVENT[e.type] : ["mdi:circle-small", () => [cap(String(e.type).replace(/_/g, " "))]];
    const [lead, rest, own] = fn(hass, e, zone);
    return [own || icon, lead, rest || ""];
  };
  const BY = { motion: "on motion", asleep: "once asleep", "hard start": "hard start", light: "by light", hand: "started early" };
  /* what the Away button says to a screen reader */
  function awayHint(hass, a) {
    if (a.active) return `${awayUntil(hass, a)} · ${awayLine(hass, a)}`;
    const q = awayNext(a);
    if (q) return awayFrom(hass, q);
    return a.configured ? "Off" : "Not set up";
  }
  /* who: the storyline's name, "" on a card that knows the first alone. Away is the whole site's: ending it from one ends it for all */
  const endAwayOpts = (a, who) => ({
    icon: "mdi:home-import-outline", tone: "var(--cad-away)", title: "End away mode now?",
    text: `${who ? `Away mode stops for the whole site, and ${who}` : "The building"} goes back to its normal days${a.normal_template ? `: today is ${a.normal_template}` : ""}. Away times still to come stay in the list.`,
    go: "End away",
  });

  const waitsFor = (c) => !!c.latest || /^(motion|asleep|sensor)$/.test(c.kind);   // a chapter that waits has no time of its own
  /* today's chapters still to come, after the last one started: those that Cadence starts early. Alike in cadence-card.js */
  const laterOf = (m, nowMs = Date.now()) => m.timeline.slice(m.timeline.reduce((n, r, i) => (r.start && Date.parse(r.start) <= nowMs ? i + 1 : n), 0));

  /* what a change of music under way says (Cadence 0.34.0+), and the question when what plays is to change. Written alike in cadence-card.js */
  const musicText = (m) => ({ waiting: "Music changes after this song", changing: "Music is changing" })[m.music_change?.state] || "";
  const MUSIC_WHEN = { icon: "mdi:music-note-outline", title: "Change the music when?", text: "Music is playing now. The lights change either way." };
  const MUSIC_WAYS = [["When this song ends", "after_song"], ["Now", "now"]];

  /* the running chapter's row when somebody started it early; isEarly: its own time is still to come, so there is a schedule to go back to */
  const byHand = (m) => (m.chapter?.by === "hand" && m.timeline.find((r) => r.id === m.chapter.id)) || null;
  const isEarly = (r) => !!r && (waitsFor(r) || Date.parse(r.nominal) > Date.now());

  /* What the rows of a day are worked out on. at(iso): minutes since the day's midnight; until: the clock in them, now: the same,
     null while Home Assistant's date is not the status's */
  function dayOf(hass, m, nowMs) {
    const np = nowParts(hass, nowMs);
    const until = daysApart(m.date, np.date) * 1440 + np.min + np.sec / 60, now = np.date === m.date ? until : null;
    const at = (iso) => {
      const p = String(iso || "").match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
      return p ? daysApart(m.date, p[1]) * 1440 + +p[2] * 60 + +p[3] + (+p[4] || 0) / 60 : null;
    };
    const first = m.events?.length ? at(m.events[0].t) : Infinity;
    // what the journal has, or would have: a start by the plan at this time is not drawn
    const gone = (a) => m.events && a < until - 2 && !(a < first);
    // a heading whose start the status gives; one that waits and could have come already stands just ahead of now
    const place = (r, k = "ch") => {
      const a = at(r.start || r.nominal);
      if (a == null) return null;
      const waits = r.pending && now != null && a <= now;
      const x = waits ? Math.min(1439, Math.max(Math.floor(now) + 1, at(r.latest) ?? 0)) : a;
      const t = !waits ? r.start || r.nominal : at(r.latest) >= x ? r.latest : new Date((Math.floor(nowMs / 60000) + 1) * 60000).toISOString();
      return { k, r, t, x, from: a, fromPlan: true };
    };
    const endOf = (h) => { const e = h.k === "dfl" ? null : at(h.r.end); return e > h.x ? e : null; };   // a chapter's own end
    // tomorrow's chapters
    const tomorrow = (Array.isArray(m.tomorrow?.chapters) ? m.tomorrow.chapters : []).filter((c) => c && at(c.nominal) != null && !isNaN(Date.parse(c.nominal)))
      .map((c) => ({ c, ms: Date.parse(c.nominal), a: Math.floor(at(c.nominal)), waits: waitsFor(c) })).sort((p, q) => p.ms - q.ms);
    return { m, nowMs, now, until, at, gone, place, endOf, tomorrow };
  }
  /* The night (Cadence 0.24.0+), which a day's status tells in pieces. runs: last night's last chapter is the one running, and `ends`
     when it does, if that is known and is not just where a chapter of today starts. look(id): a chapter's looks and colour, from
     tonight's row of the same id, none of its times. rows: tonight's chapters after midnight that tomorrow's first, at `bound`, lets run. */
  function nightOf({ m, until, at, place, tomorrow }) {
    const co = m.carry_over, runs = !!co && !!m.chapter && co.chapter_id === m.chapter.id && (co.until == null || at(co.until) > until - 2);
    const waits = isDefault(m.next?.id) && m.next.pending;   // for an end nobody can say, the default after it
    const ends = runs && !waits && !m.timeline.some((r) => r.start && at(r.start) === at(co.until)) ? co.until : null;
    const look = (id) => { const { start, nominal, latest, end, end_pending, light_from, pending, day, ...r } = m.after.find((x) => x.id === id) || {}; return r; };
    const bound = Math.min(...tomorrow.filter((x) => !x.waits).map((x) => at(x.c.nominal)));
    const rows = m.after.map((r) => place(r)).filter((h) => h && h.x >= 1440 && h.x < bound && !(m.tomorrow && !tomorrow.length && !h.r.end && !h.r.end_pending));
    return { co, runs, ends, look, bound, rows };
  }
  /* The default beneath the day (Cadence 0.23.0+): where a chapter ends and none starts it takes over, a heading there, unless one is
     drawn already. Adds them to the headings hs and gives them back */
  function fillDefault({ place, endOf, gone }, beneath, hs) {
    const added = [];
    if (beneath) for (let i = hs.length - 1; i >= 0; i--) {
      const e = endOf(hs[i]), n = hs[i + 1];
      if (e == null || n?.k === "dfl" || e >= (n ? n.from : 1440) || gone(e)) continue;
      const h = place({ variants: [], ...beneath, start: hs[i].r.end }, "dfl");
      added.push(h);
      hs.splice(i + 1, 0, h);
    }
    return added;
  }
  /* What the status says beside its rows, and no event does: the default runs, or last night's chapter; and what `next` names, when it is
     on no list (last night's still to come, or the default) */
  function saidOf({ m, now, at, place }, night, beneath, unlogged, listed, isNext) {
    const said = [], nx = m.next, { co, look, runs } = night;
    if (now == null) return said;
    const say = (k, r) => { const h = place({ variants: [], kind: "clock", latest: null, pending: false, ...r }, k); if (h && h.x >= 0 && h.x < 1440) said.push(h); };
    if (unlogged && isDefault(m.chapter.id)) say("dfl", m.chapter);
    else if (unlogged && runs && co.since) say("ch", { ...look(co.chapter_id), id: co.chapter_id, name: co.name, ...(co.color ? { color: co.color } : {}), start: co.since, end: night.ends });
    if (!nx?.name || at(nx.at) == null || !(nx.pending || at(nx.at) > now)) return said;
    // (loose: nobody says when it ends. Cadence 0.28.0 gives `next` no end; one that does is taken at its word)
    const r = { id: nx.id, name: nx.name, nominal: nx.at, start: nx.pending ? null : nx.at, pending: !!nx.pending, ...(nx.end ? { end: nx.end } : {}) };
    if (isDefault(nx.id)) say("dfl", { ...(beneath?.id === nx.id ? beneath : {}), ...r });
    else if ((!m.chapter || isDefault(m.chapter.id) || runs) && !listed.some((h) => h.k === "ch" && isNext(h.r))) say("ch", { ...look(nx.id), ...r, loose: !nx.end });
    return said;
  }
  /* Tomorrow's rows, after today's (out, with its headings hs): the divider, its chapters, and its default: from midnight when nothing,
     or another default, runs then, and where a chapter ends and none starts */
  function tomorrowOf({ m, nowMs, until, at, endOf, tomorrow }, hs, out) {
    const tm = m.tomorrow, rows = [];
    const days = daysApart(m.date, tm.date), midnight = Math.round((nowMs + ((isNaN(days) ? 1 : days) * 1440 - until) * 60000) / 60000) * 60000;
    const dayT = Math.max(Math.min(midnight, tomorrow[0]?.ms ?? Infinity), ...out.map((x) => Date.parse(x.t) || 0));
    const inOrder = (iso) => (Date.parse(iso) < dayT ? new Date(dayT).toISOString() : iso);
    rows.push({ k: "day", t: new Date(dayT).toISOString(), band: "ahead", date: tm.date, template: tm.away || tm.template_kind === "away" ? "Away" : tm.template, pending: !!tm.pending });
    const under = tm.beneath?.name ? { ...tm.beneath, id: `default:${tm.beneath.id}` } : null;
    const takesOver = (iso) => { const a = Math.floor(at(iso)); if (under) rows.push({ k: "dfl", tmr: true, t: inOrder(iso), band: "ahead", r: { ...under, start: iso, pending: false }, a, from: a }); };
    const last = hs[hs.length - 1], lastStop = last ? endOf(last) : null, firstAt = tomorrow.length ? tomorrow[0].a : 2880;
    // what runs at midnight: a default's id, null for nothing, undefined for a chapter
    const atMidnight = !last ? (m.chapter && !isDefault(m.chapter.id) ? undefined : m.chapter?.id ?? null)
      : last.k === "dfl" ? last.r.id : (lastStop != null && lastStop < 1440) || !tomorrow.length ? null : undefined;
    if (lastStop >= 1440 && lastStop < firstAt) takesOver(last.r.end);
    else if (under && atMidnight !== undefined && atMidnight !== under.id && firstAt > 1440) takesOver(new Date(midnight).toISOString());
    tomorrow.forEach(({ c, a, waits }, i) => {
      const n = tomorrow[i + 1]?.a, e = at(c.end), own = e > a && e < (n ?? Infinity) ? e : null;
      const r = { ...c, color: c.color || PALETTE[i % PALETTE.length], variants: [], start: null, pending: waits, latest: waits ? c.latest || null : null };
      // its last one runs to midnight, but on a day with chapters after midnight nobody has said yet until when
      const b = own != null ? Math.floor(own) : n ?? (m.after.length ? null : (Math.floor(a / 1440) + 1) * 1440);
      rows.push({ k: "tch", t: inOrder(c.nominal), band: "ahead", r, a, from: a, b, open: own == null && !!c.end_pending });
      if (own != null && own < 2880) takesOver(c.end);
    });
    return rows;
  }

  /* Today's timeline as rows in time order: [{k, t, x, band, ...}]. x: minutes since today's midnight.
     k: "ch" chapter heading {r, a, b, cur, past, next, from, end, open, fromPlan}, "dfl" the default beneath, where it takes
     over (the same fields), "ev" event {e}, "sun" {which}, "now",
     then from m.tomorrow: "day" divider {date, template, pending}, "tch" tomorrow's chapter {r, a, b, from, open}, "dfl" {r, tmr}.
     band: lit | hold | fading | empty | off | away, and "ahead" for every row after now and every tomorrow row.
     Headings up to now come from `chapter` events. A published row gives way to a `chapter` event with its id from
     2 min before its start on, and once it started over 2 min ago is drawn only when it started before the day's
     first event, when it is the running chapter and the day's latest `chapter` event is another's, or when Cadence publishes
     no events (then the band is lit up to now).
     A chapter that waits on a condition (asleep, motion, a sensor) has no start yet. Once its earliest time
     (`from`) has passed it sits ahead of now: at its latest start when Cadence says one (0.9.1+), else just
     after now. The heading before it gets `end` {by, min, name}: it ends by then, not at a set time.
     A chapter with an end of its own (0.23.0+) runs to that when it comes before the next heading. `b` is null where nobody can
     say when it ends; `open` marks one whose end waits on a condition with no word of when; `stop` is its end where nothing follows it.
     The default (`beneath`) is a heading of its own: from its `chapter` event, else from the status's own word that it runs or is
     next, else where a chapter's end leaves a gap. Tonight's chapters after midnight (0.24.0+) follow today's, when tomorrow's
     first chapter lets them run. Last night's is on no list: it comes from its event, or `carry_over.since`; one of last night
     still to come only from `next`, so its length is not known. */
  function rowsOf(hass, m, nowMs = Date.now()) {
    const day = dayOf(hass, m, nowMs), night = nightOf(day), { now, until, at, gone, place, endOf } = day, evs = m.events, nx = m.next;
    const begun = (r, a) => evs.some((e) => e.type === "chapter" && e.id === r.id && at(e.t) >= a - 2);
    const lastCh = evs?.filter((e) => e.type === "chapter").pop();
    const unlogged = m.chapter && lastCh?.id !== m.chapter.id;
    const plan = m.timeline.map((r) => {
      const a = at(r.start || r.nominal);
      if (a == null || (evs && !r.pending && (begun(r, a) || (gone(a) && !(unlogged && m.chapter.id === r.id))))) return null;
      return place(r);
    }).filter(Boolean);
    const byId = new Map(m.timeline.map((r) => [r.id, r]));
    const journal = (evs || []).map((e) => {
      const x = Math.min(at(e.t) ?? until, until);
      if (e.type !== "chapter") return { k: "ev", e, t: e.t, x };
      const p = byId.get(e.id) || night.look(e.id), own = night.runs && e === lastCh && !unlogged ? { end: night.ends, end_pending: false } : {};
      return { k: isDefault(e.id) ? "dfl" : "ch", e, t: e.t, x, from: x, r: { variants: [], kind: "clock", ...p, id: e.id, name: e.name || p?.name || "", color: e.color || p?.color || (isDefault(e.id) ? null : PALETTE[0]), start: e.t, pending: false, latest: null, by: e.by, ...own } };
    });
    const beneath = m.beneath && { id: `default:${m.beneath.id}`, name: m.beneath.name, color: m.beneath.color || null };
    // the row that `next` names: by its id, and by its time too where last night's and tonight's can carry the same one
    const nights = m.after.length > 0 || !!night.co?.since || !!m.beneath;
    const isNext = (r) => !!nx && nx.id === r.id && !(nights && Math.abs(Date.parse(nx.at) - Date.parse(r.start || r.nominal)) > 43200000);
    const said = saidOf(day, night, beneath, unlogged, [...plan, ...journal], isNext);
    const hs = [...said, ...plan, ...night.rows, ...journal].filter((x) => x.k !== "ev").sort((p, q) => p.x - q.x)
      .filter((h, i, all) => !h.fromPlan || !all[i + 1] || all[i + 1].x > h.x);
    said.push(...fillDefault(day, beneath, hs));
    let ci = -1;
    if (m.chapter && now != null) hs.forEach((h, i) => { if (h.x <= now) ci = i; });
    hs.forEach((h, i) => {
      const n = hs[i + 1], own = endOf(h);
      let b = n ? Math.floor(n.x) : h.x < 1440 ? 1440 : isFinite(night.bound) ? Math.floor(night.bound) : null;
      let end = n?.r.pending ? { by: n.r.latest || null, min: at(n.r.latest), name: n.r.name } : null;
      if (own != null && end && n.from < own) { if (end.min == null || own < end.min) end = { by: h.r.end, min: own, name: n.r.name }; }
      else if (own != null && (end || !n || own < n.x)) { b = Math.floor(own); end = null; }
      Object.assign(h, { a: Math.floor(h.x), b: h.r.loose ? null : b, stop: own != null && !(n && n.x <= own) ? own : null, cur: i === ci, end, open: own == null && !!h.r.end_pending && n?.k !== "dfl" });
      h.past = !h.cur && now != null && h.b != null && h.b <= now && !h.r.pending;
      h.next = h.k === "ch" && !h.cur && !h.past && isNext(h.r);
    });
    const kept = new Set(hs), from = ci >= 0 ? hs[ci].x : now ?? 0;
    const suns = [["sunrise", m.sunrise], ["sunset", m.sunset]].map(([which, t]) => ({ k: "sun", which, t, x: at(t) }))
      .filter((s) => s.x != null && s.x >= Math.max(0, from) && s.x < 1440);
    const items = [...said, ...plan, ...night.rows, ...journal, ...suns].filter((x) => (x.k !== "ch" && x.k !== "dfl") || kept.has(x)).sort((p, q) => p.x - q.x);
    if (now != null) {
      let i = items.findIndex((x) => x.x > now);
      if (i < 0) i = items.length;
      items.splice(i, 0, { k: "now", t: new Date(Math.max(nowMs, ...items.slice(0, i).map((x) => Date.parse(x.t) || 0))).toISOString(), x: now });
    }
    const out = [];
    let band = evs ? null : "lit", prev = null, seenState = false, ahead = false;
    for (const x of items) {
      if (x.e) {
        const shown = !x.e.unsaid && (x.e.type !== "state" || (seenState && x.e.band !== prev));
        if (x.e.type === "state") seenState = true;
        if (/^(lit|hold|fading|empty|off|away)$/.test(x.e.band)) band = x.e.band;
        if (!shown) continue;
      }
      x.band = ahead ? "ahead" : band || "lit";
      if (x.k === "now") ahead = true;
      prev = x.band;
      out.push(x);
    }
    return m.tomorrow ? out.concat(tomorrowOf(day, hs, out)) : out;
  }
  /* the fade running now (Cadence 0.10.0+): {done 0..1, left ms}, or null */
  function transOf(m, nowMs = Date.now()) {
    const a = Date.parse(m?.transition?.since), b = Date.parse(m?.transition?.until);
    return a < b && a <= nowMs && nowMs < b ? { done: (nowMs - a) / (b - a), left: b - nowMs } : null;
  }
  /* when a heading starts, as its row says it: "5:33 PM", "~6:13 PM" while it waits, then "~7:00 PM" (its latest) or "any time" */
  const startOf = (hass, { r, a, from }) => (r.start ? fmtT(hass, r.start) : from !== a ? (r.latest ? `~${fmtT(hass, r.latest)}` : "any time") : `${r.pending ? "~" : ""}${minLabel(hass, a)}`);
  /* a heading of today's or tonight's: a chapter, or the default */
  const isHead = (x) => (x.k === "ch" || x.k === "dfl") && !x.tmr;
  /* A storyline's headings as another's timeline shows them: what it starts today and tonight, in order, and `from`: the heading of
     what runs on from yesterday, which has no row of its own (else null) */
  function headsOf(hass, m) {
    const list = rowsOf(hass, m).filter(isHead), ch = m.chapter;
    const co = m.carry_over, ends = co?.chapter_id === ch?.id && String(co?.until).slice(0, 10) === m.date ? minOf(co.until) : null;
    const from = ch && !list.some((h) => h.cur) && String(ch.start) < String(m.date) ? { k: isDefault(ch.id) ? "dfl" : "ch", x: 0, stop: ends, r: ch } : null;
    return { list, from };
  }
  /* Where a row stands, in minutes since today's midnight: tomorrow's rows as well */
  const rowMin = (x) => (x.k === "day" ? 1440 : x.k === "tch" || x.tmr ? x.a : x.x);
  /* until when a heading runs that nothing follows, when that is known: its own end, or tomorrow's first start after a chapter of the
     night; null where nobody can say, and for one that the day's own end cuts off */
  const knownEnd = (h) => (h.stop != null ? h.stop : h.open || h.x < 1440 ? null : h.b);
  /* whether a storyline is paused at a row still ahead, so that nothing of its will come there. Where it resumes, what starts
     there does come; what ran before (`from`: its heading) is not drawn again at that row */
  function offAt(o, x, from = x) {
    const min = Math.floor(rowMin(x));
    return (x.k === "now" || x.band === "ahead") && (offBy(o.off, min) || (min === o.off && from.x < o.off));
  }
  /* The other storylines' starts among the first one's rows: thin rows {k: "mk", t, x, band, parts: [{sid, who, off, hs}]}, those
     within 10 minutes on one, but never one that has been with one still to come. A storyline with a lane has its day in every row
     up to Tomorrow (not from Now to where it is paused until: `offAt`): `ln`, one for each lane: null, or {c: colour, top: it begins here, low:
     the default, part: how much of the way to the next row, when it ends before that}. Where nobody says when a chapter ends (a `loose`
     heading) that is a stub, half of the way whatever comes next, and then nothing until the next start.
     A storyline with a track has a row for each start, whatever stands near it (`on`: which track; `left`: the state of the band, which is
     none of its own and goes on as it was, null above the first one's first row), and its day in every row as `tk`,
     one for each track: null, or as in a lane, with `dot`: it starts here, `ahead`: what the line stands for has not started, or is
     tomorrow's part, and `line`: false where only the dot is left, for a start that will not come. A track goes on under Tomorrow as far as
     the end of what runs then is known.
     others: [{sid, who, lane, track, off, dry, heads}] (offTo, headsOf). The first one's rows are not changed, but for `ln` and `tk`. */
  function weave(rows, others) {
    const nowAt = rows.find((x) => x.k === "now")?.x ?? null, lined = [], lanes = others.filter((o) => o.lane), tracks = others.filter((o) => o.track);
    const one = (o, h) => lined.push({ k: "mk", t: h.t, x: h.x, parts: [{ ...o, hs: [h] }] });
    others.filter((o) => !o.track).flatMap((o) => o.heads.list.map((h) => ({ o, h }))).sort((p, q) => p.h.x - q.h.x).forEach(({ o, h }) => {
      const last = lined[lined.length - 1];
      if (!last || h.x - last.x > 10 || (nowAt != null && last.x <= nowAt && h.x > nowAt)) return one(o, h);
      const p = last.parts.find((q) => q.sid === o.sid);
      if (p) p.hs.push(h); else last.parts.push({ ...o, hs: [h] });
    });
    const tops = lanes.filter((o) => o.heads.from);   // with a lane or a track, what runs from yesterday has its name at the top
    if (tops.length) lined.unshift({ k: "mk", top: true, t: rows[0]?.t, x: 0, parts: tops.map((o) => ({ ...o, hs: [o.heads.from] })) });
    const tracked = tracks.flatMap((o, on) => [o.heads.from, ...o.heads.list].filter(Boolean)
      .map((h) => ({ k: "mk", on, top: h === o.heads.from, t: h.t || rows[0]?.t, x: h.x, parts: [{ ...o, hs: [h] }] })));
    const marks = tracked.length ? [...lined, ...tracked].sort((p, q) => !!q.top - !!p.top || p.x - q.x) : lined;
    const out = [], run = lanes.map(() => null), runs = tracks.map(() => null);
    let band = rows[0]?.band || "lit", tmr = false, drawn = null;
    const add = (x) => {
      if (x.k === "mk") x.band = band;
      if (x.on == null) drawn = x.band; else x.left = drawn;
      tmr ||= x.k === "day";
      if (lanes.length) x.ln = lanes.map((o, i) => {
        const h = x.k === "mk" ? x.parts.find((p) => p.sid === o.sid)?.hs.slice(-1)[0] : null;
        if (h) run[i] = h;
        else if (tmr || (run[i]?.stop != null && x.x >= run[i].stop)) run[i] = null;
        const l = run[i] && !offAt(o, x, run[i]) ? { c: run[i].r.color, top: !!h, low: run[i].k === "dfl", stop: run[i].stop, stub: run[i].r.loose } : null;
        if (run[i]?.r.loose) run[i] = null;
        return l;
      });
      if (tracks.length) x.tk = tracks.map((o, i) => {
        const starts = x.on === i;
        if (starts) runs[i] = { h: x.parts[0].hs[0], ahead: x.band === "ahead" };
        const { h, ahead } = runs[i] || {}, stop = h && knownEnd(h);
        if (h && !starts && (stop != null ? rowMin(x) >= stop : tmr)) runs[i] = null;
        const line = !!runs[i] && !offAt(o, x, h);
        if (h?.r.loose) runs[i] = null;
        return line || (starts && !x.top) ? { c: h.r.color, low: h.k === "dfl", dot: starts && !x.top, ahead: ahead || tmr, line, stop, stub: h.r.loose } : null;
      });
      out.push(x);
      band = x.k === "now" ? "ahead" : x.band;
    };
    for (const x of rows) {
      while (marks.length && (marks[0].top || x.k === "day" || x.k === "tch" || x.tmr || x.x > marks[0].x || (x.k === "now" && x.x >= marks[0].x))) add(marks.shift());
      add(x);
    }
    marks.forEach(add);
    // an end that no row stands at: the rows are not to scale, so the stretch goes its share of the way, short of the next one
    out.forEach((x, i) => [...(x.ln || []), ...(x.tk || [])].forEach((l) => {
      const n = out[i + 1], from = rowMin(x), to = n && rowMin(n);
      if (l?.stub) l.part = 0.5;
      else if (l?.stop != null && l.stop < to) l.part = Math.max(0.15, Math.min(0.8, (l.stop - from) / (to - from)));
    }));
    return out;
  }
  /* What a card shows of a storyline beside its own: when this is the same, a change of that one's state is no reason to draw again
     (a wall tablet is slow, and most of what a storyline publishes, its sky, looks, music, motion and answers, is not shown here) */
  const besides = new WeakMap();
  function besideOf(st) {
    if (!st) return "";
    let k = besides.get(st);
    if (k == null) {
      const a = st.attributes || {}, list = (l, f) => (Array.isArray(l) ? l.filter(Boolean).map(f) : null);
      const row = (r) => [r.id, r.name, r.color, r.kind, r.start, r.nominal, r.pending, r.latest, r.end, r.end_pending, r.enabled];
      k = JSON.stringify([st.state, a.friendly_name, a.date, a.paused && [a.paused.until], !!a.dry_run, a.hold?.active && [a.hold.until, a.hold.timed], a.chapter, a.next, a.carry_over, a.beneath,
        list(a.timeline, row), list(a.after_midnight, row), list(a.tomorrow?.chapters, (c) => [c.kind, c.nominal, c.latest]),
        list(Array.isArray(a.events) ? a.events.filter((e, i) => !i || e?.type === "chapter") : null, (e) => [e.t, e.type === "chapter" && [e.id, e.name, e.color]])]);
      besides.set(st, k);
    }
    return k;
  }
  const RING = 2 * Math.PI * 20;
  let tlFailed = false;   // a timeline that could not be built is logged once
  /* Music per chapter (Cadence 0.8.2+ publishes timeline[].music): what starts, what plays on, what stops */
  const PLAY_KINDS = ["spotify_context", "play_playlist", "play"];
  const STOP_KINDS = ["pause", "stop"];
  /* The schedule only says what should play. For the chapter running now the player is asked:
     paused / idle / off there means it is not playing, whatever the schedule says. */
  const NOT_PLAYING = ["paused", "idle", "off", "standby"];
  const IS_PLAYING = ["playing", "buffering"];
  /* The speaker a playlist is sent to: the media player named like the action's Spotify Connect device */
  const speakerIds = new Map();
  function speakerFor(hass, a) {
    const name = String(a.device || "").trim().toLowerCase();
    if (!name || !hass?.states) return null;
    const known = speakerIds.get(name);
    if (known && hass.states[known]) return known;
    const id = Object.keys(hass.states).find((k) => k.startsWith("media_player.") && k !== a.entity_id
      && String(hass.states[k].attributes?.friendly_name || "").trim().toLowerCase() === name) || null;
    if (id) speakerIds.set(name, id);
    return id;
  }
  function musicPlayers(hass, eid) {
    const a = hass?.states?.[eid]?.attributes;
    const out = [];
    [a?.timeline, a?.after_midnight].forEach((tl) => (Array.isArray(tl) ? tl : []).forEach((r) => (Array.isArray(r.music) ? r.music : []).forEach((a) => {
      if (!PLAY_KINDS.includes(a.kind)) return;
      [a.entity_id, speakerFor(hass, a)].forEach((id) => { if (id && !out.includes(id)) out.push(id); });
    })));
    return out;
  }
  function musicPlan(blocks, hass, nowMin) {
    let playing = null;
    let silent = false;
    let nowIdx = blocks.findIndex((x) => x.cur);
    if (nowIdx < 0 && nowMin != null) nowIdx = blocks.findIndex((x) => nowMin >= x.a && nowMin < x.b);
    return blocks.map((x, i) => {
      const mus = Array.isArray(x.r.music) ? x.r.music : null;
      if (!mus) return null;
      const play = mus.find((a) => PLAY_KINDS.includes(a.kind));
      const fades = mus.filter((a) => (a.kind === "volume_fade" || a.kind === "volume_set") && a.volume > 0);
      const mins = Math.max(0, ...mus.filter((a) => a.kind === "volume_fade").map((a) => a.minutes || 0));
      let info = null;
      if (play) {
        /* Cadence 0.8.3+: Home Assistant refused the start, so nothing plays on from here */
        playing = play.failed ? null : { label: play.label || "Music", eid: play.entity_id || null, spk: speakerFor(hass, play) };
        silent = false;
        info = { type: "start", label: play.label || "Music", image: play.image || null, shuffle: !!play.shuffle, fades, mins };
        if (play.failed) { info.failed = true; info.error = play.error || null; }
      } else if (mus.some((a) => STOP_KINDS.includes(a.kind))) {
        info = { type: "stop", label: playing?.label || null };
        playing = null;
      } else if (fades.length) {
        info = { type: "zones", fades, mins, label: (!silent && playing?.label) || null };
      } else if (playing && !silent) {
        info = { type: "on", label: playing.label };
      }
      if (i === nowIdx && playing && !silent) {
        const sts = [playing.eid, playing.spk].map((id) => (id ? hass?.states?.[id]?.state : null));
        if (IS_PLAYING.includes(sts[0])) {
          /* the playlist's own player says it is playing: as scheduled */
        } else if (IS_PLAYING.includes(sts[1])) {
          /* the speaker plays but the Spotify entity does not say what: music is on, the playlist is not claimed */
          if (info?.type !== "start") { playing = { ...playing, label: "Music" }; if (info) info.label = "Music"; }
        } else if (sts.some((s) => NOT_PLAYING.includes(s))) {
          silent = true;
          const st = sts.includes("paused") ? "paused" : "idle";
          const off = st === "paused" ? "paused" : "not playing";
          if (info?.type === "start") info.off = off;
          else if (info?.type === "zones") { info.label = null; info.off = off; }
          else info = { type: "off", label: playing.label, paused: st === "paused" };
        }
      }
      return info;
    });
  }
  const musicError = (e) => String(e || "").replace(/^\w+_error:\s*/i, "").replace(/^Validation error:\s*/i, "");
  /* Zones summary from the lightcount sensors in the zones config */
  function countEntities(cfg, out = []) {
    if (Array.isArray(cfg)) cfg.forEach((c) => countEntities(c, out));
    else if (cfg && typeof cfg === "object") {
      const e = cfg.lightcount_entity || cfg.light_count_entity;
      if (typeof e === "string") out.push(e);
      Object.values(cfg).forEach((v) => { if (v && typeof v === "object") countEntities(v, out); });
    }
    return out;
  }
  /* Zones from the zones config: [{title, light, motion}] (station-zone-card keys) */
  function zoneList(cfg, out = []) {
    if (Array.isArray(cfg)) cfg.forEach((c) => zoneList(c, out));
    else if (cfg && typeof cfg === "object") {
      const light = cfg.lightcount_entity || cfg.light_count_entity, motion = cfg.motion_entity;
      if (typeof light === "string" || typeof motion === "string") {
        out.push({ title: cfg.title || cfg.name || "", light: typeof light === "string" ? light : null, motion: typeof motion === "string" ? motion : null });
      }
      Object.values(cfg).forEach((v) => { if (v && typeof v === "object") zoneList(v, out); });
    }
    return out;
  }
  const isLit = (s) => !["lights off", "unavailable", "unknown", "off", "0", "null", ""].includes(String(s ?? "").toLowerCase().trim());

  /* ---------- theme copy for body-level pop-ups ---------- */
  const THEME_VARS = [
    "--primary-text-color", "--secondary-text-color", "--primary-color", "--accent-color",
    "--card-background-color", "--ha-card-background", "--secondary-background-color",
    "--divider-color", "--rgb-primary-text-color", "--rgb-primary-color", "--disabled-color",
    "--ha-card-border-radius", "--ha-card-border-color", "--ha-card-border-width", "--ha-card-box-shadow",
    "--error-color", "--success-color", "--warning-color", "--amber-color", "--orange-color",
  ];
  const applyTheme = (el, src) => {
    if (!el || !src) return;
    const cs = getComputedStyle(src);
    THEME_VARS.forEach((v) => {
      const val = cs.getPropertyValue(v);
      if (val && val.trim()) el.style.setProperty(v, val.trim());
      else el.style.removeProperty(v);
    });
    el.style.fontFamily = cs.fontFamily;
  };

  const hostVars = css`
    :host {
      color: var(--primary-text-color, #e1e1e1);
      --bg: var(--ha-card-background, var(--card-background-color, #1c1c1c));
      --soft: rgba(var(--rgb-primary-text-color, 225, 225, 225), 0.06);
      --soft2: rgba(var(--rgb-primary-text-color, 225, 225, 225), 0.11);
      --cad-on: var(--primary-color, #03a9f4);
      --cad-on-deep: color-mix(in srgb, var(--cad-on) 70%, #000);   /* under white words */
      --cad-hold: var(--orange-color, #ff9800);
      --cad-hold-text: color-mix(in srgb, var(--cad-hold) 50%, var(--primary-text-color, #e1e1e1));
      --cad-off: var(--disabled-color, #8a8a8a);
      --cad-idle: #7d8ea3;
      --cad-away: #5c6bc0;
      --cad-away-text: color-mix(in srgb, var(--cad-away) 70%, var(--primary-text-color, #e1e1e1));
      --danger: var(--error-color, #db4437);
      --lamp: var(--amber-color, #ffc107);
      --rail: var(--divider-color, rgba(120,120,120,.25));
      --rail-done: rgba(var(--rgb-primary-text-color, 225, 225, 225), 0.3);
      -webkit-tap-highlight-color: transparent;
    }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
    button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
    @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes cf-up { from { opacity: 0; transform: translateY(16px) scale(.97); } to { opacity: 1; transform: none; } }
  `;

  /* The Away banner (in the card and in the Away sheet): until when, what the building is doing,
     "End away" and, while someone is in, "Away lights now". o: { busy, spin, end(e), now(e), open(e) };
     with open the text is a button (the card: it opens the Away sheet), without end there are no buttons */
  const awayBox = (hass, a, o) => html`
    <div class="awaybox" role="group" aria-label="Away mode">
      ${o.open ? html`
        <button class="ab-main" @click=${o.open} aria-label=${`${awayUntil(hass, a)}. ${awayLine(hass, a)}. Open Away mode`}>
          <ha-icon .icon=${AWAY_STATE_ICON[a.state] || AWAY_ICON}></ha-icon>
          <span class="ab-text"><b>${awayUntil(hass, a)}</b><span>${awayLine(hass, a)}</span></span>
          <ha-icon class="ab-go" icon="mdi:chevron-right"></ha-icon>
        </button>` : html`
        <div class="ab-main">
          <ha-icon .icon=${AWAY_STATE_ICON[a.state] || AWAY_ICON}></ha-icon>
          <span class="ab-text"><b>${awayUntil(hass, a)}</b><span>${awayLine(hass, a)}</span></span>
        </div>`}
      ${o.end ? html`<div class="ab-btns">
        ${a.state === "visit" ? html`
          <button class="ab-now" ?disabled=${!!o.busy} @click=${o.now}>
            ${o.spin === "now" ? html`<span class="spin"></span>` : html`<ha-icon icon="mdi:lightbulb-night-outline"></ha-icon>`}Away lights now
          </button>` : ""}
        <button class="ab-end" ?disabled=${!!o.busy} @click=${o.end}>${o.spin === "end" ? html`<span class="spin"></span>` : ""}End away</button>
      </div>` : ""}
    </div>`;
  const awayBoxCss = css`
    .awaybox { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 10px 10px 10px 12px; border-radius: 14px; background: var(--soft); }
    .ab-main { flex: 1 1 170px; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 0; border: none; background: none; text-align: left; }
    button.ab-main { cursor: pointer; border-radius: 8px; }
    .ab-main > ha-icon { color: var(--cad-away); --mdc-icon-size: 22px; flex-shrink: 0; }
    .ab-main > .ab-go { color: var(--secondary-text-color); --mdc-icon-size: 18px; margin-left: -6px; }
    .ab-text { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 12.5px; line-height: 17px; }
    .ab-text b { font-size: 13.5px; font-weight: 600; }
    .ab-text span { color: var(--secondary-text-color); }
    .ab-btns { display: flex; gap: 6px; margin-left: auto; }
    .ab-btns button { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 7px 13px; border: none; border-radius: 999px;
      font-size: 12.5px; line-height: 17px; white-space: nowrap; cursor: pointer; }
    .ab-btns ha-icon { --mdc-icon-size: 17px; }
    .ab-btns .spin { width: 13px; height: 13px; }
    .ab-end { background: var(--soft2); font-weight: 500; }
    .ab-now { padding-left: 10px; background: var(--cad-away); color: #fff !important; font-weight: 600; }
    .ab-btns button:active { filter: brightness(.92); }
    .ab-btns button:disabled { opacity: .5; }
  `;

  /* ================================================================== */
  /* The question before something is done: a prompt (body-level). opts.go is the one way to */
  /* go on (true), or opts.ways are several, each {go, answer}           */
  /* ================================================================== */
  class CadenceConfirm extends Base {
    static get properties() { return { _closing: { state: true } }; }
    connectedCallback() {
      super.connectedCallback();
      this._onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); this._answer(false); } };
      window.addEventListener("keydown", this._onKey, true);
    }
    disconnectedCallback() { window.removeEventListener("keydown", this._onKey, true); super.disconnectedCallback(); }
    _answer(yes) {
      if (this._closing) return;
      this._closing = true;
      haptic(yes ? "heavy" : "selection");
      setTimeout(() => { this.remove(); this.resolve?.(yes); }, yes ? 0 : 120);
    }
    render() {
      const c = this.opts || {}, ways = c.ways || [{ go: c.go || "OK", answer: true }];
      return html`
        <div class="cf-scrim" @click=${() => this._answer(false)}></div>
        <div class="cf" role="alertdialog" aria-label=${c.title} style="--tone:${c.tone || "var(--danger)"}">
          <div class="cf-icon"><ha-icon .icon=${c.icon || "mdi:robot-off-outline"}></ha-icon></div>
          <div class="cf-title">${c.title}</div>
          <div class="cf-text">${c.text}</div>
          <div class="cf-btns ${ways.length > 1 ? "stack" : ""}">
            <button class="cf-cancel" @click=${() => this._answer(false)}>Cancel</button>
            ${ways.map((w) => html`<button class="cf-go ${w.quiet ? "quiet" : ""}" @click=${() => this._answer(w.answer)}>${w.go}</button>`)}
          </div>
        </div>`;
    }
    static get styles() {
      return [hostVars, css`
        :host { position: fixed; inset: 0; z-index: 10001; display: block; }
        .cf-scrim { position: fixed; inset: 0; background: rgba(0,0,0,.45); animation: fade-in .18s ease; }
        .cf { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
          max-width: 440px; max-height: calc(100dvh - 24px); overflow-y: auto; box-sizing: border-box; margin: 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px 16px 16px;
          text-align: center; background: var(--bg); border-radius: 18px; box-shadow: 0 12px 36px rgba(0,0,0,.4);
          animation: cf-up .22s cubic-bezier(.25,1,.4,1); color: var(--primary-text-color); }
        .cf-icon { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: var(--tone); background: color-mix(in srgb, var(--tone) 15%, transparent); }
        .cf-icon ha-icon { --mdc-icon-size: 28px; }
        .cf-title { margin-top: 4px; font-size: 17px; font-weight: 600; }
        .cf-text { max-width: 360px; font-size: 13px; line-height: 1.45; color: var(--secondary-text-color); }
        .cf-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; margin-top: 8px; }
        .cf-btns.stack { grid-template-columns: 1fr; }   /* several ways: one under the other, and Cancel last */
        .cf-btns.stack .cf-cancel { order: 1; }
        .cf-btns button { border: none; border-radius: 12px; padding: 13px; font-weight: 600; cursor: pointer; }
        .cf-btns button:active { filter: brightness(.92); }
        .cf-cancel { background: var(--soft2); }
        .cf-go { background: var(--tone); color: #fff !important; }
        .cf-go.quiet { background: var(--soft); color: inherit !important; }
        @media (min-width: 768px) { .cf { inset: 50% auto auto 50%; width: min(440px, 90vw); max-width: none; transform: translate(-50%, -50%); animation: fade-in .18s ease; } }
      `];
    }
  }
  if (!customElements.get("station-cadence-confirm")) customElements.define("station-cadence-confirm", CadenceConfirm);
  const ask = (opts, from) => new Promise((resolve) => {
    haptic("warning");
    const el = document.createElement("station-cadence-confirm");
    el.opts = opts;
    el.resolve = resolve;
    applyTheme(el, from || document.querySelector("home-assistant"));
    document.body.appendChild(el);
  });

  /* ================================================================== */
  /* The action button's menu: a sheet, or from 768 px a drop-down on    */
  /* the button (`anchor`). `lines()` is asked again at the press          */
  /* ================================================================== */
  class CadenceMenu extends Base {
    static get properties() { return { _tick: { state: true }, _closing: { state: true } }; }
    connectedCallback() {
      super.connectedCallback();
      this._onKey = (e) => {
        if (e.key === "Escape") { e.stopPropagation(); this._close(); }
        if (e.key !== "Tab") return;
        const all = [...this.renderRoot.querySelectorAll(".ln:not(:disabled)")], i = all.indexOf(this.renderRoot.activeElement);   // round and round in here
        e.preventDefault();
        all.at(e.shiftKey ? Math.max(i, 0) - 1 : (i + 1) % all.length)?.focus();
      };
      this._again = () => { this._tick = (this._tick || 0) + 1; };
      window.addEventListener("keydown", this._onKey, true);
      window.addEventListener("resize", this._again);
      window.addEventListener("scroll", this._again, true);   // its button moves with the page
      this._iv = setInterval(this._again, 1000);   // follow the card while open
    }
    disconnectedCallback() {
      window.removeEventListener("keydown", this._onKey, true);
      window.removeEventListener("resize", this._again);
      window.removeEventListener("scroll", this._again, true);
      clearInterval(this._iv);
      super.disconnectedCallback();
    }
    firstUpdated() { this.renderRoot.querySelector(".ln:not(:disabled)")?.focus({ preventScroll: true }); }
    updated() { if (!this.anchor.isConnected) this.remove(); }   // its button has gone: paused on another screen, say
    _back() { this.anchor.querySelector(".p-more")?.focus({ preventScroll: true }); }   // the keyboard, to the button
    _close() {
      if (this._closing) return;
      this._closing = true;
      this._back();
      setTimeout(() => this.remove(), 120);
    }
    _press(key) {
      const line = this.lines().find((l) => l.key === key);
      if (this._closing || !line?.run) return this._again();
      haptic("selection");
      this.remove();
      this._back();
      line.run();
    }
    render() {
      const drop = matchMedia("(min-width: 768px)").matches, b = this.anchor.getBoundingClientRect(), title = this.heading(!drop);
      const below = innerHeight - b.bottom - 20, up = below < 320 && b.top > below;   // no room under the button: over it
      const at = !drop ? "" : `right:${Math.max(8, innerWidth - b.right)}px;${up ? `bottom:${innerHeight - b.top + 8}px;max-height:${b.top - 20}px` : `top:${b.bottom + 8}px;max-height:${below}px`}`;
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="box ${drop ? "drop" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-modal="true" aria-label=${title || "Actions"} style=${at}>
          ${drop ? "" : html`<div class="grab"></div>`}
          ${title ? html`<div class="title">${title}</div>` : ""}
          ${this.lines().map((l) => html`
            <button class="ln ${l.key}" ?disabled=${!l.run} @click=${() => this._press(l.key)}>
              <span class="ln-i"><ha-icon .icon=${l.icon}></ha-icon></span>
              <span class="ln-w"><span class="ln-n">${l.name}</span><span class="ln-s">${l.sub}</span></span>
              ${l.run ? html`<ha-icon class="ln-go" icon="mdi:chevron-right"></ha-icon>` : ""}
            </button>`)}
        </div>`;
    }
    static get styles() {
      return [hostVars, css`
        :host { position: fixed; inset: 0; z-index: 10000; display: block; }
        .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.45); animation: fade-in .18s ease; }
        .box { position: fixed; left: 0; right: 0; bottom: 0; max-height: calc(100dvh - 24px); overflow-y: auto; padding: 8px 0 calc(16px + env(safe-area-inset-bottom, 0px));
          background: var(--bg); border-radius: 20px 20px 0 0; box-shadow: 0 -8px 30px rgba(0,0,0,.35); animation: cf-up .2s cubic-bezier(.25,1,.4,1); }
        .box.drop { left: auto; bottom: auto; width: 330px; padding: 6px 0; border-radius: 16px; box-shadow: 0 10px 34px rgba(0,0,0,.32), 0 0 0 1px var(--divider-color, rgba(120,120,120,.2)); animation: none; }
        .out { opacity: 0; transition: opacity .12s ease; }
        .grab { width: 38px; height: 4px; margin: 2px auto 8px; border-radius: 2px; background: var(--soft2); }
        .title { padding: 4px 20px 8px; font-size: 17px; font-weight: 600; }
        .drop .title { padding: 8px 18px 4px; font-size: 13px; color: var(--secondary-text-color); }
        .ln { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 58px; padding: 7px 18px; border: none; background: none; text-align: left; cursor: pointer; }
        .ln:active, .ln:focus-visible { background: var(--soft); outline-offset: -2px; }
        .ln:disabled { opacity: .45; background: none; cursor: default; }
        .ln.template { margin-top: 5px; border-top: 1px solid var(--divider-color, rgba(120,120,120,.2)); padding-top: 12px; }
        .ln-i { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; background: var(--soft2); }
        .ln-i ha-icon { --mdc-icon-size: 21px; }
        .ln-w { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .ln-n { font-size: 15px; font-weight: 600; line-height: 20px; overflow-wrap: anywhere; }
        .ln-s { font-size: 12.5px; line-height: 17px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
        .ln-go { --mdc-icon-size: 20px; flex-shrink: 0; color: var(--secondary-text-color); }
      `];
    }
  }
  if (!customElements.get("station-cadence-menu")) customElements.define("station-cadence-menu", CadenceMenu);

  /* ================================================================== */
  /* A sheet from the bottom (in the middle of a wide screen), and the   */
  /* second one a step further in may stack on it. card, sid: who opened */
  /* it, and for which storyline, whatever the card shows meanwhile      */
  /* ================================================================== */
  class CadenceSheet extends Base {
    static get properties() { return { _busy: { state: true }, _err: { state: true }, _closing: { state: true }, _tick: { state: true } }; }
    connectedCallback() {
      super.connectedCallback();
      // what is asked on top of the sheet (_asking) answers Escape itself
      this._onKey = (e) => { if (e.key === "Escape" && !this._asking) { e.stopPropagation(); this._deep ? this._back() : this._close(); } };
      window.addEventListener("keydown", this._onKey, true);
      this._iv = setInterval(() => { this._tick = (this._tick || 0) + 1; }, 1000); // follow the sensor while open
    }
    disconnectedCallback() {
      window.removeEventListener("keydown", this._onKey, true);
      clearInterval(this._iv);
      super.disconnectedCallback();
    }
    get m() { return this.card?._model(this.sid).m || null; }
    updated() {
      // stacked look: lift the first sheet so its top peeks out above the second
      const s1 = this.renderRoot.querySelector(".s1"), s2 = this.renderRoot.querySelector(".s2");
      if (!s1) return;
      if (s2 && !this._closing) {
        const lift = Math.max(0, s2.offsetHeight - s1.offsetHeight) + 14;
        s1.style.transform = `translateY(${-lift}px) scale(.93)`;
      } else if (!this._closing) s1.style.transform = "";
    }
    _close() {
      if (this._closing) return;
      this._closing = true;
      setTimeout(() => this.remove(), 230);
    }
    static get styles() {
      return [hostVars, css`
        :host { position: fixed; inset: 0; z-index: 10000; display: block; color: var(--primary-text-color); }
        @keyframes sheet-up { from { transform: translateY(100%); } to { transform: none; } }
        .scrim, .scrim2 { position: fixed; inset: 0; animation: fade-in .2s ease; transition: opacity .22s; }
        .scrim { background: rgba(0,0,0,.4); }
        .scrim2 { background: rgba(0,0,0,.22); }
        .scrim.out, .scrim2.out { opacity: 0; }
        .sheet { position: fixed; left: 0; right: 0; bottom: 0; max-width: 520px; margin: 0 auto; display: flex; flex-direction: column; gap: 8px;
          padding: 4px 12px calc(14px + env(safe-area-inset-bottom, 0px)); background: var(--bg); border-radius: 22px 22px 0 0;
          box-shadow: 0 -8px 30px rgba(0,0,0,.22); animation: sheet-up .3s cubic-bezier(.25,1,.4,1); transform-origin: 50% 0;
          transition: transform .3s cubic-bezier(.25,1,.4,1), filter .3s; }
        .s1 { max-height: 80vh; }
        .s1.under { filter: brightness(.94); }
        .sheet.out { transform: translateY(105%) !important; }
        .grab { width: 36px; height: 5px; flex-shrink: 0; border-radius: 3px; margin: 6px auto 2px; background: rgba(var(--rgb-primary-text-color, 120, 120, 120), .18); }
        .sh-head { padding: 2px 4px 4px; }
        .sh-title { font-size: 17px; font-weight: 600; line-height: 22px; }
        .sh-sub { margin-top: 2px; font-size: 12.5px; line-height: 17px; color: var(--secondary-text-color); }
        .list { display: flex; flex-direction: column; gap: 6px; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-bottom: 2px; }
        button { font: inherit; color: inherit; border: none; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
        .item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; text-align: left; border-radius: 14px;
          border: 1px solid var(--divider-color, rgba(120,120,120,.25)); background: var(--bg); transition: background-color .15s, transform .1s; }
        .item:active:not(:disabled) { transform: scale(.985); background: var(--soft); }
        .item.cur { background: var(--soft); border-color: transparent; cursor: default; }
        .item.auto { border-style: dashed; }
        .dot { width: 12px; height: 12px; flex-shrink: 0; border-radius: 50%; background: var(--c); }
        .it-ic { --mdc-icon-size: 18px; color: var(--secondary-text-color); margin: 0 -3px; }
        .it-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .it-name { font-size: 15px; font-weight: 500; line-height: 20px; }
        .it-sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
        .tag { flex-shrink: 0; padding: 0 7px; border-radius: 999px; font-size: 10px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; line-height: 17px;
          color: var(--secondary-text-color); background: var(--soft2); }
        .check { --mdc-icon-size: 20px; color: var(--cad-on); }
        .go { --mdc-icon-size: 20px; color: var(--secondary-text-color); flex-shrink: 0; }
        .warn, .err { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 12px; font-size: 12.5px; line-height: 17px; background: var(--soft); }
        .warn ha-icon, .err ha-icon { --mdc-icon-size: 18px; flex-shrink: 0; }
        .warn ha-icon { color: var(--cad-hold); }
        .warn.away ha-icon { color: var(--cad-away); }
        .err { color: var(--danger); }
        .opt { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; text-align: left; border-radius: 14px; cursor: pointer;
          border: 1px solid var(--divider-color, rgba(120,120,120,.25)); background: var(--bg); transition: transform .1s, background-color .15s; }
        .opt:active:not(:disabled):not(.dis) { transform: scale(.985); background: var(--soft); }
        .opt.now { background: var(--primary-text-color); color: var(--bg); border-color: transparent; }
        .opt.now .o-text span { color: inherit; opacity: .7; }
        .opt.now:active:not(:disabled) { background: var(--primary-text-color); filter: brightness(1.2); }
        .opt:disabled, .opt.dis { opacity: .55; pointer-events: none; }
        .o-ic { --mdc-icon-size: 22px; flex-shrink: 0; }
        .o-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .o-text b { font-size: 15px; font-weight: 600; line-height: 20px; }
        .o-text > span { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
        .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
        .chip { padding: 0 11px; border-radius: 999px; font-size: 12.5px; line-height: 28px; color: var(--secondary-text-color);
          box-shadow: inset 0 0 0 1px var(--divider-color, rgba(120,120,120,.3)); }
        .chip.on { color: var(--bg); background: var(--primary-text-color); box-shadow: none; font-weight: 600; }
        .quiet { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px 12px; border-radius: 12px; font-size: 13.5px; text-align: left; }
        .quiet:active:not(:disabled) { background: var(--soft); }
        .quiet ha-icon { --mdc-icon-size: 19px; color: var(--secondary-text-color); }
        .quiet > span:not(.spin) { flex: 1; min-width: 0; }
        .q-sub { color: var(--secondary-text-color); }
        .toggle { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 12px; font-size: 13.5px; cursor: pointer; }
        .toggle > span:first-child { display: inline-flex; align-items: center; gap: 8px; }
        .toggle ha-icon { --mdc-icon-size: 19px; color: var(--secondary-text-color); }
        .toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; }
        .sw { position: relative; width: 42px; height: 26px; flex-shrink: 0; border-radius: 13px; background: var(--soft2); transition: background-color .2s; }
        .sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff;
          box-shadow: 0 1px 3px rgba(0,0,0,.25); transition: transform .2s cubic-bezier(.3,.9,.3,1); }
        .toggle input:checked + .sw { background: var(--cad-on); }
        .toggle input:checked + .sw::after { transform: translateX(16px); }
        .toggle input:focus-visible + .sw { outline: 2px solid var(--primary-color); outline-offset: 2px; }
        .cancel { width: 100%; padding: 12px; border-radius: 12px; font-size: 14px; font-weight: 600; background: var(--soft2); }
        .cancel:active:not(:disabled) { filter: brightness(.95); }
        .spin { width: 18px; height: 18px; flex-shrink: 0; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent;
          animation: rot .8s linear infinite; opacity: .8; }
        @keyframes rot { to { transform: rotate(360deg); } }
        /* a wide screen: in the middle, the second step in place of the first */
        @media (min-width: 768px) {
          .sheet { inset: 0; margin: auto; width: min(520px, 90vw); height: fit-content; max-height: calc(100dvh - 48px); overflow-y: auto; padding: 14px 14px 16px; box-sizing: border-box;
            border-radius: 22px; box-shadow: 0 12px 44px rgba(0,0,0,.34); animation: fade-in .18s ease; transition: opacity .2s; transform: none !important; }
          .sheet.out { opacity: 0; transform: none !important; }
          .s1.under { visibility: hidden; }
          .scrim2 { background: none; }
          .grab { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .sheet, .scrim, .scrim2 { animation: none; transition: none; } }
      `];
    }
  }

  /* ================================================================== */
  /* Template picker: a sheet of templates, then a stacked sheet asking  */
  /* how to switch (now / fade over N min / from the next chapter)       */
  /* ================================================================== */
  const FADES = [2, 5, 10, 20];
  class CadenceTemplates extends CadenceSheet {
    static get properties() { return { _pick: { state: true }, _fade: { state: true }, _keepMusic: { state: true } }; }
    constructor() { super(); this._fade = 5; this._keepMusic = false; }
    get _deep() { return !!this._pick; }
    _back() { if (this._busy) return; haptic("selection"); this._pick = null; this._err = null; }
    _choose(t) {
      haptic("selection");
      this._err = null;
      this._pick = t;
    }
    async _go(extra, which) {
      if (this._busy || !this._pick) return;
      const card = this.card, m = this.m;
      const data = { command: "template", template_id: this._pick.id, ...extra };
      if (this._keepMusic) data.music = "keep";
      if (m?.day_detached && !this._pick.auto) data.replace_own = true;
      this._busy = which;
      this._err = null;
      haptic("medium");
      const res = await card._asked(data, this.sid, () => this.isConnected && !this._closing);
      if (!res) return;
      this._busy = null;
      haptic(res.ok ? "success" : "failure");
      if (!res.ok) { this._err = saying(res); return; }
      card._tell(this.sid, saying(res));
      this._close();
    }
    render() {
      const m = this.m;
      if (!m) return html``;
      const h = this.card._hass;
      const list = m.templates || [];
      const pick = this._pick;
      const nxt = m.next && !m.next.pending && m.next.at ? `${m.next.name} · ${fmtT(h, m.next.at)}` : m.next ? m.next.name : null;
      // while Away is on, the picker edits the day's own template: what someone walking in gets
      const aw = awayOf(m)?.active ? m.away : null;
      const curId = aw ? aw.normal_template_id ?? null : m.template_id;
      const kind = aw ? aw.normal_template_kind || null : m.template_kind; // how the day's own template was chosen
      const off = offTo(m), at = off == null || off === Infinity ? "" : fmtT(h, m.paused.until);   // while it is off a change is only saved, whichever way it is asked for
      const then = aw && aw.state !== "visit" ? "Someone walking in gets it once Cadence has resumed" : !at ? "Lights change when Cadence resumes"
        : off < 1440 ? `Lights change when Cadence resumes, at ${at}` : `Lights change if Cadence resumes before ${at}`;
      const reason = kind === "custom" ? "chosen for today" : kind === "rule" ? "set by a rule" : kind === "default" ? "default" : kind === "own" ? "today's own chapters" : "";
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet s1 ${pick ? "under" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-label="Today's template">
          <div class="grab"></div>
          <div class="sh-head">
            <div class="sh-title">Today's template${this.who ? ` · ${this.who}` : ""}</div>
            <div class="sh-sub">${aw
              ? (aw.normal_template ? `Someone walking in gets ${aw.normal_template}` : "Someone walking in gets no template today")
              : html`${m.template || (m.day_detached ? "Today's own chapters" : "Nothing runs")}${reason && m.template ? ` · ${reason}` : ""}`}</div>
          </div>
          ${aw ? html`<div class="warn away"><ha-icon icon=${AWAY_ICON}></ha-icon>Away mode is on. The away lights still return whenever the building is quiet.</div>` : ""}
          <div class="list">
            ${list.map((t) => {
              const cur = t.id === curId;
              return html`
                <button class="item ${cur ? "cur" : ""}" ?disabled=${cur} @click=${() => this._choose(t)}>
                  <i class="dot" style="--c:${t.color || "var(--soft2)"}"></i>
                  <span class="it-text"><span class="it-name">${t.name}</span>${t.description ? html`<span class="it-sub">${t.description}</span>` : ""}</span>
                  ${t.default ? html`<span class="tag">Default</span>` : ""}
                  ${cur ? html`<ha-icon class="check" icon="mdi:check"></ha-icon>` : html`<ha-icon class="go" icon="mdi:chevron-right"></ha-icon>`}
                </button>`;
            })}
            ${kind === "custom" ? html`
              <button class="item auto" @click=${() => this._choose({ id: "default", name: "Back to automatic", auto: true })}>
                <ha-icon class="it-ic" icon="mdi:calendar-refresh-outline"></ha-icon>
                <span class="it-text"><span class="it-name">Back to automatic</span><span class="it-sub">Today's rule or the default template</span></span>
                <ha-icon class="go" icon="mdi:chevron-right"></ha-icon>
              </button>` : ""}
          </div>
        </div>
        ${pick ? html`
          <div class="scrim2 ${this._closing ? "out" : ""}" @click=${() => this._back()}></div>
          <div class="sheet s2 ${this._closing ? "out" : ""}" role="dialog" aria-label=${pick.auto ? "Back to automatic" : `Switch to ${pick.name}`}>
            <div class="grab"></div>
            <div class="sh-head">
              <div class="sh-title">${pick.auto ? "Back to automatic?" : html`Switch to ${pick.name}?`}</div>
              <div class="sh-sub">${pick.auto ? "Today goes back to its rule or the default template."
                : aw && aw.state !== "visit" ? "It runs while someone is in the building. Away mode stays on."
                : off != null ? `${switchText(h, m)}.` : "The current chapter re-applies from this template."}</div>
            </div>
            ${m.day_detached && !pick.auto ? html`<div class="warn"><ha-icon icon="mdi:alert-outline"></ha-icon>Today has its own chapters. Switching replaces them.</div>` : ""}
            ${off != null ? html`<button class="opt now" ?disabled=${!!this._busy} @click=${() => this._go({}, "set")}>
              <ha-icon class="o-ic" icon="mdi:calendar-check-outline"></ha-icon>
              <span class="o-text"><b>Set for today</b><span>${then}</span></span>
              ${this._busy === "set" ? html`<span class="spin"></span>` : ""}
            </button>` : html`<button class="opt now" ?disabled=${!!this._busy} @click=${() => this._go({ fade_minutes: 0 }, "now")}>
              <ha-icon class="o-ic" icon="mdi:flash-outline"></ha-icon>
              <span class="o-text"><b>Now</b><span>Lights change at once</span></span>
              ${this._busy === "now" ? html`<span class="spin"></span>` : ""}
            </button>
            <div class="opt fade ${this._busy ? "dis" : ""}" role="button" tabindex="0" @click=${() => this._go({ fade_minutes: this._fade }, "fade")}
              @keydown=${(e) => { if (e.key === "Enter") this._go({ fade_minutes: this._fade }, "fade"); }}>
              <ha-icon class="o-ic" icon="mdi:transition"></ha-icon>
              <span class="o-text"><b>Fade over ${this._fade} minutes</b>
                <span class="chips">${FADES.map((n) => html`<button class="chip ${this._fade === n ? "on" : ""}" aria-pressed=${this._fade === n ? "true" : "false"}
                  @click=${(e) => { e.stopPropagation(); haptic("selection"); this._fade = n; }}>${n} min</button>`)}</span>
              </span>
              ${this._busy === "fade" ? html`<span class="spin"></span>` : html`<ha-icon class="go" icon="mdi:chevron-right"></ha-icon>`}
            </div>
            <button class="quiet" ?disabled=${!!this._busy} @click=${() => this._go({ when: "next_chapter" }, "next")}>
              <ha-icon icon="mdi:skip-next-outline"></ha-icon>
              <span>From the next chapter${nxt ? html` <span class="q-sub">· ${nxt}</span>` : ""}</span>
              ${this._busy === "next" ? html`<span class="spin"></span>` : ""}
            </button>
            <label class="toggle">
              <span><ha-icon icon="mdi:music-note-outline"></ha-icon>Keep music as is</span>
              <input type="checkbox" .checked=${this._keepMusic} @change=${(e) => { haptic("selection"); this._keepMusic = e.target.checked; }} />
              <span class="sw" aria-hidden="true"></span>
            </label>`}
            ${this._err ? html`<div class="err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._err}</div>` : ""}
            <button class="cancel" ?disabled=${!!this._busy} @click=${() => this._back()}>Back</button>
          </div>` : ""}`;
    }
  }
  if (!customElements.get("station-cadence-templates")) customElements.define("station-cadence-templates", CadenceTemplates);

  /* ================================================================== */
  /* Away mode (Cadence 0.9.0+): a sheet with where it stands and the    */
  /* away times queued, then a stacked sheet to add one (start, end,     */
  /* what will happen).                                                  */
  /* ================================================================== */
  const AWAY_LENGTHS = [[1, "1 day"], [2, "2 days"], [3, "3 days"], [7, "1 week"], [14, "2 weeks"]];
  class CadenceAway extends CadenceSheet {
    static get properties() {
      return { _form: { state: true }, _start: { state: true }, _len: { state: true }, _end: { state: true }, _msg: { state: true } };
    }
    constructor() { super(); this._start = ""; this._len = null; this._end = ""; }
    get _deep() { return !!this._form; }
    get a() { return awayOf(this.m); }
    willUpdate() { if (!this.a) this._close(); } // Cadence stopped, or it no longer publishes Away
    _back() { if (this._busy) return; haptic("selection"); this._form = false; this._err = null; }
    _openForm() { haptic("selection"); this._err = null; this._msg = null; this._form = true; }
    async _ask(opts) {
      this._asking = true;
      try { return await ask(opts, this.card); } finally { this._asking = false; }
    }
    /* the days picked in the form; end is "" until one is chosen */
    _range() {
      const today = nowParts(this.card._hass).date;
      const start = this._start > today ? this._start : today;
      const end = this._len ? addDays(start, this._len - 1) : this._end || "";
      return { today, start, end };
    }
    /* send an away command and wait for Cadence's answer on last_command. stay: keep the sheet open and show the answer in it */
    async _go(data, which, stay) {
      if (this._busy) return;
      const card = this.card;
      this._busy = which;
      this._err = null;
      this._msg = null;
      haptic("medium");
      const res = await card._asked({ command: "away", ...data }, this.sid, () => this.isConnected && !this._closing);
      if (!res) return;
      this._busy = null;
      haptic(res.ok ? "success" : "failure");
      const said = cap(saying(res));
      if (!res.ok) this._err = said;
      else if (stay) { this._msg = said; this._form = false; this._start = ""; this._len = null; this._end = ""; }
      else { card._tell(this.sid, said); this._close(); }
    }
    async _endAway() {
      const a = this.a;
      if (this._busy || !a) return;
      if (await this._ask(endAwayOpts(a, this.who))) this._go({ action: "end" }, "end");
    }
    async _remove(p) {
      if (this._busy) return;
      const yes = await this._ask({
        icon: "mdi:calendar-remove-outline", title: "Remove this away time?",
        text: `${spanText(this.card._hass, p)}. The building runs its normal days then.`, go: "Remove",
      });
      if (yes) this._go({ action: "remove", period_id: p.id }, `rm:${p.id}`, true);
    }
    _add() {
      const { start, end } = this._range();
      if (!end || end < start) return;
      this._go({ action: "add", start, end }, "add", true);
    }
    /* a chip that is a native date input: the picked day shows as its label */
    _date(which, value, min) {
      const set = (e) => {
        haptic("selection");
        const v = e.target.value || "";
        if (which === "start") this._start = v;
        else { this._end = v; if (v) this._len = null; }
      };
      // phones open their picker on the tap; with a mouse the field needs asking
      const open = (e) => { if (window.matchMedia("(pointer: fine)").matches) { try { e.target.showPicker?.(); } catch (err) { /* ignore */ } } };
      return html`
        <label class="chip date ${value ? "on" : ""}">
          <ha-icon icon="mdi:calendar-blank-outline"></ha-icon><span>${value ? fmtDay(this.card._hass, value) : "Pick a date"}</span>
          <input type="date" aria-label=${which === "start" ? "Start date" : "End date"} .value=${value} min=${min} ?disabled=${!!this._busy} @change=${set} @click=${open} />
        </label>`;
    }
    render() {
      const m = this.m, a = this.a;
      if (!m || !a) return html``;
      const h = this.card._hass;
      const busy = !!this._busy;
      const periods = awayPeriods(a);
      const r = this._range();
      const today = r.start === r.today;
      const bad = !!r.end && r.end < r.start;
      const quiet = a.timeout_minutes ? ` for ${a.timeout_minutes} min` : "";
      const sum = !r.end ? "Pick when it ends."
        : bad ? "The end is before the start. Pick a later end."
        : today ? `Away from now until the end of ${r.end === r.today ? "today" : fmtDay(h, r.end, "long")}. Lights change once ${stateOf(m) === "off" ? "Cadence has resumed and " : ""}the building has been quiet${quiet}.`
        : `Away from the start of ${fmtDay(h, r.start, "long")} until the end of ${fmtDay(h, r.end, "long")}. If someone is in the building then, lights change once it has gone quiet.`;
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet s1 ${this._form ? "under" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-label="Away mode">
          <div class="grab"></div>
          <div class="sh-head">
            <div class="sh-title">Away mode${this.who ? ` · ${this.who}` : ""}</div>
            <div class="sh-sub">${a.configured ? `${a.active ? "On" : "Off"} · the ${a.template || "Away"} template runs while the building is empty` : "Not set up yet"}</div>
          </div>
          <div class="list">
            ${a.active ? awayBox(h, a, { busy, spin: this._busy, end: () => this._endAway(), now: () => this._go({ action: "now" }, "now") }) : ""}
            ${!a.configured ? html`
              <div class="warn"><ha-icon icon="mdi:cog-outline"></ha-icon><span>Away mode is not set up yet${a.problem ? `: ${a.problem}` : ""}. Set it up in the Cadence app under Settings → Away mode.</span></div>` : ""}
            ${periods.length ? html`<div class="sec">Away times</div>` : ""}
            ${periods.map((p) => {
              const n = daysApart(p.start, p.end) + 1, wait = daysApart(r.today, p.start);
              const sub = [p.current ? "" : wait === 1 ? "Starts tomorrow" : wait > 1 ? `Starts in ${wait} days` : "", `${n} day${n === 1 ? "" : "s"}`, p.note].filter(Boolean).join(" · ");
              return html`
                <div class="item per ${p.current ? "cur" : ""}">
                  <ha-icon class="it-ic" icon=${p.current ? AWAY_ICON : "mdi:calendar-clock-outline"}></ha-icon>
                  <span class="it-text"><span class="it-name">${spanText(h, p)}</span><span class="it-sub">${sub}</span></span>
                  ${p.current ? html`<span class="tag">Now</span>` : html`
                    <button class="rm" ?disabled=${busy} aria-label=${`Remove the away time ${spanText(h, p)}`} @click=${() => this._remove(p)}>
                      ${this._busy === `rm:${p.id}` ? html`<span class="spin"></span>` : html`<ha-icon icon="mdi:close"></ha-icon>`}
                    </button>`}
                </div>`;
            })}
            ${a.configured ? html`
              <button class="item auto" ?disabled=${busy} @click=${() => this._openForm()}>
                <ha-icon class="it-ic" icon="mdi:calendar-plus-outline"></ha-icon>
                <span class="it-text"><span class="it-name">Add away time</span><span class="it-sub">Start today or on a date, for whole days</span></span>
                <ha-icon class="go" icon="mdi:chevron-right"></ha-icon>
              </button>` : ""}
          </div>
          ${this._msg ? html`<div class="warn ok" role="status"><ha-icon icon="mdi:check-circle-outline"></ha-icon><span>${this._msg}</span></div>` : ""}
          ${this._err && !this._form ? html`<div class="err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${this._err}</span></div>` : ""}
        </div>
        ${this._form ? html`
          <div class="scrim2 ${this._closing ? "out" : ""}" @click=${() => this._back()}></div>
          <div class="sheet s2 ${this._closing ? "out" : ""}" role="dialog" aria-label="Add away time">
            <div class="grab"></div>
            <div class="sh-head">
              <div class="sh-title">Add away time</div>
              <div class="sh-sub">Whole days. The away lights run while the building is empty.</div>
            </div>
            <div class="field">
              <span class="f-label">Starts</span>
              <span class="chips">
                <button class="chip ${today ? "on" : ""}" aria-pressed=${today ? "true" : "false"} ?disabled=${busy}
                  @click=${() => { haptic("selection"); this._start = ""; }}>Today</button>
                ${this._date("start", today ? "" : r.start, r.today)}
              </span>
            </div>
            <div class="field">
              <span class="f-label">Ends</span>
              <span class="chips">
                ${AWAY_LENGTHS.map(([n, label]) => html`<button class="chip ${this._len === n ? "on" : ""}" aria-pressed=${this._len === n ? "true" : "false"} ?disabled=${busy}
                  @click=${() => { haptic("selection"); this._len = n; this._end = ""; }}>${label}</button>`)}
                ${this._date("end", this._len ? "" : this._end, r.start)}
              </span>
            </div>
            <div class="sum ${!r.end ? "todo" : bad ? "bad" : ""}" role="status"><ha-icon icon=${bad ? "mdi:alert-outline" : AWAY_ICON}></ha-icon><span>${sum}</span></div>
            ${this._err ? html`<div class="err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${this._err}</span></div>` : ""}
            <button class="opt now" ?disabled=${busy || !r.end || bad} @click=${() => this._add()}>
              <ha-icon class="o-ic" icon=${today ? AWAY_ICON : "mdi:calendar-check-outline"}></ha-icon>
              <span class="o-text"><b>${today ? "Start away" : "Schedule"}</b></span>
              ${this._busy === "add" ? html`<span class="spin"></span>` : ""}
            </button>
            <button class="cancel" ?disabled=${busy} @click=${() => this._back()}>Back</button>
          </div>` : ""}`;
    }
    static get styles() {
      return [...super.styles, awayBoxCss, css`
        .sec, .f-label { font-size: 12px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--secondary-text-color); }
        .sec { padding: 6px 4px 0; }
        .item.per { cursor: default; }
        .item.per:active:not(:disabled) { transform: none; background: var(--bg); }
        .item.per.cur:active:not(:disabled) { background: var(--soft); }
        .item.per.cur .it-ic { color: var(--cad-away); }
        .item:disabled { opacity: .55; }
        .rm { width: 34px; height: 34px; margin: -6px -4px -6px 0; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--soft2); }
        .rm ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
        .rm:active:not(:disabled) { background: color-mix(in srgb, var(--danger) 16%, transparent); }
        .rm:disabled { opacity: .5; }
        .warn.ok ha-icon { color: var(--cad-on); }
        .field { display: flex; flex-direction: column; padding: 2px 4px; }
        .chip { cursor: pointer; }
        .chip:disabled { opacity: .55; }
        .chip.date { position: relative; display: inline-flex; align-items: center; gap: 5px; padding-left: 9px; }
        .chip.date ha-icon { --mdc-icon-size: 15px; }
        .chip.date input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: none; opacity: 0; cursor: pointer;
          -webkit-appearance: none; appearance: none; }
        .chip.date:focus-within { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
        .sum { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 12px; font-size: 13px; line-height: 18px; background: var(--soft); }
        .sum ha-icon { --mdc-icon-size: 18px; flex-shrink: 0; color: var(--cad-away); }
        .sum.todo { color: var(--secondary-text-color); }
        .sum.todo ha-icon { color: inherit; }
        .sum.bad ha-icon { color: var(--cad-hold); }
      `];
    }
  }
  if (!customElements.get("station-cadence-away")) customElements.define("station-cadence-away", CadenceAway);

  /* ================================================================== */
  /* The music picker: search Spotify for a playlist or an album; before */
  /* anything is typed, the account's own. It changes nothing: it gives  */
  /* back what was picked, {uri, name, image, type}, or null. For any    */
  /* card: window.openCadenceMusicPicker({hass, entity (the SpotifyPlus  */
  /* player), title, sub, go (the button), note (under it), from}).      */
  /* ================================================================== */
  const MUSIC = { playlist: ["Playlists", "search_playlists", "get_playlist_favorites"], album: ["Albums", "search_albums", "get_album_favorites"] };
  const SEARCH_WAIT = 350, SPOTIFY_MS = 15000;
  const cover = (src) => html`<span class="cover"><ha-icon icon="mdi:music-note-outline"></ha-icon>${src ? html`<img src=${src} alt="" loading="lazy" @error=${(e) => e.target.remove()} />` : ""}</span>`;
  const coverCss = css`
    .cover { position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; flex-shrink: 0; overflow: hidden; border-radius: 8px; background: var(--soft2); }
    .cover ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); }
    .cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .pl { padding: 7px 10px 7px 7px; border-color: transparent; background: var(--soft); }
    .pl .it-name { font-size: 14.5px; line-height: 19px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
    .pl .it-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  `;
  class CadenceMusicPicker extends CadenceSheet {
    static get properties() { return { _type: { state: true }, _q: { state: true }, _found: { state: true }, _pick: { state: true }, _tight: { state: true } }; }
    constructor() { super(); this._type = "playlist"; this._q = ""; this._had = new Map(); }
    connectedCallback() {
      super.connectedCallback();
      // an open keyboard covers the bottom of the page: stay in what is left of it
      const vv = window.visualViewport;
      this._fit = () => {
        if (!vv || vv.scale !== 1) return;
        Object.assign(this.style, { top: `${vv.offsetTop}px`, bottom: "auto", height: `${vv.height}px` });
        this._tight = vv.height < 480;
      };
      vv?.addEventListener("resize", this._fit);
      vv?.addEventListener("scroll", this._fit);
      this._fit();
      this._look();
    }
    disconnectedCallback() {
      window.visualViewport?.removeEventListener("resize", this._fit);
      window.visualViewport?.removeEventListener("scroll", this._fit);
      clearTimeout(this._wait);
      this.resolve?.(null);   // (nothing when it has been answered)
      super.disconnectedCallback();
    }
    firstUpdated() { if (matchMedia("(pointer: fine)").matches) this.renderRoot.querySelector("input").focus(); }   // (on a phone the keyboard would hide the account's own)
    /* _found: {items}, {err: true}, or null while it looks. What comes back late, for other words, is kept but not shown */
    async _look() {
      const type = this._type, q = this._q.trim(), key = `${type} ${q}`, o = this.opts;
      this._key = key;
      this._found = this._had.get(key) || null;
      if (this._found) return;
      const data = { entity_id: o.entity, ...(q ? { criteria: q, limit_total: 30 } : { limit_total: 50, sort_result: true }) };
      let timer, found;
      try {
        const res = await Promise.race([
          o.hass.callWS({ type: "call_service", domain: "spotifyplus", service: MUSIC[type][q ? 1 : 2], service_data: data, return_response: true }),
          new Promise((_, no) => { timer = setTimeout(() => no(new Error("no answer")), SPOTIFY_MS); }),
        ]);
        const list = res?.response?.result?.items;
        if (!Array.isArray(list)) throw new Error("no list in the answer");
        found = { items: list.map((i) => i?.album || i).filter((i) => i?.uri && i.name).map((i) => this._item(i, type)) };
        this._had.set(key, found);
      } catch (err) {
        console.warn("[station-cadence-view] spotify", err);
        found = { err: true };
      } finally { clearTimeout(timer); }
      if (key === this._key) this._found = found;
    }
    _item(i, type) {
      const n = type === "album" ? i.total_tracks : i.tracks?.total;
      const by = type === "album" ? (i.artists || []).map((a) => a?.name).filter(Boolean).join(", ") : i.owner?.display_name;
      return { uri: i.uri, name: String(i.name), type, image: i.image_url || i.images?.[0]?.url || "", sub: [n ? `${n} song${n === 1 ? "" : "s"}` : "", by].filter(Boolean).join(" · ") };
    }
    _typed(q) {
      this._q = q;
      clearTimeout(this._wait);
      this._key = this._found = this._pick = null;   // (what is picked is always in sight)
      this._wait = setTimeout(() => this._look(), q.trim() ? SEARCH_WAIT : 0);
    }
    _clear() { haptic("selection"); this._typed(""); this.renderRoot.querySelector("input").focus(); }
    _kind(type) {
      if (type === this._type) return;
      haptic("selection");
      clearTimeout(this._wait);
      this._type = type;
      this._pick = null;
      this._look();
    }
    _use() {
      if (!this._pick || this._closing) return;
      haptic("medium");
      const { uri, name, image, type } = this._pick;
      this.resolve({ uri, name, image, type });
      this._close();
    }
    render() {
      const o = this.opts, f = this._found, q = this._q.trim(), what = MUSIC[this._type][0].toLowerCase();
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet pick ${this._tight ? "tight" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-modal="true" aria-label=${o.title}>
          <div class="grab"></div>
          <div class="sh-head"><div class="sh-title">${o.title}</div>${o.sub ? html`<div class="sh-sub">${o.sub}</div>` : ""}</div>
          <label class="find">
            <ha-icon icon="mdi:magnify"></ha-icon>
            <input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="100" placeholder="Search Spotify" aria-label="Search Spotify ${what}"
              .value=${this._q} @input=${(e) => this._typed(e.target.value)} @keydown=${(e) => { if (e.key === "Enter") e.target.blur(); }} />
            ${this._q ? html`<button class="x" @click=${() => this._clear()} aria-label="Clear the search"><ha-icon icon="mdi:close"></ha-icon></button>` : ""}
          </label>
          <div class="kinds" role="group" aria-label="What to look for">${Object.entries(MUSIC).map(([type, [name]]) => html`
            <button class=${type === this._type ? "on" : ""} aria-pressed=${type === this._type ? "true" : "false"} @click=${() => this._kind(type)}>${name}</button>`)}</div>
          <div class="list" aria-busy=${f ? "false" : "true"}>
            ${!f ? html`<div class="say" role="status"><span class="spin"></span>${q ? "Searching" : `Getting your saved ${what}`}</div>`
            : f.err ? html`<div class="say" role="alert">Spotify did not answer<button class="chip" @click=${() => this._look()}>Try again</button></div>`
            : !f.items.length ? html`<div class="say" role="status">${q ? `No ${what} found for “${q}”` : `No saved ${what}. Search for one above.`}</div>`
            : html`${q ? "" : html`<div class="sec">Saved ${what}</div>`}${f.items.map((i) => {
              const on = i.uri === this._pick?.uri;
              return html`
                <button class="item pl ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => { haptic("selection"); this._pick = i; }}>
                  ${cover(i.image)}<span class="it-text"><span class="it-name">${i.name}</span>${i.sub ? html`<span class="it-sub">${i.sub}</span>` : ""}</span>
                  ${on ? html`<ha-icon class="check" icon="mdi:check"></ha-icon>` : ""}
                </button>`;
            })}`}
          </div>
          ${this._tight && !this._pick ? "" : html`<div class="foot">
            <button class="use" ?disabled=${!this._pick} @click=${() => this._use()}>${o.go || "Use this"}</button>
            ${o.note ? html`<div class="sh-sub">${o.note}</div>` : ""}
          </div>`}
        </div>`;
    }
    static get styles() {
      return [...super.styles, coverCss, css`
        :host { z-index: 10001; }
        .pick { position: absolute; height: min(86%, 720px); max-height: none; }
        .find { display: flex; align-items: center; gap: 10px; height: 46px; flex-shrink: 0; padding: 0 6px 0 12px; border-radius: 12px; background: var(--soft); box-shadow: inset 0 0 0 1px var(--soft2); }
        .find:focus-within { box-shadow: inset 0 0 0 2px var(--cad-on); }
        .find > ha-icon { --mdc-icon-size: 21px; flex-shrink: 0; color: var(--secondary-text-color); }
        .find input { flex: 1; min-width: 0; height: 100%; padding: 0; border: none; outline: none; background: none; font: inherit; font-size: 16px; color: inherit; }   /* (16px: an iPhone zooms in on anything smaller) */
        .find input::placeholder { color: var(--secondary-text-color); opacity: 1; }
        .x { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; flex-shrink: 0; padding: 0; border-radius: 50%; }
        .x ha-icon { --mdc-icon-size: 19px; color: var(--secondary-text-color); }
        .kinds { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; flex-shrink: 0; padding: 3px; border-radius: 11px; background: var(--soft); }
        .kinds button { padding: 7px; border-radius: 8px; font-size: 13.5px; line-height: 18px; color: var(--secondary-text-color); }
        .kinds .on { background: var(--bg); color: inherit; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.2), 0 0 0 1px var(--soft2); }
        .list { flex: 1; }
        .pl { flex-shrink: 0; background: none; }
        .pl.on { background: color-mix(in srgb, var(--cad-on) 16%, transparent); }
        .sec { padding: 4px 4px 0; font-size: 12px; font-weight: 600; color: var(--secondary-text-color); }
        .say { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 36px 16px; text-align: center; font-size: 13.5px; line-height: 19px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
        .foot { flex-shrink: 0; text-align: center; }
        .use { width: 100%; padding: 13px; border-radius: 12px; font-size: 15px; line-height: 20px; font-weight: 600; background: var(--cad-on-deep); color: #fff; overflow-wrap: anywhere; }
        .use:active:not(:disabled) { filter: brightness(.92); }
        .use:disabled { background: var(--soft2); color: var(--secondary-text-color); cursor: default; }
        @media (min-width: 768px) { .pick { height: min(720px, calc(100% - 48px)); overflow: hidden; } }
        .tight { height: calc(100% - 8px); gap: 6px; padding-bottom: 8px; }   /* a keyboard is open: the room is for what is found */
        .tight .grab, .tight .sh-sub { display: none; }
        .tight .kinds button { padding: 4px; }
        .tight .use { padding: 9px; }
      `];
    }
  }
  if (!customElements.get("station-cadence-music-picker")) customElements.define("station-cadence-music-picker", CadenceMusicPicker);
  window.openCadenceMusicPicker = (opts) => new Promise((resolve) => {
    document.querySelector("station-cadence-music-picker")?.remove();
    const el = Object.assign(document.createElement("station-cadence-music-picker"), { opts, resolve });
    applyTheme(el, opts.from || document.querySelector("home-assistant"));
    document.body.appendChild(el);
  });

  /* ================================================================== */
  /* Chapter playlists (Cadence 0.35.0+): what each chapter plays, a     */
  /* line for each playlist it has; a press changes it, for good.        */
  /* ================================================================== */
  const playlistsOf = (sid) => `sensor.cadence_${sid ? `${sid}_` : ""}playlists`;
  const chaptersOf = (hass, sid) => { const list = hass?.states?.[playlistsOf(sid)]?.attributes?.chapters; return Array.isArray(list) ? list : []; };
  class CadencePlaylists extends CadenceSheet {
    static get properties() { return { _asking: { state: true }, _msg: { state: true } }; }
    disconnectedCallback() {
      if (this._asking) document.querySelector("station-cadence-music-picker")?.remove();
      super.disconnectedCallback();
    }
    get list() { return this.m ? chaptersOf(this.card._hass, this.sid) : []; }
    willUpdate() { if (!this.list.length) this._close(); }   // Cadence stopped, or the last playlist was taken out
    /* the chapters in the order of today, then those that are not on today: [{chapter, name, when}] */
    get _rows() {
      const m = this.m, h = this.card._hass, hide = this.card._hides(this.sid), at = (r) => r.start || r.nominal;
      return this.list.map((c) => {
        const times = [...m.timeline, ...m.after].filter((r) => c.rows.includes(r.id) && at(r)).map(at).sort();
        return { c, name: hide ? hide.name(c.name) : c.name, first: times[0] || "~", when: times.map((t) => fmtT(h, t)).join(", ") || "Not today" };
      }).sort((a, b) => (a.first < b.first ? -1 : a.first > b.first ? 1 : 0));
    }
    async _change(c, line, name) {
      if (this._busy || this._asking) return;
      haptic("selection");
      this._err = this._msg = null;
      this._asking = true;
      const of = line.name || (c.lines.length > 1 ? "Usual" : "");
      const got = await window.openCadenceMusicPicker({
        hass: this.card._hass, entity: line.entity_id, from: this.card, title: name, sub: `${of ? `${of} playlist · now` : "Now"} ${line.label || "without a name"}`,
        go: `Use for ${name}`, note: `Plays from the next time ${name} starts`,
      });
      this._asking = false;
      if (!got || !this.isConnected || this._closing) return;
      this._busy = `${c.id} ${line.choice}`;
      const res = await this.card._asked({ command: "playlist", chapter_id: c.id, choice: line.choice, media_id: got.uri, media_title: got.name, media_image: got.image }, this.sid, () => this.isConnected && !this._closing);
      if (!res) return;
      this._busy = null;
      haptic(res.ok ? "success" : "failure");
      this[res.ok ? "_msg" : "_err"] = saying(res);
    }
    render() {
      if (!this.list.length) return html``;
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet s1 ${this._asking ? "under" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-modal="true" aria-label="Chapter playlists">
          <div class="grab"></div>
          <div class="sh-head">
            <div class="sh-title">Chapter playlists${this.who ? ` · ${this.who}` : ""}</div>
            <div class="sh-sub">A change stays until someone changes it again</div>
          </div>
          ${this._err ? html`<div class="err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._err}</div>` : ""}
          ${this._msg ? html`<div class="warn ok" role="status"><ha-icon icon="mdi:check"></ha-icon><span>${this._msg}</span></div>` : ""}
          <div class="list">
            ${this._rows.map(({ c, name, when }) => html`
              <div class="ch"><i class="dot" style="--c:${c.color || "var(--soft2)"}"></i><b>${name}</b><span>${when}</span></div>
              ${c.lines.length > 1 ? html`<div class="warn many"><ha-icon icon="mdi:information-outline"></ha-icon><span>This chapter has more than one playlist. Which one plays can depend on the date, time of day, occupancy or light.</span></div>` : ""}
              ${c.lines.map((l) => {
                const many = c.lines.length > 1, sub = l.name || (many ? "Usual" : "");
                return html`
                  <button class="item pl" ?disabled=${!!this._busy} @click=${() => this._change(c, l, name)} aria-label=${`Change ${l.label || "the playlist"}, ${name}${sub ? `, ${sub}` : ""}`}>
                    ${cover(l.image)}<span class="it-text"><span class="it-name">${l.label || "A playlist without a name"}</span>${sub ? html`<span class="it-sub">${sub}</span>` : ""}</span>
                    ${many && l.today ? html`<span class="tag">Plays today</span>` : ""}
                    ${this._busy === `${c.id} ${l.choice}` ? html`<span class="spin"></span>` : html`<ha-icon class="go" icon="mdi:chevron-right"></ha-icon>`}
                  </button>`;
              })}`)}
          </div>
        </div>`;
    }
    static get styles() {
      return [...super.styles, coverCss, css`
        .list > * { flex-shrink: 0; }
        .item:disabled { opacity: .55; }
        .ch { display: flex; align-items: baseline; gap: 8px; padding: 8px 4px 0; font-size: 14px; line-height: 19px; }
        .ch .dot { width: 10px; height: 10px; }
        .ch b { min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
        .ch span { flex-shrink: 0; font-size: 12.5px; color: var(--secondary-text-color); }
        .many, .warn.ok { background: color-mix(in srgb, var(--cad-on) 10%, transparent); }
        .many ha-icon, .warn.ok ha-icon { color: var(--cad-on); }
        .warn span { min-width: 0; overflow-wrap: anywhere; }
        .tag { text-transform: none; letter-spacing: 0; font-size: 11px; line-height: 19px; color: inherit; background: color-mix(in srgb, var(--cad-on) 20%, transparent); }
      `];
    }
  }
  if (!customElements.get("station-cadence-playlists")) customElements.define("station-cadence-playlists", CadencePlaylists);

  /* ================================================================== */
  /* The card                                                            */
  /* ================================================================== */
  class CadenceView extends Base {
    static get properties() {
      return { _config: { state: true }, _zopen: { state: true }, _tick: { state: true }, _toastMsg: { state: true }, _busy: { state: true } };
    }

    static getStubConfig() { return { zones: { type: "grid", columns: 1, square: false, cards: [] } }; }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Invalid configuration");
      const old = this._config, hide = hiding(config.hide_text), skip = skipOf(config), others = STORY(config), alone = config.storyline != null;
      // the storyline of the card's own keys: `storyline`, else the one its `entity` is named for, else null, the first
      const named = sidOf(config.entity), own = alone ? others[0].id : named ?? null;
      if (alone && named !== undefined && named !== own) throw new Error("entity and storyline name two different storylines");
      if (!own && config.controls != null) throw new Error('"controls" is for another storyline, or for each in "storylines"; for the first one use "readonly: true"');
      if (config.playlists != null && typeof config.playlists !== "boolean") throw new Error(`"playlists" is true or false, not "${config.playlists}"`);
      if (config.switch_storylines != null && typeof config.switch_storylines !== "boolean") throw new Error(`"switch_storylines" is true or false, not "${config.switch_storylines}"`);
      this._config = { ...config };
      this._hide = hide;
      this._skip = skip;
      this._others = others.filter((s) => s.id !== own);   // the ones beside the card's own, in its timeline (and in the menu, by `switch_storylines`)
      this._stories = new Map(others.map((s) => [s.id, s]));
      if (own && !this._stories.has(own)) this._stories.set(own, storyOf("entity", { ...config, id: own, hide_text: undefined }));   // (what the list says of it holds)
      this._own = this._sid = own;          // _sid: the one shown; the menu sets it
      this._seen = new Map();   // storyline -> {st, m}: its state as last read, and the model made of it
      this._lightIds = countEntities(config.zones || {});
      this._zoneInfo = zoneList(config.zones || {});
      this._motionIds = this._zoneInfo.map((z) => z.motion).filter(Boolean);
      this._actIds = (Array.isArray(config.actions) ? config.actions : []).map((a) => this._actScript(a)).filter(Boolean);
      if (!old || JSON.stringify(old.zones) !== JSON.stringify(config.zones)) this._buildZones();
      this._sayHidden(this.isConnected);
    }
    /* the words left out of a storyline's names: its entry's in `storylines`; for the card's own, the card's */
    _hides(sid = this._sid) { return (sid && this._stories.get(sid)?.hide) || (sid === this._own ? this._hide : null); }
    _skips(sid = this._sid) { return sid ? this._stories.get(sid)?.skip ?? null : this._skip; }
    _sayHidden(here) {
      const words = Object.fromEntries([this._own, ...this._others.map((s) => s.id)].map((sid) => [sid || "", this._hides(sid)?.raw ?? null]));
      if (here || hidden.has(this)) sayHidden(this, here ? words : null);
      else Object.entries(words).forEach(([sid, w]) => { if (w != null) hidden.left[sid] = w; });   // it may never be shown: said all the same
    }
    getCardSize() { return 12; }

    set hass(h) {
      const old = this._hass;
      this._hass = h;
      if (this._zonesEl) this._zonesEl.hass = h;
      if (!old || this._relevant(old, h)) this.requestUpdate();
    }
    get hass() { return this._hass; }
    _relevant(o, n) {
      const beside = (this._others || []).map((s) => this._eid(s.id));   // (the one shown is among ids: any change of it counts)
      const ids = [this._eid(this._own), this._eid(), playlistsOf(this._sid), this._config?.script || DEF.script, ...(this._lightIds || []), ...(this._motionIds || []), ...(this._actIds || []), ...musicPlayers(n, this._eid())];
      return ids.some((id) => o.states[id] !== n.states[id]) || beside.some((id) => o.states[id] !== n.states[id] && besideOf(o.states[id]) !== besideOf(n.states[id])) || o.themes !== n.themes || o.locale !== n.locale;
    }
    /* A storyline (an id, or null for the first) is given to every one of these that reads or commands; left out, it is
       the one shown (_sid). What waits for something takes it when it starts, so a change of _sid never moves it. */
    _eid(sid = this._sid) { return (sid === this._own && this._config?.entity) || statusOf(sid); }
    /* what a storyline is called: as the config says, else as its entity is named ("Cadence (Exterior)"), else by its id. The first is
       "Cadence" beside others, and "" on a card that knows no other and gives it no name: there it needs none */
    _who(sid = this._sid) {
      if (!sid) return (this._own ? "" : this._config?.name) || (this._others?.length ? "Cadence" : "");
      const given = this._stories.get(sid)?.name, fn = String(this._hass?.states?.[this._eid(sid)]?.attributes?.friendly_name || "");
      return given || fn.match(/^Cadence \((.+)\)$/)?.[1] || cap(sid.replace(/_+/g, " ").trim());
    }
    /* what may be done to a storyline, by its `controls`: "all", or "basic" (Resume and Pause).
       On a readonly card Resume is offered of any storyline */
    _may(what, sid = this._sid) {
      const c = sid ? this._stories.get(sid)?.controls : "full";
      return c === "full" || (what === "basic" && c === "basic");
    }
    _mayResume(sid) { return this._ro || this._may("basic", sid); }

    connectedCallback() {
      super.connectedCallback();
      if (this._config) { this._sid = this._own; this._sayHidden(true); }   // opened again: the card's own storyline
      this._t = setInterval(() => this._onTick(), 30000);
      if (this._zonesEl && this._zonesEl.hass !== this._hass) this._zonesEl.hass = this._hass;
      this._wantScroll = true;
      this._scrolledOnce = false;
      this.requestUpdate();
    }
    disconnectedCallback() {
      if (this._config) this._sayHidden(false);
      clearInterval(this._t);
      this._turn = (this._turn || 0) + 1;
      this._busy = false;   // nobody waits for the answer any more
      clearTimeout(this._tt);
      clearTimeout(this._actT);
      clearTimeout(this._trT);
      this._trT = null;
      this._rs?.disconnect();
      this._tlEl = null;
      clearTimeout(this._progT);
      this._prog = false;
      this._menu?.remove();
      this._tplSheet?.remove();
      this._awaySheet?.remove();
      this._listSheet?.remove();
      super.disconnectedCallback();
    }

    _onTick() {
      this._tick = (this._tick || 0) + 1;
      if (this._userAt == null || performance.now() - this._userAt >= RECENTRE_MS) { this._userAt = null; this._wantScroll = true; }
    }

    async _buildZones() {
      const cfg = this._config?.zones;
      if (!cfg) { this._zonesEl = null; this.requestUpdate(); return; }
      const gen = (this._gen = (this._gen || 0) + 1);
      let el;
      try {
        const helpers = await window.loadCardHelpers();
        if (gen !== this._gen) return;
        el = helpers.createCardElement(cfg);
      } catch (err) {
        console.warn("[station-cadence-view] zones", err);
        return;
      }
      el.hass = this._hass;
      el.addEventListener("ll-rebuild", (ev) => { ev.stopPropagation(); this._buildZones(); }, { once: true });
      this._zonesEl = el;
      this.requestUpdate();
    }

    /* ---------- state ---------- */
    _model(sid = this._sid) {
      const st = this._hass?.states?.[this._eid(sid)];
      if (!st || DEAD.includes(st.state)) return { m: null, missing: !st };
      let had = this._seen.get(sid);
      if (had?.st !== st) this._seen.set(sid, (had = { st, m: norm(st.state, shorter(st.attributes || {}, this._hides(sid))) }));
      return { m: had.m };
    }
    /* the storylines beside the card's own whose starts its timeline shows: [{sid, who, lane, track, off, dry, held, heads}]. Their rows are
       worked out once a minute, or when their entity changes; one whose day cannot be read is left out, and the timeline stands; so is one
       with a track and nothing to draw on it */
    _beside(m) {
      const min = Math.floor(Date.now() / 60000);
      return this._others.filter((s) => s.show !== "none").map((s) => {
        const o = this._model(s.id).m, had = this._seen.get(s.id);
        if (!o || o.date !== m.date) return null;
        if (had.min !== min) {
          had.min = min;
          try { had.heads = headsOf(this._hass, o); }
          catch (err) { had.heads = null; if (!tlFailed) { tlFailed = true; console.error("[station-cadence-view] timeline", err); } }
        }
        const track = s.show === "track";
        if (!had.heads || (track && !had.heads.from && !had.heads.list.length)) return null;
        return { sid: s.id, who: this._who(s.id), lane: s.show === "lane", track, off: offTo(o), dry: o.dry_run, held: stateOf(o) === "hold", heads: had.heads };
      }).filter(Boolean);
    }

    willUpdate() {
      const m = this._model().m, on = stateOf(this._model(this._own).m) !== "off";   // what shows, and whether the card's own is on
      // switched on: fold the zones away and show Cadence
      if (on && this._wasOn === false) { this._zopen = false; this._wantScroll = true; }
      this._wasOn = on;
      const held = this._besides().filter((sid) => stateOf(this._model(sid).m) === "hold").length;   // their lines take room from the timeline
      const chKey = `${m?.chapter ? `${m.chapter.id}@${m.chapter.start}` : ""}${held ? ` ${held}` : ""}`;
      if (chKey !== this._chKey) { this._chKey = chKey; this._wantScroll = true; }
      clearTimeout(this._trT);
      const tr = transOf(m);
      this._trT = tr ? setTimeout(() => this.requestUpdate(), Math.min(15000, tr.left + 100)) : null;
    }

    // keep Now in the middle of the timeline's box, unless the user has scrolled it in the last RECENTRE_MS
    updated() {
      const tl = this.renderRoot?.querySelector(".tl");
      if (!tl) return;
      if (tl !== this._tlEl) {
        this._tlEl = tl;
        this._tlH = 0;
        this._rs ||= new ResizeObserver(() => {
          const h = this._tlEl?.clientHeight || 0;
          if (h && !this._tlH) { this._wantScroll = true; this.requestUpdate(); }
          this._tlH = h;
        });
        this._rs.disconnect();
        this._rs.observe(tl);
      }
      const now = tl.querySelector(".k-now"), n = now ? [...tl.querySelectorAll(".row")].indexOf(now) : -1;
      if (n !== this._nowN) { this._nowN = n; this._wantScroll = true; }
      if (!this._wantScroll || this._zones || !tl.clientHeight || (this._userAt != null && performance.now() - this._userAt < RECENTRE_MS)) return;
      this._wantScroll = false;
      if (!now) return;
      let y = now.offsetHeight / 2;
      for (let e = now; e && e !== tl; e = e.offsetParent) y += e.offsetTop;
      const top = Math.round(Math.max(0, Math.min(tl.scrollHeight - tl.clientHeight, y - tl.clientHeight / 2)));
      const smooth = this._scrolledOnce && !this._config.panel_only && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      this._scrolledOnce = true;
      if (Math.abs(top - tl.scrollTop) < 1) return;
      this._prog = true;
      this._mark = top;
      this._progEnd();
      tl.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    }

    /* ---------- actions ---------- */
    _toast(msg, ms = 2600) {
      this._toastMsg = msg;
      clearTimeout(this._tt);
      this._tt = setTimeout(() => (this._toastMsg = null), ms);
    }
    /* what came of a command, with the name of its storyline when that is not the one shown (any more) */
    _tell(sid, msg, ms) { this._toast(sid === this._sid ? msg : `${this._who(sid)}: ${msg}`, ms); }
    /* another storyline, from the menu */
    _show(sid) {
      if (sid === this._sid) return;
      haptic("selection");
      this._sid = sid;
      this._userAt = null;            // another timeline: at Now, at once, whoever scrolled the last one
      this._scrolledOnce = false;
      this._wantScroll = true;
      this.requestUpdate();
    }
    /* A command for the first storyline goes out as it is given; one for another names it. A script passes on only the fields it has: one
       without `storyline` would hand the command to the first, and one without `media_id` the change of a playlist with nothing in it. So
       then nothing is sent. */
    async _call(data, sid = this._sid) {
      const h = this._hass;
      const script = this._config?.script || DEF.script, name = script.split(".")[1];
      if (sid) data = { ...data, storyline: sid };
      const lacks = h.states[script] && ["storyline", "media_id"].find((f) => data[f] && !h.services?.script?.[name]?.fields?.[f]);
      if (lacks) throw new Error(`${script} does not pass "${lacks}" on yet: see the README`);
      return h.states[script]
        ? h.callService("script", name, data)
        : h.callWS({ type: "fire_event", event_type: "cadence_command", event_data: data });
    }
    /* Send, and wait for Cadence's own answer: {ok, message}, from last_command of the storyline it was for. One bound round both: 6 s after the
       press nobody has answered, whether it is the sending or the answer that hangs. null: whoever asked is not there any more. As in cadence-card.js */
    async _asked(data, sid, there) {
      const last = () => this._model(sid).m?.last_command, before = Date.parse(last()?.at) || 0, t0 = Date.now();
      let done = null, look = null;   // done: why it could not be sent; look: again at once
      this._call(data, sid).catch((err) => { console.warn("[station-cadence-view]", data, err); done = { ok: false, message: err?.message || SILENT }; look?.(); });
      while (Date.now() - t0 < 6000) {
        const lc = last();
        if (!there()) return null;
        if (done) return done;
        if (lc?.command === data.command && Date.parse(lc.at) > before) return lc;
        await new Promise((next) => { look = next; setTimeout(next, 200); });
      }
      return { ok: false, message: SILENT };
    }
    /* a command of the card's: what came of it is said as the pop-up says it (`saying`). A later one takes the place of one that waits */
    async _send(data, own, sid = this._sid) {
      const turn = (this._turn = (this._turn || 0) + 1);
      this._busy = true;
      const res = await this._asked(data, sid, () => turn === this._turn);
      if (!res) return;
      this._busy = false;
      haptic(res.ok ? "success" : "failure");
      this._tell(sid, saying(res, this._model(sid).m, own), res.ok ? undefined : 6000);
    }
    get _ro() { return !!this._config?.readonly; }
    /* Cadence paused: its own switch. Off asks for how long; on is at once, as Resume */
    async _pause(sid) {
      const who = this._who(sid);
      const mode = await ask({
        icon: "mdi:pause",
        title: `Pause Cadence${who && who !== "Cadence" ? ` for ${who}` : ""}?`,
        text: `Cadence stops changing ${sid ? who : "lights and music"}. Everything stays as it is now${sid ? "" : "; the light zones open up for hand control"}.`,
        ways: [{ go: "Until I resume it", answer: "off" }, { go: "For the rest of today", answer: "off_today" }],
      }, this);
      if (mode) this._send({ command: "switch", mode }, switching(this._hass, mode), sid);
    }
    _switchOn(sid) {
      haptic("medium");
      this._send({ command: "switch", mode: "on" }, switching(this._hass, "on"), sid);
    }
    _resume(sid) {
      haptic("medium");
      this._send({ command: "resume" }, null, sid);
    }
    /* Start a chapter still to come early, over so many minutes, or at once; the one that is fading in: at once now. Its music comes with it, and
       plays on when it is on already */
    _start(r, min, sid = this._sid, music = "auto") {
      const own = { stands: (m) => m?.chapter?.id === r.id, says: () => (min ? `${r.name} started early, fading over ${min} min` : `${r.name} is on`) };
      this._send({ command: "apply", chapter_id: r.id, variant_key: "", fade_minutes: min, music }, own, sid);
    }
    async _askSkip(r, later, fade, sid = this._sid) {
      const look = { icon: "mdi:skip-next-outline", tone: "var(--cad-on-deep)" }, when = (x) => fmtT(this._hass, x.start || x.nominal);
      const a = await ask({ ...look, title: `Skip to ${r.name}?`, text: `It is on the schedule ${r.start ? "for" : "from"} ${when(r)}. The lights${r.music?.length ? " and music" : ""} change to it.`,
        ways: [...(fade ? [{ go: `Fade over ${fade} min`, answer: { min: fade } }] : []), { go: "Now", answer: { min: 0 } }, ...(later.length > 1 ? [{ go: "Pick another chapter", answer: { pick: true }, quiet: true }] : [])] }, this);
      if (!a?.pick) {
        const music = a && (r.music_new ? await ask({ ...look, ...MUSIC_WHEN, ways: MUSIC_WAYS.map(([go, answer]) => ({ go, answer })) }, this) : "auto");
        if (music) this._start(r, a.min, sid, music);
        return;
      }
      const other = await ask({ ...look, title: "Skip to which chapter?", text: "", ways: later.map((x) => ({ go: `${when(x)} · ${x.name}`, answer: x, quiet: true })) }, this);
      if (other) this._askSkip(other, later, fade, sid);
    }
    /* whether the pop-up can open on another storyline. A cadence-card that takes none would open the first one's, and command that */
    get _sheetTakes() { return window.openCadenceSheet?.storylines === true; }
    _openSheet(tab, e, sid = this._sid) {
      e?.stopPropagation();
      if (this._ro) return;
      haptic("light");
      const raw = this._hides(sid)?.raw, fade = this._skips(sid);   // the pop-up leaves out the same, and starts a chapter in the same way
      const words = { ...(raw == null ? {} : { hide_text: raw }), ...(fade == null ? { skip: false } : fade !== SKIP_FADE ? { skip_fade: fade } : {}) };
      if (sid) {
        const entity = this._eid(sid);   // told when it is a renamed one: the pop-up would look for it by the id
        if (!this._sheetTakes) this._toast(`cadence-card does not open ${this._who(sid)} yet: see the README`, 6000);
        else window.openCadenceSheet({ tab, from: this, storyline: sid, name: this._who(sid), controls: this._stories.get(sid)?.controls || "none", ...(entity === statusOf(sid) ? {} : { entity }), ...words });
        return;
      }
      if (typeof window.openCadenceSheet === "function") window.openCadenceSheet({ tab, from: this, ...words });
      else window.location.hash = tab === "today" ? "#cadence-today" : "#cadence";
    }
    _setZones(open) {
      if (open === this._zopen) return;
      haptic("selection");
      this._zopen = open;
      if (open) {
        const z = this.renderRoot?.querySelector(".zones");
        if (z) z.scrollTop = 0;
      } else {
        this._wantScroll = true;
        setTimeout(() => this.requestUpdate(), 360); // after the fold, once the timeline has its height
      }
    }
    _openMenu(e, sid) {
      haptic("light");
      this._menu?.remove();
      const el = (this._menu = document.createElement("station-cadence-menu"));
      const heading = (sheet) => (this._others.length && this._who(sid)) || (sheet ? this._model(sid).m?.chapter?.name || "Cadence" : "");
      Object.assign(el, { anchor: e.currentTarget.closest(".pill"), lines: () => this._menuLines(sid), heading });
      applyTheme(el, this);
      document.body.appendChild(el);
    }
    _openTemplates(sid = this._sid) {
      if (this._tplSheet?.isConnected || !this._may("all", sid)) return;
      haptic("light");
      const el = document.createElement("station-cadence-templates");
      Object.assign(el, { card: this, sid, who: this._who(sid) });
      applyTheme(el, this);
      document.body.appendChild(el);
      this._tplSheet = el;
    }
    _openAway(e, sid = this._sid) {
      e?.stopPropagation();
      if (this._awaySheet?.isConnected || !this._may("all", sid)) return;
      haptic("light");
      const el = document.createElement("station-cadence-away");
      Object.assign(el, { card: this, sid, who: this._who(sid) });
      applyTheme(el, this);
      document.body.appendChild(el);
      this._awaySheet = el;
    }
    _openPlaylists(sid = this._sid) {
      if (this._listSheet?.isConnected || !this._may("all", sid)) return;
      haptic("light");
      const el = document.createElement("station-cadence-playlists");
      Object.assign(el, { card: this, sid, who: this._who(sid) });
      applyTheme(el, this);
      document.body.appendChild(el);
      this._listSheet = el;
    }
    async _awayEnd(e) {
      e?.stopPropagation();
      const sid = this._sid, a = awayOf(this._model(sid).m);
      if (this._busy || !a || !this._may("all")) return;
      if (await ask(endAwayOpts(a, this._who()), this)) this._send({ command: "away", action: "end" }, null, sid);
    }
    _awayNow(e) {
      e?.stopPropagation();
      if (this._busy || !this._may("all")) return;
      haptic("medium");
      this._send({ command: "away", action: "now" });
    }
    // scroll events are the card's own until 300 ms pass without one, or while the timeline sits on the card's mark with no input since;
    // a pointer, wheel or key hands the timeline to the user at once
    _onTlScroll(tl) {
      if (this._prog) this._progEnd();
      else if (this._mark == null || Math.abs(tl.scrollTop - this._mark) >= 1) this._userAt = performance.now();
    }
    _progEnd() { clearTimeout(this._progT); this._progT = setTimeout(() => { this._prog = false; }, 300); }

    /* ---------- render ---------- */
    render() {
      if (!this._config || !this._hass) return html``;
      const c = this._config;
      // the top of the card and the zones are its own storyline's; the panel is the one shown (see _show)
      const own = this._own, other = this._sid !== own;
      const { m, missing } = this._model(own);
      const st = stateOf(m);
      const on = st !== "off" || !!own;   // another storyline always has its panel: it says when it is paused, or when it is not there
      const zopen = on ? !!this._zopen : !other;
      this._zones = zopen;
      const tiles = Array.isArray(c.actions);
      const pg = len(c.panel_gap), zg = len(c.zones_gap);
      const zgap = !/^0(px)?$/.test(zg);
      const foot = !!c.zones_footer;
      const dark = !!this._hass.themes?.darkMode;
      const cls = `wrap ${on ? "is-on" : "is-off"} ${!on && other ? "strip-on" : ""} ${zopen ? "zopen" : ""} ${zgap ? "zgap" : ""} ${foot ? "has-foot" : ""} ${dark ? "dark" : ""}`;
      const toast = this._toastMsg ? html`<div class="toast ${this._stories.size ? "whole" : ""}" role="status">${this._toastMsg}</div>` : "";
      const panel = () => { const p = this._model().m; return p ? this._panel(p, stateOf(p)) : this._notRunning(); };
      if (c.panel_only) return on || other ? html`<div class="wrap is-on" style="--h:${c.height || "100%"}"><div class="slot panel-slot">${panel()}</div>${toast}</div>` : html``;
      return html`
        <div class=${cls} style="--h:${c.height || DEF.height};--gap-panel:${pg};--gap-zones:${zg}">
          ${tiles ? this._tiles(m, st, zopen, missing) : on ? this._switch(m, st, zopen) : ""}
          ${on ? "" : html`<div class="slot strip-slot">${this._strip(m, st, missing)}</div>`}
          ${on || other ? html`<div class="slot panel-slot" ?inert=${zopen}>${panel()}</div>` : ""}
          <div class="slot zones" ?inert=${!zopen} aria-hidden=${zopen ? "false" : "true"} @scroll=${(e) => this._onZScroll(e)}><div class="ztop" aria-hidden="true"></div>${this._zonesEl || ""}${foot ? this._foot() : ""}</div>
          ${toast}
        </div>`;
    }

    /* the storylines that do not show */
    _besides() { return [this._own, ...this._others.map((s) => s.id)].filter((sid) => sid !== this._sid); }
    /* a line for each other storyline that was changed by hand, with a Resume of its own */
    _heldLines() {
      return this._besides().map((id) => {
        const m = this._model(id).m, who = this._who(id);
        if (stateOf(m) !== "hold") return "";
        const left = holdLeft(m);
        return html`
          <div class="o-hold"><span>${who} was changed by hand${left == null ? "" : ` · ${holdSpan(left)} left`}${m.dry_run ? html`<span class="o-dry"> · dry run</span>` : ""}</span>
            ${this._mayResume(id) ? html`<div class="pill amber"><button class="p-go" ?disabled=${this._busy} @click=${() => this._resume(id)} aria-label=${`Resume ${who}`}><span class="p-ic"><ha-icon icon="mdi:play"></ha-icon></span>Resume</button></div>` : ""}</div>`;
      });
    }

    /* ---------- the action button ---------- */
    /* what there is to undo on a storyline, the most urgent first: {name, icon, amber, run}, or null */
    _undo(m, sid) {
      const st = stateOf(m);
      if (!m) return null;
      if (st === "off") return !this._may("basic", sid) ? null : { name: "Resume", icon: "mdi:play", amber: true, run: () => this._switchOn(sid) };
      if (st === "hold" && this._mayResume(sid)) return { name: "Resume", icon: "mdi:play", amber: true, run: () => this._resume(sid) };
      return this._unskip(m, sid);
    }
    /* the way back from a chapter that was started early, until its own time */
    _unskip(m, sid) {
      const row = byHand(m);
      if (!row || this._skips(sid) == null || awayOf(m)?.active || !(transOf(m) || isEarly(row))) return null;
      return { name: "Undo skip", icon: "mdi:calendar-clock", run: () => { haptic("medium"); this._send({ command: "schedule" }, null, sid); } };
    }
    /* the menu's lines, as it stands now: [{key, icon, name, sub, run}]; one without `run` is grey. What the card may not do is left out */
    _menuLines(sid) {
      const m = this._model(sid).m, h = this._hass, st = stateOf(m), off = st === "off", a = awayOf(m), fade = this._skips(sid), out = [];
      const add = (key, icon, name, sub, run) => out.push({ key, icon, name, sub, run });
      if (m) {
        const row = byHand(m), later = laterOf(m), unskip = this._unskip(m, sid), why = off ? "Not while paused" : a?.active ? "Not while Away is on" : "";
        if (st === "hold" && unskip) add("schedule", unskip.icon, unskip.name, "Back to the schedule", unskip.run);
        if (fade != null && !why && row && transOf(m)) add("finish", "mdi:fast-forward", "Finish the fade now", `${row.name} is fading in`, () => { haptic("medium"); this._start(row, 0, sid); });
        else if (fade != null) {
          const nx = later[0];
          if (why || !nx) add("skip", "mdi:skip-next", "Skip chapter", why || "No more chapters today");
          else add("skip", "mdi:skip-next", "Skip chapter", `Next is ${nx.name}, ${fmtT(h, nx.start || nx.nominal)}`, () => this._askSkip(nx, later, fade, sid));
        }
        if (this._may("basic", sid)) {
          add("hold", "mdi:pin-outline", "Hold chapter", "Coming later");
          if (off) add("pause", "mdi:pause", "Pause", cap(offText(h, m)));
          else add("pause", "mdi:pause", "Pause", `Stop changing ${sid ? this._who(sid) : "lights and music"}`, () => this._pause(sid));
        }
        if (this._may("all", sid)) {
          if (m.templates?.length) add("template", "mdi:calendar-sync-outline", "Switch template", m.template ? `Today is ${m.template}` : "No template today", () => this._openTemplates(sid));
          if (this._config.playlists !== false && chaptersOf(h, sid).length) add("playlist", "mdi:playlist-music", "Change playlist", "What a chapter plays", () => this._openPlaylists(sid));
          if (a?.configured) add("away", AWAY_ICON, "Away", a.active || awayNext(a) ? awayHint(h, a) : "Set when nobody is here", () => this._openAway(null, sid));
        }
      }
      if (this._config.switch_storylines) this._besides().forEach((id) => {
        const o = this._model(id).m;
        add(`show-${id || "first"}`, "mdi:swap-horizontal", `Show ${this._who(id)}`, !o ? "Not running" : stateOf(o) === "off" ? cap(offText(h, o)) : o.chapter?.name || "Nothing scheduled now", () => this._show(id));
      });
      if (m && this._may("basic", sid)) add("more", "mdi:dots-horizontal", "More", "Coming later");
      return out;
    }
    /* the button itself: the menu, or the undo while there is one, with the menu on its arrow. "" where there is nothing to do */
    _pill(sid) {
      const u = this._undo(this._model(sid).m, sid), menu = this._menuLines(sid).some((l) => l.run), who = sid ? ` ${this._who(sid)}` : "";
      if (!u && !menu) return "";
      const icon = (name) => html`<span class="p-ic"><ha-icon .icon=${name}></ha-icon></span>`, stop = (e) => e.stopPropagation();   // (the strip under it is a button too)
      return html`
        <div class="pill ${u?.amber ? "amber" : ""}" @click=${stop} @keydown=${stop}>
          ${u ? html`<button class="p-go" ?disabled=${this._busy} @click=${() => this._busy || u.run()} aria-label=${`${u.name}${who}`}>${icon(u.icon)}${u.name}</button>` : ""}
          ${menu ? html`<button class="p-more ${u ? "arrow" : ""}" @click=${(e) => this._openMenu(e, sid)} aria-haspopup="dialog" aria-label=${u ? `More actions${who}` : `Actions${who}`}>${u ? "" : html`${icon("mdi:gesture-tap")}Actions`}<ha-icon icon="mdi:chevron-down"></ha-icon></button>` : ""}
        </div>`;
    }

    /* Away in the panel: the banner while a period runs, one line while one is queued, else nothing (the
       menu is the way in). Both open the Away sheet. The top row only names it: the
       Cadence tile reads "Away until …" while a period runs. */
    _awayNote(m) {
      const a = awayOf(m), looks = !this._ro && !this._may("all");   // looks: by its `controls` the card only shows it
      if (!a) return "";
      const open = this._ro || looks ? null : (e) => this._openAway(e);
      if (a.active) return awayBox(this._hass, a, looks ? {} : { busy: this._busy, end: (e) => this._awayEnd(e), now: (e) => this._awayNow(e), open });
      const q = awayNext(a);
      if (!q) return "";
      const txt = awayFrom(this._hass, q);
      if (looks) return html`<div class="awayq looks"><ha-icon icon=${AWAY_ICON}></ha-icon><span>${txt}</span></div>`;
      return html`
        <button class="awayq" @click=${open} aria-label=${`${txt}. Open Away mode`}>
          <ha-icon icon=${AWAY_ICON}></ha-icon><span>${txt}</span><ha-icon class="aq-go" icon="mdi:chevron-right"></ha-icon>
        </button>`;
    }
    /* one-line strip above the zones while the first storyline is paused (or Cadence is missing) */
    _strip(m, st, missing) {
      const color = m ? STATE_COLOR[st] : "var(--cad-off)";
      const icon = m ? STATE_ICON[st] : "mdi:robot-off-outline";
      const primary = this._who(null) || "Cadence", secondary = m ? offUnder(primary, this._hass, m) : missing ? "Status sensor not found" : "Not running";
      const tap = () => this._openSheet("now", null, null);
      return html`
        <ha-card class="strip" role="button" tabindex="0" style="--sc:${color}"
          aria-label=${`${primary}, ${secondary}. Open Cadence`}
          @click=${tap} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } }}>
          <div class="s-icon"><ha-icon .icon=${icon}></ha-icon>${m?.dry_run ? html`<span class="badge" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : ""}</div>
          <div class="s-text">
            <span class="s-name">${primary}</span>
            <span class="s-sub">${secondary}</span>
          </div>
          ${(m && this._pill(null)) || html`<ha-icon class="s-go" icon="mdi:chevron-right"></ha-icon>`}
        </ha-card>`;
    }

    /* the timeline's rows: {heads, lanes: how many, tracks: the storylines that have one, body} */
    _timeline(m, nowMin, beside) {
      const h = this._hass, own = rowsOf(h, m), heads = own.filter(isHead), groups = [];
      const rows = beside.length ? weave(own, beside) : own, lanes = beside.filter((o) => o.lane).length, tracks = beside.filter((o) => o.track);
      musicPlan(heads, h, nowMin).forEach((mi, i) => { heads[i].mi = mi; });
      const lead = new Set(heads);
      rows.forEach((x) => { if (lead.has(x) || x.k === "day" || !groups.length) groups.push([]); groups[groups.length - 1].push(x); });
      // what runs from yesterday, in a line at the top: last night's last chapter (one that began after midnight has a row of its
      // own instead), or the default, which nothing carries over: it runs on
      const ch = m.chapter, nx = m.next, on = isDefault(ch?.id) && String(ch.start) < String(m.date);
      const co = m.carry_over?.since ? null : m.carry_over || (on ? { name: ch.name, until: nx?.at && !nx.pending && String(nx.at).slice(0, 10) === m.date ? nx.at : null } : null);
      const runs = !!co?.until && nowMin != null && minOf(co.until) > nowMin, hush = runs && offBy(offTo(m), isDefault(nx?.id) && nx.pending ? null : minOf(co.until));
      const until = co?.until && !hush ? fmtT(h, co.until) : "";
      const pre = heads.length && !lead.has(groups[0][0]) && groups[0].some((x) => x.k === "ev");
      const carry = (on && !until) || hush ? `← ${co.name} from yesterday`   // (hush: it is paused at that time, so nothing ends or starts then)
        : runs ? `← ${co.name} from yesterday runs until ${isDefault(nx?.id) && nx.pending ? `${nx.name} starts` : until}`
        : !pre ? "" : co?.name ? `← ${co.name} from yesterday${until ? `, until ${until}` : ""}` : "← From yesterday";
      return { heads, lanes, tracks, body: html`
        ${m.events && m.events_dropped > 0 ? html`<div class="dropped" role="listitem">${m.events_dropped} earlier event${m.events_dropped === 1 ? "" : "s"} not shown</div>` : ""}
        ${carry ? html`<div class="carry" role="listitem">${carry}</div>` : ""}
        ${heads.length ? "" : html`<div class="empty" role="listitem">No chapters today${m.template ? "" : ": no template runs"}.</div>`}
        ${groups.map((g) => html`
          <div class="chap ${g[0].k === "day" ? "tmr" : !lead.has(g[0]) ? "pre" : g[0].cur ? "cur" : ""}" role="none" style=${lead.has(g[0]) ? `--c:${g[0].r.color || "var(--rail-done)"}` : ""}>
            ${g[0].cur && !tracks.length ? html`<i class="brace" aria-hidden="true"><i></i><i></i></i>` : ""}
            ${g.map((x) => this._row(m, x, nowMin))}
          </div>`)}` };
    }

    /* (paused, only another storyline has a panel) */
    _panel(m, st) {
      const h = this._hass, off = st === "off";
      const aw = awayOf(m)?.active;
      const now = nowParts(h);
      const nowMin = now.date === m.date ? now.min : null;
      // a timeline that cannot be built falls back to one without the other storylines, then to an older Cadence's rows, then to none:
      // the hero still draws
      const beside = this._sid === this._own ? this._beside(m) : [];
      let tl = { heads: [], lanes: 0, tracks: [], body: "" };
      for (const build of [beside.length && (() => this._timeline(m, nowMin, beside)), () => this._timeline(m, nowMin, []), () => this._timeline(older(m), nowMin, [])]) {
        if (!build) continue;
        try { tl = build(); break; }
        catch (err) { if (!tlFailed) { tlFailed = true; console.error("[station-cadence-view] timeline", err); } }
      }
      const cur = tl.heads.find((x) => x.cur);
      const color = STATE_COLOR[st];
      const endMin = !cur || cur.k === "dfl" || cur.open ? null : cur.end ? cur.end.min : cur.b;   // no bar while the chapter has no known end, nor for the default
      const frac = endMin != null && nowMin != null ? Math.max(0, Math.min(1, (nowMin - cur.a) / Math.max(1, endMin - cur.a))) : null;
      const pres = off ? null : presOf(h, m);
      const tr = off ? null : transOf(m), trTo = tr && (m.transition.label || m.chapter?.name);
      const kick = st === "hold" ? "by hand" : aw ? "away" : tr ? "transitioning" : isEarly(byHand(m)) ? "started early" : "";
      const inp = (this._inp ||= { handleEvent: () => { this._prog = false; this._mark = null; }, passive: true });
      const dry = m.dry_run ? html`<span class="dry" title="Cadence logs what it would do and leaves the building alone">Dry run</span>` : "";
      return html`
        <ha-card class="panel ${this._ro ? "ro" : ""}" style="--sc:${color}${tl.lanes ? `;--lw:${tl.lanes * 22}px` : ""}${tl.tracks.length ? `;--tw:${tl.tracks.length * 22}px` : ""}">
          <div class="hero">
            <div class="h-top">
              <button class="h-icon ${st} ${tr ? "ring" : ""}" @click=${(e) => this._openSheet("now", e)}
                aria-label=${`${tr ? `Transitioning${trTo ? ` to ${trTo}` : ""}, ${Math.max(1, Math.ceil(tr.left / 60000))} min left. ` : ""}Open Cadence`}>
                ${tr ? html`<svg class="h-ring" viewBox="0 0 44 44" style="--c:${m.chapter?.color || cur?.r.color || "var(--sc)"}"><circle cx="22" cy="22" r="20"/><circle class="h-arc" cx="22" cy="22" r="20" stroke-dasharray=${RING} stroke-dashoffset=${RING * (1 - tr.done)}/></svg>` : ""}
                <ha-icon .icon=${STATE_ICON[st]}></ha-icon>
              </button>
              ${off ? html`<div class="h-text"><span class="h-line"><span class="h-name">${this._who() || "Cadence"}</span>${dry}</span><span class="h-why">${switchText(h, m)}</span></div>` : html`<div class="h-text">
                <span class="h-kicker">${kick ? html`<span class="k-pre">Cadence · </span><span class="k-st">${kick}</span>` : html`<span class="k-st">Cadence</span>`}</span>
                <span class="h-line">
                  <span class="h-name">${m.chapter ? m.chapter.name : "Nothing scheduled now"}</span>
                  ${m.variant && m.chapter ? html`<span class="h-var"><i class="dot" style="--c:${m.chapter.color || cur?.r.color || "var(--sc)"}"></i>${m.variant.label}</span>` : ""}
                  ${dry}
                </span>
              </div>`}
              ${this._pill(this._sid)}
            </div>
            ${cur && frac != null && !off ? html`
              <div class="prog" style="--c:${cur.r.color}" aria-label=${`${cur.r.name}: ${Math.round(frac * 100)}% through`}>
                <span class="p-t">${minLabel(h, cur.a)}</span>
                <div class="p-bar"><div class="p-fill" style="width:${frac * 100}%"></div><div class="p-dot" style="left:${frac * 100}%"></div></div>
                <span class="p-t">${cur.end ? fmtT(h, cur.end.by) : minLabel(h, cur.b % 1440)}</span>
              </div>` : ""}
            ${pres ? html`<div class="pres pr-${m.presence.state}"><ha-icon .icon=${pres[0]}></ha-icon><span>${pres[1]}</span></div>` : ""}
            ${!off && musicText(m) ? html`<div class="pres music"><ha-icon icon="mdi:music-note-outline"></ha-icon><span>${musicText(m)}</span></div>` : ""}
            ${st === "hold" ? html`
              <div class="h-hold" role="group" aria-label="Changed by hand">
                <span class="hb-what">${holdWhat(m.hold)}</span>
                <span class="hb-line">${holdLine(h, m)}</span>
                ${holdThen(h, m) ? html`<span class="hb-then">${holdThen(h, m)}</span>` : ""}
              </div>` : ""}
            ${this._awayNote(m)}
            ${this._heldLines()}
          </div>
          <div class="tl-head">
            <div class="tl-left">
              <span class="tl-title">Today</span>
              ${m.template || m.templates?.length ? html`<span class="tl-tpl">${m.template || "No template"}</span>` : ""}
            </div>
          </div>
          ${tl.tracks.length ? this._trackHead(tl.tracks) : ""}
          <div class="tl${tl.lanes ? " laned" : ""}${tl.tracks.length ? " tracked" : ""}" @scroll=${(e) => this._onTlScroll(e.currentTarget)} @wheel=${inp} @pointerdown=${inp} @keydown=${inp} role="list" aria-label="Today's chapters">${tl.body}</div>
        </ha-card>`;
    }

    /* another storyline whose entity is not there (its Cadence is stopped, or the storyline was removed) */
    _notRunning() {
      return html`
        <ha-card class="panel" style="--sc:var(--cad-off)">
          <div class="hero"><div class="h-top"><span class="h-icon away"><ha-icon icon="mdi:robot-off-outline"></ha-icon></span><div class="h-text"><span class="h-name">${this._who()} is not running</span></div>${this._pill(this._sid)}</div></div>
        </ha-card>`;
    }

    /* an audio zone by its name, without the words the card leaves out, nor those of the storyline shown */
    _zone(id) { return [...new Set([this._hide, this._hides()])].reduce((name, hide) => (hide ? hide.name(name) : name), String(friendly(this._hass, id))); }
    _music(mi) {
      if (!mi) return "";
      const h = this._hass;
      const zones = (mi.fades || []).map((a) => `${this._zone(a.entity_id).replace(/([a-z])([A-Z])/g, "$1 $2")} ${Math.round(a.volume * 100)}%`).join(" · ");
      if (mi.type === "start") {
        return html`
          <div class="mus start">
            ${mi.image ? html`<img class="cover" src=${mi.image} alt="" loading="lazy" referrerpolicy="no-referrer" />` : html`<ha-icon class="m-ic" icon="mdi:music-note"></ha-icon>`}
            <span class="m-text"><b>${mi.label}</b>${mi.shuffle ? html`<ha-icon class="m-shuf" icon="mdi:shuffle-variant" title="Shuffle"></ha-icon>` : ""}</span>
          </div>
          ${zones ? html`<span class="b-meta m-zones"><ha-icon icon="mdi:volume-high"></ha-icon>${mi.mins ? `Fades up over ${dur(Math.round(mi.mins))} · ` : ""}${zones}</span>` : ""}
          ${mi.failed ? html`<span class="b-meta m-fail"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>Did not start</span>${mi.error ? html`<span class="m-err">${musicError(mi.error)}</span>` : ""}` : ""}
          ${mi.off ? html`<span class="b-meta m-on"><ha-icon icon="mdi:music-note-off-outline"></ha-icon>${mi.off === "paused" ? "Paused" : "Not playing"}</span>` : ""}`;
      }
      if (mi.type === "off") return html`<span class="b-meta m-on"><ha-icon icon="mdi:music-note-off-outline"></ha-icon>${mi.label} is ${mi.paused ? "paused" : "not playing"}</span>`;
      if (mi.type === "on") return html`<span class="b-meta m-on"><ha-icon icon="mdi:music-note-outline"></ha-icon>${mi.label} plays on</span>`;
      if (mi.type === "stop") return html`<span class="b-meta m-on"><ha-icon icon="mdi:music-note-off-outline"></ha-icon>Music stops</span>`;
      if (mi.type === "zones") return html`<span class="b-meta m-on"><ha-icon icon="mdi:volume-high"></ha-icon>${mi.label ? `${mi.label} · ` : ""}${zones}</span>
        ${mi.off ? html`<span class="b-meta m-on"><ha-icon icon="mdi:music-note-off-outline"></ha-icon>Music ${mi.off}</span>` : ""}`;
      return "";
    }

    /* the lanes beside a row's band: what each runs from this row's time to the next one's */
    _lanes(x) {
      return !x.ln ? "" : html`<div class="lanes">${x.ln.map((l) => html`<div class="lane">${l ? html`<i class="${l.top ? "top" : ""} ${l.low ? "low" : ""} ${l.part ? "ends" : ""}" style="--l:${l.c || "var(--rail-done)"}${l.part ? `;--part:${l.part}` : ""}"></i>` : ""}</div>`)}</div>`;
    }
    /* above the timeline, once: whose the tracks are, in their order, and what is so of each: its rows do not say it */
    _trackHead(tracks) {
      return html`<div class="tk-head">${tracks.map((o) => {
        const so = [o.dry && "dry run", o.off != null ? offUnder(o.who, this._hass, this._model(o.sid).m) : o.held && "by hand"].filter(Boolean).map((w) => ` · ${w}`).join("");
        return html`<span class="tk-o"><span class="tk-w">${o.who}</span>${so ? html`<span class="tk-s">${so}</span>` : ""}</span>`;
      })}</div>`;
    }
    /* the tracks at a row's right edge: what each runs from this row's time to the next one's, and a dot where it starts */
    _tracks(x) {
      return !x.tk ? "" : html`<div class="tracks">${x.tk.map((l) => html`<div class="track ${l?.ahead ? "ahead" : ""}" style=${l && !l.low && l.c ? `--l:${l.c}` : ""}>${l?.line ? html`<i class="${l.low ? "low" : ""} ${l.part ? "ends" : ""}" style=${l.part ? `--part:${l.part}` : ""}></i>` : ""}${l?.dot ? html`<b></b>` : ""}</div>`)}</div>`;
    }
    /* a start on a track: its name and its time, beside the line and nothing at the left. The heading says whose it is; a screen reader is
       told here, as on a line */
    _trackRow(x) {
      const p = x.parts[0], s = p.hs[0], ahead = x.band === "ahead", when = x.top ? "" : startOf(this._hass, s), gone = offAt(p, x);
      const says = `${p.who}: ${[s.r.name, when].filter(Boolean).join(", ")}${gone ? " · Cadence paused" : ""}${p.dry ? " · dry run" : ""}`, cls = `mk ${s.cur || x.top ? "on" : ""}`;
      const body = html`<span class="tk-n">${s.r.name}</span>${when ? html`<span class="tk-t">${when}</span>` : ""}`;
      return html`
        <div class="row k-mk on-track ${ahead ? "b-ahead" : ""} b-${x.left || x.band} ${x.left ? "" : "first"} ${x.top ? "top" : ""} ${gone ? "gone" : ""}" role="listitem" data-t=${x.t}>
          <div class="gutter"></div>
          <div class="band"><span class="node"></span></div>${this._lanes(x)}
          <div class="blk">${this._ro ? html`<span class=${cls} role="img" aria-label=${says}>${body}</span>`
            : html`<button class=${cls} @click=${(e) => this._openSheet("today", e, p.sid)} aria-label=${`${says}. Open ${p.who}`}>${body}</button>`}</div>${this._tracks(x)}
        </div>`;
    }
    /* other storylines' starts at one time: a dot for each, whose they are and their names; a press opens that storyline. In a dry
       run each says so: Cadence changes nothing there, and these must not say that lights are on */
    _markRow(x) {
      const h = this._hass, ahead = x.band === "ahead", when = (s) => (x.top ? "" : startOf(h, s));
      return html`
        <div class="row k-mk b-${x.band}" role="listitem" data-t=${x.t}>
          <div class="gutter"><span class="t">${when(x.parts[0].hs[0])}</span></div>
          <div class="band"><span class="node"></span></div>${this._lanes(x)}
          <div class="blk">${x.parts.map((p) => {
            const names = p.hs.map((s) => s.r.name).join(", "), off = offAt(p, x) ? " · Cadence paused" : "", dry = p.dry ? " · dry run" : "";
            const body = html`<span class="dots">${p.hs.map((s) => html`<i class="dot" style="--c:${s.r.color || "var(--rail-done)"}"></i>`)}</span><span class="mk-t"><span class="mk-w">${p.who}</span><span class="mk-n"> · ${names}${off}</span>${dry ? html`<span class="mk-d">${dry}</span>` : ""}</span>`;
            const cls = `mk ${p.hs.some((s) => s.cur) ? "on" : ""}`;   // what it runs now
            return this._ro ? html`<span class=${cls}>${body}</span>`
              : html`<button class=${cls} @click=${(e) => this._openSheet("today", e, p.sid)} aria-label=${`${p.who}: ${p.hs.map((s) => [s.r.name, when(s)].filter(Boolean).join(", ")).join("; ")}${off}${dry}. Open ${p.who}`}>${body}</button>`;
          })}</div>${this._tracks(x)}
        </div>`;
    }

    _row(m, x, nowMin) {
      const h = this._hass;
      if (x.k === "mk") return x.on == null ? this._markRow(x) : this._trackRow(x);
      const cls = `row k-${x.k} b-${x.band}${x.e?.type === "hold" ? " e-hold" : ""}`;
      if (x.k === "now") return html`
        <div class=${cls} role="listitem" data-t=${x.t}>
          <div class="gutter" role="img" aria-label=${`Now, ${fmtT(h, x.t)}`}><span class="now-pill" aria-hidden="true">Now</span></div>
          <div class="band"><span class="node"></span></div>${this._lanes(x)}<div class="blk"></div>${this._tracks(x)}
        </div>`;
      if (x.k === "day") {
        const d = fmtDay(h, x.date), tpl = x.template && `${x.template}${x.pending ? " · may change" : ""}`;
        return html`
          <div class=${cls} role="listitem" data-t=${x.t}>
            <div class="gutter"></div>
            <div class="band"><span class="node"></span></div>${this._lanes(x)}
            <div class="blk"><span class="d-lbl">Tomorrow${d ? ` · ${d}` : ""}</span>${tpl ? html`<span class="d-tpl">${tpl}</span>` : ""}<i class="d-rule"></i></div>${this._tracks(x)}
          </div>`;
      }
      if (x.k === "dfl") {   // the default beneath, where it takes over: its name, and nothing else
        const { r } = x;
        return html`
          <div class="${cls} ${r.pending ? "wait" : ""}" role="listitem" data-t=${x.t} style=${x.tmr ? `--c:${r.color || "var(--rail-done)"}` : ""}>
            <div class="gutter"><span class="t">${startOf(h, x)}</span></div>
            <div class="band"><span class="node"></span></div>${this._lanes(x)}
            <div class="blk"><span class="ev-rest">${r.name}</span></div>${this._tracks(x)}
          </div>`;
      }
      if (x.k !== "ch" && x.k !== "tch") {
        const [icon, lead, rest] = x.k === "sun" ? [`mdi:weather-sunset-${x.which === "sunrise" ? "up" : "down"}`, "", cap(x.which)] : evWords(h, x.e, (id) => this._zone(id));
        return html`
          <div class=${cls} role="listitem" data-t=${x.t}>
            <div class="gutter"><span class="t">${fmtT(h, x.t)}</span></div>
            <div class="band"><span class="node"><ha-icon .icon=${icon}></ha-icon></span></div>${this._lanes(x)}
            <div class="blk">${lead ? html`<b class="ev-lead">${lead}</b><span class="ev-rest">${rest ? ` · ${rest}` : ""}</span>` : html`<span class="ev-rest">${rest}</span>`}</div>${this._tracks(x)}
          </div>`;
      }
      const { r, a, b, cur, past, from, end, open, mi } = x, off = offTo(m), next = x.next && !offAt({ off }, x);
      const [kIcon, kText] = KIND[r.kind] || KIND.clock;
      const moved = from !== a;   // waiting, its earliest time gone by
      const left = b == null ? "" : dur(b - (nowMin ?? a));
      const long = open ? "ends when it is ready" : b == null ? "" : dur(b - a);   // nothing while nobody can say
      // a start by the sun that light can bring forward (Cadence 0.25.0+), until it has started: so its length is not known either
      const sooner = r.light_from ? `${fmtT(h, r.start || r.nominal)}, or sooner from ${fmtT(h, r.light_from)}` : "";
      let meta;
      if (cur) meta = `since ${minLabel(h, a)}${offBy(off, end ? end.min : b) ? "" : end ? (end.by ? ` · ends by ${fmtT(h, end.by)}` : ` · until ${end.name} starts`) : open ? ` · ${long}` : left ? ` · ${left} left` : ""}`;
      else if (past) meta = `until ${minLabel(h, b % 1440)}`;
      else if (r.pending) meta = `${kText} · ${!r.latest ? `from ${minLabel(h, from)}` : moved ? `by ${fmtT(h, r.latest)}` : `${minLabel(h, a)} to ${fmtT(h, r.latest)}`}`;
      else if (r.kind === "clock") meta = `${long || kText}${r.fade >= 1 ? ` · ${Math.round(r.fade)} min fade` : ""}`;
      else meta = sooner || `${kText}${long ? ` · ${long}` : ""}`;
      if (r.by && !(cur && r.by === "hand")) meta += ` · ${BY[r.by] || `on ${r.by}`}`;
      const forced = r.forced && r.variants.find((v) => v.key === r.forced);   // (by its key: two labels may read alike with words left out)
      const vars = r.variants.length > 1 && !past ? r.variants : cur && m.variant ? [m.variant] : [];
      return html`
        <div class="${cls} ${past ? "past" : ""} ${r.pending ? "wait" : ""}" role="listitem" data-t=${x.t} style=${x.k === "tch" ? `--c:${r.color}` : ""}>
          <div class="gutter"><span class="t">${startOf(h, x)}</span></div>
          <div class="band"><span class="node"></span></div>${this._lanes(x)}
          <div class="blk">
            <div class="b-top">
              <span class="b-name">${r.name}</span>
              ${next ? html`<span class="tag">Next</span>` : r.held_by && !cur ? html`<span class="tag">Held</span>` : ""}
            </div>
            <span class="b-meta ${meta === sooner ? "whole" : ""}"><ha-icon .icon=${kIcon}></ha-icon>${meta}</span>
            ${this._music(mi)}
            ${vars.length ? html`
              <div class="vars">${vars.map((v) => {
                const on = (cur && m.variant?.key === v.key) || (!!r.forced && (forced ? v === forced : v.label === r.forced));
                return html`<span class="var ${on ? "on" : ""}">${v.label}</span>`;
              })}</div>` : ""}
          </div>${this._tracks(x)}
        </div>`;
    }

    /* ---------- tile row (config `actions`) ---------- */
    _lit() {
      const h = this._hass;
      const ids = this._lightIds || [];
      let lit = 0, lights = 0;
      ids.forEach((id) => {
        const s = h.states[id]?.state;
        if (isLit(s)) { lit += 1; const n = parseInt(s, 10); if (!isNaN(n)) lights += n; }
      });
      return { lit, lights, n: ids.length };
    }
    _actScript(a) {
      if (a?.entity) return a.entity;
      const t = a?.tap_action || {};
      const s = String(t.perform_action || t.service || "");
      return s.startsWith("script.") ? s : null;
    }
    async _runAction(a, i) {
      const t = a.tap_action || {};
      if (!t.action || t.action === "none") return;
      if (t.confirmation) {
        const cf = typeof t.confirmation === "object" ? t.confirmation : {};
        const yes = await ask({ icon: a.icon, title: cf.title || `${a.name || "Run this"}?`, text: cf.text || "", go: cf.go || a.name || "OK", tone: tone(a.color) }, this);
        if (!yes) return;
      } else haptic("light");
      const svc = t.perform_action || t.service;
      if ((t.action === "perform-action" || t.action === "call-service") && svc) {
        const [d, s] = svc.split(".");
        const target = t.target && Object.keys(t.target).length ? t.target : undefined;
        this._act = { i, at: Date.now() };
        this.requestUpdate();
        clearTimeout(this._actT);
        this._actT = setTimeout(() => this.requestUpdate(), 1600);
        try { await this._hass.callService(d, s, t.data || t.service_data || {}, target); }
        catch (err) { this._act = null; this.requestUpdate(); haptic("failure"); this._toast(err?.message || `${a.name || "That"} did not work`); }
        return;
      }
      const ev = new Event("hass-action", { bubbles: true, composed: true });
      ev.detail = { config: { ...a, tap_action: { ...t, confirmation: false } }, action: "tap" };
      this.dispatchEvent(ev);
    }

    /* stamped line under the open zone list: lights, occupancy, time since an occupancy sensor changed */
    _onZScroll(e) {
      const z = e.currentTarget;
      const on = z.scrollTop > 2;
      if (on !== z.classList.contains("scrolled")) z.classList.toggle("scrolled", on);
    }
    _foot() {
      const h = this._hass;
      const { lit, lights, n } = this._lit();
      const mot = (this._zoneInfo || []).filter((z) => z.motion && h.states[z.motion] && !DEAD.includes(h.states[z.motion].state));
      const occ = mot.filter((z) => h.states[z.motion].state === "on").length;
      let last = null;
      mot.forEach((z) => {
        const t = Date.parse(h.states[z.motion].last_changed);
        if (!isNaN(t) && (!last || t > last.t)) last = { t, z };
      });
      const lTxt = !n ? "" : !lit ? "All lights off" : lights ? `${lights} light${lights === 1 ? "" : "s"} · ${lit}/${n} zones` : `${lit} of ${n} zones lit`;
      const mins = last ? Math.max(0, Math.floor((Date.now() - last.t) / 60000)) : null;
      const ago = mins == null ? "" : mins < 1 ? "just now" : `${dur(mins)} ago`;
      const oTxt = mot.length ? `${occ ? `${occ} occupied` : "All vacant"}${ago ? ` · ${ago}` : ""}` : "";
      const oLabel = last ? `${oTxt}. Last change: ${last.z.title || friendly(h, last.z.motion)}, ${ago}` : oTxt;
      return html`
        <div class="zfoot">
          ${lTxt ? html`<span class="zf"><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon><span>${lTxt}</span></span>` : html`<span></span>`}
          ${oTxt ? html`<span class="zf" title=${oLabel} aria-label=${oLabel}><ha-icon icon="mdi:motion-sensor"></ha-icon><span>${oTxt}</span></span>` : ""}
        </div>`;
    }

    /* one row of equal tiles: Light Zones / Cadence (double wide) and one tile per action */
    _tiles(m, st, zopen, missing) {
      const acts = this._config.actions || [];
      return html`
        <div class="tiles" style="--cols:${2 + acts.length}">
          ${this._zoneTile(m, st, zopen, missing)}
          ${acts.map((a, i) => this._actTile(a, i))}
        </div>`;
    }
    /* names what is hidden: Light Zones while Cadence shows, Cadence while the zones show; and Cadence all the time while the card's own
       storyline has no panel to swap with: a press opens its pop-up then, and it is the switch that brings the zones back */
    _zoneTile(m, st, zopen, missing) {
      const h = this._hass;
      const { lit, lights, n } = this._lit();
      const zTitle = this._config.zones_title || DEF.zonesTitle;
      const zSub = n ? (lit ? `${lit} of ${n} lit${lights ? ` · ${lights} lights` : ""}` : "All zones off") : "Tap to show";
      const own = this._own, who = this._who(own) || "Cadence", on = !!own || (!!m && st !== "off");   // whether it swaps with a panel
      let cName, cSub;
      if (!m) { cName = who; cSub = missing && !own ? "Status sensor not found" : "Not running"; }
      else if (st === "off") { cName = who; cSub = offUnder(who, h, m); }
      else {
        const aw = awayOf(m)?.active ? m.away : null;
        cName = m.chapter ? `${m.chapter.name}${m.variant ? ` · ${m.variant.label}` : ""}` : who;
        cSub = st === "hold" ? holdShort(m)
          : aw ? awayUntil(h, aw, false)
          : st === "idle" ? "Nothing scheduled"
          : `Running${m.next?.at && !m.next.pending ? ` · until ${fmtT(h, m.next.at)}` : ""}`;
      }
      const color = m ? STATE_COLOR[st] : "var(--cad-off)";
      const icon = m ? STATE_ICON[st] : "mdi:robot-off-outline";
      const showCad = zopen || !on;
      const tap = () => (on ? this._setZones(!zopen) : this._openSheet("now", null, own));
      const label = showCad ? (on ? `Show Cadence: ${cName}, ${cSub}` : `${cName}, ${cSub}. Open Cadence`) : `Show ${zTitle}: ${zSub}`;
      return html`
        <ha-card class="tile wide ${showCad ? "flip" : ""}" role="button" tabindex="0" style="--sc:${color}" aria-label=${label}
          @click=${tap} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } }}>
          <div class="face zon" aria-hidden=${showCad ? "true" : "false"}>
            <div class="t-icon z ${lit ? "lit" : ""}"><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon><span class="t-badge"><ha-icon icon="mdi:chevron-down"></ha-icon></span></div>
            <span class="t-name">${zTitle}</span>
            <span class="t-sub ${lit ? "on" : ""}">${zSub}</span>
          </div>
          <div class="face cad" aria-hidden=${showCad ? "false" : "true"}>
            <div class="t-icon c"><ha-icon .icon=${icon}></ha-icon>${m?.dry_run ? html`<span class="t-badge dry" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : on ? html`<span class="t-badge"><ha-icon icon="mdi:chevron-up"></ha-icon></span>` : ""}</div>
            <span class="t-name">${cName}</span>
            <span class="t-sub">${cSub}</span>
          </div>
        </ha-card>`;
    }

    _actTile(a, i) {
      const scr = this._actScript(a);
      let run = false;
      if (this._act?.i === i) {
        run = Date.now() - this._act.at < 1500 || (scr && this._hass.states[scr]?.state === "on");
        if (!run) this._act = null;
      }
      const go = () => this._runAction(a, i);
      return html`
        <ha-card class="tile act ${run ? "run" : ""}" role="button" tabindex="0" style="--tc:${tone(a.color)}" aria-label=${a.name || a.icon || "Action"}
          @click=${go} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }}>
          <div class="face">
            <div class="t-icon"><ha-icon .icon=${a.icon || "mdi:gesture-tap"}></ha-icon></div>
            ${a.name ? html`<span class="t-name">${a.name}</span>` : ""}
            ${a.secondary ? html`<span class="t-sub">${a.secondary}</span>` : ""}
          </div>
        </ha-card>`;
    }

    /* one card on top that alternates: Light Zones while Cadence shows, Cadence while the zones show */
    _switch(m, st, zopen) {
      const h = this._hass;
      const ids = this._lightIds || [];
      let lit = 0, lights = 0;
      ids.forEach((id) => {
        const s = h.states[id]?.state;
        if (isLit(s)) { lit += 1; const n = parseInt(s, 10); if (!isNaN(n)) lights += n; }
      });
      const zTitle = this._config.zones_title || DEF.zonesTitle;
      const zSub = ids.length ? (lit ? `${lit} of ${ids.length} zones lit${lights ? ` · ${lights} lights` : ""}` : "All zones off") : "Tap to show";
      const who = this._who(this._own) || "Cadence";
      const cPrimary = m?.chapter && st !== "off" ? `${m.chapter.name}${m.variant ? ` · ${m.variant.label}` : ""}` : who;
      const aw = awayOf(m)?.active ? m.away : null;
      const pres = m?.presence && m.presence.state !== "in_use" ? presOf(h, m) : null;   // empty or fading off says more than what is next
      const cSub = !m ? "Not running" : st === "off" ? offUnder(who, h, m) : st === "hold" ? holdShort(m) : aw ? `${awayUntil(h, aw)} · ${awayLine(h, aw)}` : pres ? pres[1]
        : st === "idle" ? "Nothing scheduled now" : ["Running", nextShort(h, m)].filter(Boolean).join(" · ");
      const flip = () => this._setZones(!zopen);
      return html`
        <ha-card class="switch" role="button" tabindex="0" style="--sc:${STATE_COLOR[st]}"
          aria-label=${zopen ? `Show Cadence: ${cPrimary}, ${cSub}` : `Show ${zTitle}: ${zSub}`}
          @click=${flip} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}>
          <div class="face zon" aria-hidden=${zopen ? "true" : "false"}>
            <div class="z-icon ${lit ? "on" : ""}"><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon></div>
            <div class="s-text"><span class="s-name">${zTitle}</span><span class="s-sub ${lit ? "on" : ""}">${zSub}</span></div>
            <span class="z-chev"><ha-icon icon="mdi:chevron-down"></ha-icon></span>
          </div>
          <div class="face cad" aria-hidden=${zopen ? "false" : "true"}>
            <div class="s-icon"><ha-icon .icon=${STATE_ICON[st]}></ha-icon>${m?.dry_run ? html`<span class="badge" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : ""}</div>
            <div class="s-text"><span class="s-name">${cPrimary}</span><span class="s-sub">${cSub}</span></div>
            <span class="z-chev"><ha-icon icon="mdi:chevron-down"></ha-icon></span>
          </div>
        </ha-card>`;
    }

    static get styles() {
      return [hostVars, awayBoxCss, css`
        :host { display: block; }
        .wrap { position: relative; display: flex; flex-direction: column; gap: 8px; height: var(--h); min-height: 320px; }
        .slot { min-height: 0; }

        /* fold: panel <-> zones share the space; strip slides in above */
        .panel-slot { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; transition: flex-grow .32s cubic-bezier(.3,.9,.3,1), opacity .25s, margin .32s cubic-bezier(.3,.9,.3,1); }
        .zones { flex: 0.0001 1 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; opacity: 0;
          transition: flex-grow .32s cubic-bezier(.3,.9,.3,1), opacity .25s, margin .32s cubic-bezier(.3,.9,.3,1); margin-top: -8px; }
        .zones::-webkit-scrollbar { display: none; }
        .zopen .panel-slot { flex-grow: 0.0001; opacity: 0; }
        .zopen .zones { flex-grow: 1; opacity: 1; margin-top: 0; }
        .is-off .zones { transition: none; }
        .strip-slot { max-height: 0; opacity: 0; overflow: hidden; margin-bottom: -8px; flex-shrink: 0;
          transition: max-height .32s cubic-bezier(.3,.9,.3,1), opacity .25s, margin .32s; }
        .zopen .strip-slot, .strip-on .strip-slot { max-height: 110px; opacity: 1; margin-bottom: 0; }
        /* Cadence on: the switch card on top, then whichever body is open */
        .is-on > .switch { order: 0; }
        .is-on > .zones { order: 1; }
        .is-on > .panel-slot { order: 2; }
        .is-on.zopen > .panel-slot { margin-top: -8px; }
        /* bottom space under each body, set apart: panel_gap under the Cadence card, zones_gap under the zone list */
        .wrap:not(.zopen) > .panel-slot { margin-bottom: var(--gap-panel, 0px); }
        .zopen > .zones { margin-bottom: var(--gap-zones, 0px); }
        .zgap .zones::after { content: ""; display: block; height: 6px; }
        /* soft fade at the top of the zone list, only once it is scrolled */
        .ztop { position: sticky; top: 0; z-index: 3; height: 22px; margin-bottom: -22px; pointer-events: none; opacity: 0; transition: opacity .2s ease;
          background: linear-gradient(to bottom, var(--primary-background-color, #fafafa) 10%, rgba(250,250,250,0)); }
        .zones.scrolled .ztop { opacity: 1; }
        /* the zones card sizes to its rows (it would fill the slot), so the footer lands after the last zone */
        .has-foot .zones > :not(.ztop):not(.zfoot) { height: auto !important; }
        /* stamped status line at the end of the zone list (zones_footer): scrolls with it, no card */
        .zfoot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 10px 18px;
          user-select: none; -webkit-user-select: none;
          font-size: 12px; font-weight: 700; letter-spacing: .05em; line-height: 16px; font-variant-caps: all-small-caps; font-variant-numeric: tabular-nums;
          color: rgba(0,0,0,.36); text-shadow: 0 1px 0 rgba(255,255,255,.9), 0 -1px 0 rgba(0,0,0,.06); }
        .dark .zfoot { color: rgba(255,255,255,.3); text-shadow: 0 -1px 0 rgba(0,0,0,.75), 0 1px 0 rgba(255,255,255,.05); }
        .zf { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; }
        .zf > span { overflow: hidden; text-overflow: ellipsis; }
        .zf ha-icon { --mdc-icon-size: 15px; flex-shrink: 0; filter: drop-shadow(0 1px 0 rgba(255,255,255,.9)); }
        .dark .zf ha-icon { filter: drop-shadow(0 -1px 0 rgba(0,0,0,.75)); }
        @media (prefers-reduced-motion: reduce) { .panel-slot, .zones, .strip-slot { transition: none; } }

        ha-card { -webkit-tap-highlight-color: transparent; }

        /* strip + switch card (row look, like the zone rows) */
        .strip { display: flex; align-items: center; gap: 12px; }
        .strip, .switch { padding: 10px 14px; min-height: 62px; cursor: pointer; flex-shrink: 0;
          user-select: none; -webkit-user-select: none; transition: transform .1s ease; }
        .strip:active, .switch:active { transform: scale(.99); }
        .strip:focus-visible, .switch:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
        .switch { display: grid; align-items: center; overflow: hidden; }
        .face { grid-area: 1 / 1; display: flex; align-items: center; gap: 12px; min-width: 0;
          transition: opacity .2s ease, transform .32s cubic-bezier(.3,.9,.3,1); }
        .face.cad, .zopen .face.zon { opacity: 0; pointer-events: none; }
        .face.cad { transform: translateY(12px); }
        .zopen .face.zon { transform: translateY(-12px); }
        .zopen .face.cad { opacity: 1; transform: none; pointer-events: auto; }
        @media (prefers-reduced-motion: reduce) { .face { transition: none; } }
        .s-icon, .z-icon { position: relative; width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
        .s-icon { color: var(--sc); background: color-mix(in srgb, var(--sc) 16%, transparent); }
        .s-icon ha-icon, .z-icon ha-icon { --mdc-icon-size: 22px; }
        .badge { position: absolute; right: -3px; bottom: -3px; width: 17px; height: 17px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          background: var(--warning-color, #ffa600); color: #000; box-shadow: 0 0 0 2px var(--bg); }
        .badge ha-icon { --mdc-icon-size: 11px; }
        .s-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .s-name { font-size: 15px; font-weight: 600; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .s-sub { font-size: 12.5px; line-height: 17px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .s-sub.on { color: color-mix(in srgb, var(--lamp) 50%, var(--primary-text-color)); }
        .s-go { color: var(--secondary-text-color); --mdc-icon-size: 22px; }
        /* until when Cadence is paused is never cut: the words take a second line */
        .strip .s-text { flex: 1 1 auto; }
        .strip .s-sub, .tile.wide .cad .t-sub { white-space: normal; text-wrap: balance; }
        .z-icon { background: rgba(150,150,150,.1); color: var(--secondary-text-color); transition: background-color .3s, color .3s; }
        .z-icon.on { background: rgba(255,152,0,.18); color: #ff9800; }
        .z-chev { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--soft2);
          flex-shrink: 0; transition: transform .3s cubic-bezier(.3,.9,.3,1); }
        .z-chev ha-icon { --mdc-icon-size: 24px; }

        /* tile row (config: actions): equal tiles in the mushroom vertical look */
        .tiles { order: -1; flex-shrink: 0; display: grid; grid-template-columns: repeat(var(--cols, 5), minmax(0, 1fr)); gap: 8px; }
        .tile { position: relative; display: grid; min-width: 0; aspect-ratio: 1 / 1; padding: 8px 2px; cursor: pointer;
          user-select: none; -webkit-user-select: none; transition: transform .1s ease; }
        .tile.wide { grid-column: span 2; aspect-ratio: auto; overflow: hidden; }
        .tile:active { transform: scale(.96); }
        .tile:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
        .tile .face { grid-area: 1 / 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
          min-width: 0; text-align: center; transition: opacity .2s ease, transform .32s cubic-bezier(.3,.9,.3,1); }
        .tile .face.cad, .tile.flip .face.zon { opacity: 0; pointer-events: none; }
        .tile .face.cad { transform: translateY(10px); }
        .tile.flip .face.zon { transform: translateY(-10px); }
        .tile.flip .face.cad { opacity: 1; transform: none; pointer-events: auto; }
        .t-icon { position: relative; width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: var(--tc); background: color-mix(in srgb, var(--tc) 18%, transparent); transition: background-color .3s, color .3s; }
        .t-icon ha-icon { --mdc-icon-size: 21px; }
        .t-icon.z { --tc: var(--secondary-text-color); background: rgba(150,150,150,.1); }
        .t-icon.z.lit { --tc: #ff9800; background: rgba(255,152,0,.18); }
        .t-icon.c { --tc: var(--sc); }
        .t-badge { position: absolute; right: -4px; top: -4px; width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          background: var(--tc); color: var(--bg); box-shadow: 0 0 0 2px var(--bg); }
        .t-badge ha-icon { --mdc-icon-size: 12px; }
        .t-badge.dry { background: var(--warning-color, #ffa600); color: #000; }
        .t-name { max-width: 100%; font-size: 13px; font-weight: 600; line-height: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .t-sub { max-width: 100%; margin-top: -5px; font-size: 11px; line-height: 14px; color: var(--secondary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .t-sub.on { color: color-mix(in srgb, var(--lamp) 50%, var(--primary-text-color)); }
        .tile.run .t-icon::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid var(--tc);
          border-right-color: transparent; border-bottom-color: transparent; animation: t-rot .9s linear infinite; }
        @keyframes t-rot { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .tile .face { transition: none; } .tile.run .t-icon::after { animation: none; } }

        /* Cadence panel */
        .panel { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
        /* readonly: what is left names things and opens nothing */
        .ro .ab-btns, .ro .aq-go { display: none; }
        .ro .h-icon, .ro .awayq { pointer-events: none; }
        .hero { padding: 10px 12px 10px 14px; display: flex; flex-direction: column; gap: 8px; }
        .h-top { display: flex; align-items: center; gap: 10px; }
        .h-icon { position: relative; width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          color: var(--sc); background: color-mix(in srgb, var(--sc) 14%, transparent); border: none; padding: 0; cursor: pointer; transition: transform .1s; }
        .h-icon:active { transform: scale(.92); }
        .h-icon ha-icon { --mdc-icon-size: 20px; }
        .h-ring { position: absolute; inset: -4px; width: 44px; height: 44px; transform: rotate(-90deg); fill: none; stroke: var(--soft2); stroke-width: 3.5; }
        .h-arc { stroke: var(--c); stroke-linecap: round; transition: stroke-dashoffset .6s; }
        .h-text { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; }
        /* the state word first: "Cadence · " wraps out of sight (one line tall) when both do not fit */
        .h-kicker { display: flex; flex-flow: row-reverse wrap; justify-content: flex-end; max-width: 100%; height: 14px; overflow: hidden;
          font-size: 10.5px; font-weight: 600; letter-spacing: .5px; text-transform: uppercase; color: color-mix(in srgb, var(--sc) 70%, var(--primary-text-color)); line-height: 14px; white-space: pre; }
        .k-st { order: -1; }
        .dry { display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 6px; font-size: 9.5px; font-weight: 600; letter-spacing: .3px; line-height: 15px;
          vertical-align: 1px; color: var(--secondary-text-color); background: var(--soft2); }
        .h-line { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; max-width: 100%; }
        .h-line .dry { margin: 0; text-transform: uppercase; }
        .h-name { min-width: 0; font-size: 16px; font-weight: 600; line-height: 21px; overflow: hidden;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; text-wrap: balance; }
        .h-why { font-size: 12.5px; line-height: 17px; color: var(--secondary-text-color); }
        .h-var { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 0 8px 0 7px; border-radius: 999px; font-size: 11.5px; font-weight: 500;
          line-height: 19px; color: var(--secondary-text-color); background: var(--soft); }
        .h-var .dot { width: 7px; height: 7px; }
        /* the action button: one colour in two tones, the deeper one behind the icon. An undo has the menu on an arrow of its own */
        .pill { --p: var(--cad-on); display: flex; flex-shrink: 0; height: 40px; border-radius: 999px; font-size: 13.5px; font-weight: 600;
          color: color-mix(in srgb, var(--p) 55%, var(--primary-text-color)); background: color-mix(in srgb, var(--p) 13%, transparent); }
        .pill.amber { --p: var(--cad-hold); color: var(--cad-hold-text); }
        .pill button { display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 12px 0 4px; border: none; border-radius: 999px; background: none; white-space: nowrap; cursor: pointer; }
        .pill ha-icon { --mdc-icon-size: 18px; }
        .p-ic { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: color-mix(in srgb, var(--p) 28%, transparent); }
        .pill .p-more:not(.arrow) { padding-right: 9px; }
        .pill .arrow { position: relative; justify-content: center; width: 40px; padding: 0 4px 0 0; }
        .arrow::before { content: ""; position: absolute; left: 0; top: 10px; bottom: 10px; width: 1.5px; background: color-mix(in srgb, var(--p) 40%, transparent); }
        .pill button:active { background: color-mix(in srgb, var(--p) 16%, transparent); }
        .pill button:disabled { opacity: .5; }
        @media (max-width: 359px) { .p-go .p-ic { display: none; } .pill .p-go { padding: 0 6px 0 11px; } }   /* room for the chapter's name */

        .prog { display: flex; align-items: center; gap: 8px; font-size: 10.5px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
        .p-t { flex-shrink: 0; }
        .p-bar { position: relative; flex: 1; height: 3px; border-radius: 2px; background: var(--soft2); }
        .p-fill { position: absolute; inset: 0 auto 0 0; border-radius: 2px; background: color-mix(in srgb, var(--c) 75%, var(--secondary-text-color)); }
        .p-dot { position: absolute; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%;
          background: color-mix(in srgb, var(--c) 75%, var(--secondary-text-color)); box-shadow: 0 0 0 2px var(--bg); }
        .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
        .pres { display: flex; align-items: center; gap: 6px; font-size: 12.5px; line-height: 17px; color: var(--secondary-text-color); }
        .pres ha-icon { --mdc-icon-size: 16px; flex-shrink: 0; }
        .pres span { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pres.pr-empty, .pres.pr-fading_off { color: var(--primary-text-color); font-weight: 500; }
        .h-hold { display: flex; flex-direction: column; gap: 2px; padding: 9px 12px 10px; border-radius: 14px; font-size: 13px; line-height: 18px; color: var(--cad-hold-text);
          background: color-mix(in srgb, var(--cad-hold) 12%, transparent); }
        .hb-what { font-weight: 600; overflow-wrap: anywhere; }
        .o-hold { display: flex; align-items: center; gap: 10px; padding: 6px 6px 6px 12px; border-radius: 14px; font-size: 13.5px; font-weight: 600; line-height: 18px;
          color: var(--cad-hold-text); background: color-mix(in srgb, var(--cad-hold) 12%, transparent); }
        .o-hold > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
        .o-dry { font-size: 11px; font-weight: 400; white-space: nowrap; }
        /* a queued away time: one line that opens the Away sheet */
        .awayq { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 6px 8px 12px; border: none; border-radius: 12px; background: var(--soft);
          font-size: 12.5px; line-height: 18px; text-align: left; cursor: pointer; }
        .awayq > span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .awayq ha-icon { --mdc-icon-size: 18px; flex-shrink: 0; color: var(--cad-away); }
        .awayq .aq-go { color: var(--secondary-text-color); }
        .awayq:active { filter: brightness(.94); }
        .awayq.looks { cursor: auto; filter: none; }

        .tl-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 8px; padding: 8px 8px 6px 14px;
          border-top: 1px solid var(--divider-color, rgba(120,120,120,.2)); }
        .tl-left { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 8px; }
        .tl-title { flex-shrink: 0; font-size: 12px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--secondary-text-color); }
        .tl-tpl { min-width: 0; font-size: 13px; font-weight: 500; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* vertical timeline: each row's band runs from its node to the next row's, in the state from that row on */
        .tl { position: relative; flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 4px 12px 14px 0;
          -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 16px), transparent 100%); }
        .tl::-webkit-scrollbar { display: none; }
        .pre { --c: var(--rail-done); }
        .row { position: relative; display: grid; grid-template-columns: 62px 22px 1fr; }
        .laned .row { grid-template-columns: 62px 22px var(--lw) 1fr; }
        .tracked .row { grid-template-columns: 62px 22px 1fr var(--tw); }
        .laned.tracked .row { grid-template-columns: 62px 22px var(--lw) 1fr var(--tw); }
        .k-ch, .k-tch { min-height: 52px; }
        .k-day { min-height: 44px; }
        .k-ev, .k-sun, .k-dfl { min-height: 40px; }
        .k-mk { min-height: 28px; }
        .k-mk > .blk { z-index: 1; }   /* its words over the next row, so that their press target is not covered there; its band stays behind */
        .k-now { min-height: 36px; }
        .chap > .row:not(.k-ch):last-child { --air: 8px; padding-bottom: var(--air); }
        .tl > .chap:last-child > .row:last-child > .band { align-self: start; height: 0; margin-bottom: 0; }
        /* another storyline's start in the first one's timeline: thin, no node on the band, which is not its own */
        .k-mk .node { visibility: hidden; }
        .k-mk .t { font-size: 10px; font-weight: 400; }
        .k-mk.b-lit > .band::before { content: ""; position: absolute; left: calc(-1 * var(--bw)); top: -1px; width: var(--bw); height: 2px; background: var(--c); }   /* no node covers the seam here */
        .k-mk .blk { flex-flow: row wrap; gap: 20px 12px; margin: 0 0 0 4px; padding: 10px 10px 0; }
        .mk { position: relative; max-width: 100%; display: flex; align-items: center; gap: 6px; padding: 0; border: none; background: none; font-size: 11.5px; line-height: 16px; text-align: left;
          color: var(--secondary-text-color); }
        button.mk { cursor: pointer; }
        button.mk::after { content: ""; position: absolute; left: -8px; right: -8px; top: 50%; height: 36px; margin-top: -18px; }
        /* with too little room whose it is gives way first, then what starts */
        .mk-t { display: flex; align-items: baseline; min-width: 0; white-space: pre; }
        .mk-w, .mk-n { overflow: hidden; text-overflow: ellipsis; }
        .mk-w { flex: 0 1000000 auto; min-width: 3em; }   /* (a tenth of a pixel off the other would cost it its last letters) */
        .mk-n { flex: 0 1 auto; min-width: 0; }
        .mk-d { flex: none; font-size: 10.5px; font-weight: 400; color: var(--secondary-text-color); }   /* a dry run: small, and never cut */
        .dots { display: flex; flex-shrink: 0; gap: 3px; }
        .mk .dot { width: 7px; height: 7px; }
        /* a lane: another storyline's day beside the band, in its chapters' colours, from row to row as the band runs */
        .lanes { display: flex; }
        .lane { flex: 1; display: flex; justify-content: center; }
        .lane i { width: 12px; margin: 17px 0 calc(-18px - var(--air, 0px)); background: var(--l); }   /* (1 px over the row above: no seam where a screen's pixels fall between) */
        .lane i.low { width: 3px; }
        .lane i.top { margin-top: 20px; border-radius: 6px 6px 0 0; }
        .lane i.ends { align-self: flex-start; height: calc(100% * var(--part)); margin-bottom: 0; border-bottom-left-radius: 6px; border-bottom-right-radius: 6px; }
        .b-ahead .lane i { background: color-mix(in srgb, var(--l) 60%, var(--bg)); }
        .tl > .chap:last-child > .row:last-child .lane i { margin-bottom: 0; }
        .laned .mk { font-size: 13.5px; color: var(--primary-text-color); }
        .laned .mk.on { font-weight: 600; }
        .laned .k-mk .dots { display: none; }
        /* a track: another storyline's day as a thin line at the right edge, a dot at each start and its name and time beside it, in a row of
           its own. The dot and the line have odd widths both, so that a screen's pixels keep one in the middle of the other */
        .tracks { display: flex; }
        .track { --l: color-mix(in srgb, var(--primary-text-color, #e1e1e1) 34%, var(--bg)); position: relative; flex: 1; }
        .track i { position: absolute; top: 17px; bottom: calc(-18px - var(--air, 0px)); left: 9.5px; width: 3px; background: var(--l); }   /* (from 1 px over the row above, as a lane) */
        .track i.low { top: 18px; left: 10.5px; width: 1px; }
        .track i.ends { bottom: auto; height: calc((100% + var(--air, 0px)) * var(--part)); border-radius: 0 0 2px 2px; }
        .on-track.top .track i { top: 0; border-radius: 2px 2px 0 0; }
        .track.ahead i { background: color-mix(in srgb, var(--l) 45%, var(--bg)); }
        .tl > .chap:last-child > .row:last-child .track i:not(.ends) { bottom: 0; }
        .track b { position: absolute; top: 13.5px; left: 6.5px; width: 9px; height: 9px; border-radius: 50%; background: var(--l); box-shadow: 0 0 0 2px var(--bg); }
        .track.ahead b { background: var(--bg); box-shadow: 0 0 0 2px var(--bg), inset 0 0 0 2px var(--l); }
        .on-track.first > .band { visibility: hidden; }
        .k-mk.on-track .blk { flex-flow: row; justify-content: flex-end; }
        .on-track .mk { min-width: 0; gap: 7px; align-items: baseline; font-size: 12.5px; color: var(--secondary-text-color); }
        .on-track button.mk::after { right: calc(-4px - var(--tw)); }   /* the dot too */
        .tk-n { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 400; }
        .tk-t { flex: none; font-size: 11px; font-weight: 400; font-variant-numeric: tabular-nums; white-space: nowrap; }
        .on-track .mk.on .tk-n { font-weight: 600; color: var(--primary-text-color); }
        .gone .track b { opacity: .55; }   /* what will not start, for its storyline is off then: a faint ring and no line. Its words can be read as any */
        .tk-head { display: flex; flex-shrink: 0; justify-content: flex-end; gap: 14px; height: 16px; margin: -3px 0 3px; padding: 0 18px 0 14px; font-size: 12px; line-height: 16px; white-space: pre; }
        .tk-o { display: flex; align-items: baseline; min-width: 0; }
        .tk-w { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
        .tk-s { flex: none; font-size: 11px; color: var(--secondary-text-color); }
        .ro .tk-head { font-size: 13px; }
        .ro .tk-s, .ro .tk-t { font-size: 12px; }
        .ro .on-track .mk { font-size: 13.5px; }
        .chap.cur { position: relative; }
        .chap.cur .blk { padding-right: 26px; }
        .tracked .chap .blk { padding-right: 0; }   /* no brace beside a track, and its own column keeps the words from the line */
        .tracked .chap .on-track .blk, .tracked .b-top { padding-right: 4px; }
        .brace { position: absolute; top: 2px; bottom: 2px; right: 0; width: 14px; pointer-events: none; color: var(--c); }
        .brace i { position: absolute; inset: 0 0 50%; }
        .brace i + i { inset: 50% 0 0; transform: scaleY(-1); }
        .brace i::before, .brace i::after { content: ""; position: absolute; box-sizing: border-box; width: 8px; border: 0 solid; }
        .brace i::before { left: 0; top: 0; bottom: 6px; border-width: 2px 2px 0 0; border-top-right-radius: 7px; }
        .brace i::after { left: 6px; bottom: 0; height: 8px; border-width: 0 0 2px 2px; border-bottom-left-radius: 7px; }
        .t { display: block; padding: 11px 6px 0 0; text-align: right; font-size: 11.5px; font-weight: 500; line-height: 14px;
          color: var(--secondary-text-color); font-variant-numeric: tabular-nums; white-space: nowrap; }
        .k-ev .t, .k-sun .t, .k-dfl .t { font-size: 10.5px; font-weight: 400; }
        .wait .t { font-style: italic; }
        .band { --bw: 2px; position: relative; justify-self: center; width: 0; margin: 18px 0 calc(-18px - var(--air, 0px)); border-left: var(--bw) solid var(--rail); }
        .b-lit > .band { --bw: 5px; border-left-color: var(--c); }
        .b-hold > .band { --bw: 5px; border-left-color: transparent;
          background: repeating-linear-gradient(135deg, var(--cad-hold) 0 4px, color-mix(in srgb, var(--cad-hold) 40%, var(--bg)) 4px 7px) border-box; }
        .b-fading > .band { --bw: 3px; border-left-style: dashed; border-left-color: var(--c); }
        .b-empty > .band, .b-off > .band { border-left-style: dashed; border-left-color: var(--rail-done); }
        .b-away > .band { --bw: 5px; border-left-color: var(--cad-away); }
        .node { position: absolute; top: 0; left: calc(var(--bw) / -2); width: 11px; height: 11px; transform: translate(-50%, -50%); border-radius: 50%;
          background: var(--c); box-shadow: 0 0 0 3px var(--bg); }
        .k-ch.b-ahead .node, .k-tch .node { background: var(--bg); box-shadow: 0 0 0 3px var(--bg), inset 0 0 0 2px var(--c); }
        .k-dfl .node { width: 9px; height: 9px; background: var(--bg); box-shadow: 0 0 0 3px var(--bg), inset 0 0 0 1.5px var(--c); }
        .k-ev .node, .k-sun .node { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
          background: var(--bg); box-shadow: inset 0 0 0 1px var(--rail); color: var(--secondary-text-color); --mdc-icon-size: 12px; }
        .k-sun .node { color: var(--lamp); }
        .e-hold .node { color: var(--cad-hold); background: color-mix(in srgb, var(--cad-hold) 12%, var(--bg)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--cad-hold) 45%, transparent); }
        /* Now: a pill in the time column, the accent deepened for its white label (4.5:1 with the default accent), and an accent line behind the band */
        .k-now { --now: var(--cad-on-deep); }
        .k-now::before { content: ""; position: absolute; left: 50px; right: 0; top: 18px; height: 1px; background: var(--primary-color, #03a9f4); pointer-events: none; }
        .cur > .k-now { margin-right: 20px; }
        .tracked .cur > .k-now { margin-right: 0; }
        .k-now .gutter { display: flex; align-items: flex-start; justify-content: flex-end; padding: 9px 6px 0 0; }
        .k-now .node { visibility: hidden; }
        .now-pill { position: relative; padding: 0 7px; border-radius: 999px; background: var(--now); color: #fff;
          font-size: 10.5px; font-weight: 700; letter-spacing: .5px; line-height: 18px; text-transform: uppercase; }
        .blk { min-width: 0; display: flex; flex-direction: column; gap: 2px; margin: 2px 0 6px 4px; padding: 6px 10px 8px; }
        .k-ev .blk, .k-sun .blk, .k-dfl .blk { display: block; margin: 0 0 0 4px; padding: 10px 10px 0; font-size: 12.5px; line-height: 16px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .e-hold .blk, .e-hold .ev-rest { color: var(--cad-hold-text); }
        .k-ev.e-hold .blk { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: anywhere; padding-bottom: 4px; }
        .ev-lead { font-weight: 600; }
        .ev-rest { color: var(--secondary-text-color); }
        .b-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .b-name { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 500; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .cur > .k-ch .b-name { font-weight: 600; }
        .tag { flex-shrink: 0; padding: 0 7px; border-radius: 999px; font-size: 10px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; line-height: 17px;
          color: var(--secondary-text-color); background: var(--soft2); }
        .b-meta { display: flex; align-items: center; gap: 5px; font-size: 12px; line-height: 16px; color: var(--secondary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .b-meta ha-icon { --mdc-icon-size: 13px; flex-shrink: 0; opacity: .8; }
        .mus { display: flex; align-items: center; gap: 7px; min-width: 0; margin-top: 3px; font-size: 12.5px; line-height: 18px; }
        .mus .cover { width: 20px; height: 20px; flex-shrink: 0; border-radius: 4px; object-fit: cover; box-shadow: 0 0 0 1px var(--divider-color, rgba(120,120,120,.2)); }
        .mus .m-ic { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
        .m-text { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
        .m-text b { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .m-shuf { --mdc-icon-size: 14px; flex-shrink: 0; color: var(--secondary-text-color); }
        .b-meta.m-zones, .b-meta.whole { white-space: normal; }
        .b-meta.m-on { font-style: italic; }
        .b-meta.m-fail { color: var(--error-color, #db4437); font-weight: 500; }
        .b-meta.m-fail ha-icon { opacity: 1; }
        .m-err { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; overflow-wrap: anywhere;
          font-size: 11.5px; line-height: 15px; color: var(--secondary-text-color); }
        .vars { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
        .var { padding: 0 8px; border-radius: 999px; font-size: 11px; line-height: 19px; color: var(--secondary-text-color);
          box-shadow: inset 0 0 0 1px var(--divider-color, rgba(120,120,120,.25)); }
        .var.on { color: var(--primary-text-color); font-weight: 500; background: var(--bg); box-shadow: inset 0 0 0 1px var(--divider-color, rgba(120,120,120,.25)), 0 1px 2px rgba(0,0,0,.06); }
        .dropped, .carry, .empty { padding: 6px var(--tw, 0px) 8px calc(88px + var(--lw, 0px)); font-size: 12px; color: var(--secondary-text-color); }
        .k-day .node { visibility: hidden; }
        .k-day .blk { flex-direction: row; align-items: center; gap: 8px; margin: 0 0 0 4px; padding: 10px 0 0 10px; line-height: 16px; white-space: nowrap; }
        .d-lbl { flex-shrink: 0; font-size: 11.5px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--secondary-text-color); }
        .d-tpl { min-width: 0; padding: 0 9px; border-radius: 999px; font-size: 11.5px; font-weight: 500; line-height: 19px; overflow: hidden; text-overflow: ellipsis;
          box-shadow: inset 0 0 0 1px var(--rail); }
        .d-rule { flex: 1; min-width: 0; height: 1px; background: var(--rail); }
        /* beside tracks there is less room: a chapter's second line wraps, the template's name goes under the date, neither is cut; no rule */
        .tracked .b-meta { align-items: flex-start; white-space: normal; text-wrap: pretty; }
        .tracked .b-meta ha-icon { margin-top: 1.5px; }
        .tracked .k-day .blk { flex-wrap: wrap; align-content: flex-start; gap: 4px 8px; padding-bottom: 6px; }
        .tracked .d-tpl { max-width: 100%; }
        .tracked .d-rule { display: none; }
        .k-tch .b-name { font-weight: 400; color: color-mix(in srgb, var(--primary-text-color) 80%, var(--bg)); }

        .toast { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 3; max-width: calc(100% - 32px);
          padding: 10px 16px; border-radius: 12px; background: rgba(30,30,30,.92); color: #fff; font-size: 13px; white-space: nowrap;
          overflow: hidden; text-overflow: ellipsis; animation: fade-in .2s ease; pointer-events: none; }
        .toast.whole { width: max-content; white-space: normal; text-align: center; overflow-wrap: anywhere; }
      `];
    }
  }
  CadenceView.panelOnly = true;   // station-cadence-tablet asks before it borrows the panel
  CadenceView.storylines = true;  // ... and whether it draws others beside the first (1.14.0)
  if (!customElements.get("station-cadence-view")) customElements.define("station-cadence-view", CadenceView);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((x) => x.type === "station-cadence-view")) {
    window.customCards.push({ type: "station-cadence-view", name: "Cadence view + light zones", description: "Phone layout: Cadence's timeline, folds the zone rows away while Cadence is on." });
  }

  console.info(`%c STATION-CADENCE-VIEW %c ${VERSION} `,
    "background:#43a047;color:#fff;border-radius:4px 0 0 4px;padding:2px 6px",
    "background:#555;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");
})();
