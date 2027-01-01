/**
 * cadence-card — Cadence for tablets and phones
 * ---------------------------------------------------------------------------
 * Shows what Cadence is doing with the building: whether it is on, the current
 * chapter and variant, what comes next, a hand-made hold, and the whole day as
 * a ribbon. Its switch is there too: on, or off, until someone switches it back
 * on or for the rest of today (Cadence 0.31.0+).
 *
 *   Tablets / desktop (>= 768 px): centred dialog with a sidebar.
 *     Now · Today · Away · This screen, plus template / sky / occupancy at the bottom.
 *   Phones (< 768 px): bottom sheet, grabber + swipe down to close.
 *     Now / Today switch at the top, gear for this phone's pop-up settings,
 *     chapters open a sub-sheet to start them or pick a variant, the Away row
 *     on Now opens a sub-sheet to start, schedule or end away time.
 *
 * Open it from anywhere:
 *   - Tile:   type: custom:cadence-card      (tile look, optional day ribbon)
 *   - Hash:   #cadence  #cadence-today  #cadence-away  #cadence-screen  (#pop-up-cadence too)
 *             e.g. any tile/button with tap_action: navigate, navigation_path: "#cadence"
 *   - JS:     window.openCadenceSheet({ tab: "today" })
 *             window.openCadenceSheet({ tab: "today", storyline: "exterior", controls: "full", name: "Exterior", hide_text: "unoccupied" })
 *             window.dispatchEvent(new CustomEvent("cadence-sheet-open", { detail: { tab: "now" } }))
 *             (browser_mod.javascript can call this on chosen browsers)
 *
 * Pop-up triggers (per screen, set under "This screen"; a card's `popup:`
 * config sets the defaults for screens that show it):
 *   ask      Home Assistant asks: event cadence_command {command: show, tab, screens}
 *            or a press/change of `trigger_entity` (e.g. input_button.cadence_show)
 *   switch   Cadence is paused, or has resumed
 *   hold     someone changes the lights by hand and Cadence holds
 *   chapter  a new chapter starts
 *   Defaults: ask only, on tablets and phones; the rest is off until a screen
 *   (or a card's `popup:`) turns it on. Pop-ups close after
 *   2 min (tablets) / 1 min (phones) without a touch.
 *
 * Data: sensor.cadence_status, published by the Cadence app (0.31.0+), so every
 * account can read it. While Home Assistant has none, admins fall back to the
 * app's ingress API. Commands go through script.cadence_command when it exists
 * (works for every account), else straight to the cadence_command event
 * (admins), or the ingress API.
 *
 * Away mode (Cadence 0.9.0+, which publishes `away` on the status entity):
 * the tile and Now say "Away until Sat, Dec 27" and whether someone is in the
 * building; the Away page (sidebar on tablets, sub-sheet on phones) starts or
 * schedules whole days away, lists the queue, ends the running period and
 * sends the building to the away lights for someone leaving. Sent as the
 * `away` command; the answer shown is Cadence's own `last_command` message.
 * script.cadence_command must pass on action, start, end and period_id.
 * On an older Cadence none of this shows.
 *
 * Another storyline (Cadence 0.27.0+ can run several days beside each other): `storyline: exterior` on the tile, or
 * in openCadenceSheet, reads sensor.cadence_exterior_status and sends its commands there; so does an `entity:` of that
 * name alone. `controls` says what may be done to it: full (all there is for the first one), basic (Resume and
 * Pause; the default) or none. script.cadence_command must pass `storyline` on: without that
 * field nothing is sent. The pop-ups by themselves, "This screen", a card's `popup:`, the page a screen remembers and the
 * ingress API are the first storyline's; the Away page is offered for another one only with full controls, where it is set up
 * there. openCadenceSheet takes `entity` too, for a storyline whose status entity has another name.
 *
 * `hide_text` on the tile: words to leave out of names, one text or a list ("Dusk, unoccupied" reads "Dusk"): of chapters, looks and a look's
 * scenes. Found whole, in large or small letters; between slashes it is a pattern: /, un.*$/. Names in Cadence do not change, and templates keep
 * theirs. The pop-up leaves out what the tile or station-cadence-view it is opened from does; one that opens by itself, what a card on the page
 * says for that storyline.
 *
 * Source: https://github.com/BWilky/cadence-card. Added 26 Oct 2026.
 * 1.1.0 (14 Dec 2026): Away mode.
 * 1.1.1 (14 Dec 2026): tablets no longer pop up by default; only when Home
 *   Assistant asks.
 * 1.1.2 (14 Dec 2026): on phones the day ribbon is fitted, not to scale: every
 *   chapter shows its whole name, with its start time under it.
 * 1.1.3 (14 Dec 2026): the fitted ribbon scrolls sideways and opens centred on now.
 * 1.1.4 (14 Dec 2026): in the fitted ribbon a chapter is one plain block: no coloured
 *   edge at its start and no darker night tint across part of it.
 * 1.2.0 (14 Dec 2026): on a day that runs only when occupied, the tile and the Now page say where
 *   the building stands (in use, quiet and when the lights fade off, fading off, empty). A chapter
 *   that waits on a condition shows when it starts at the latest (Cadence 0.9.1+).
 * 1.4.0 (24 Dec 2026): `storyline` and `controls`: the tile and its pop-up can show and command another storyline. For every
 *   storyline: a chapter's own end, the default beneath the day, chapters that start after midnight (the ribbon runs on to the
 *   end of the night), and a start that light can bring forward. After midnight only what runs is Now: tonight's last chapter,
 *   of the same name and time as last night's, was marked too.
 * 1.5.0 (25 Dec 2026): `hide_text`, on the tile and for the pop-up. "Building: Occupied" is not said of another storyline that has no sensor
 *   for it.
 * 1.6.0 (29 Dec 2026): one switch, Cadence on or off, for each storyline (Cadence 0.31.0+). Off asks: until someone switches it back on, or
 *   for the rest of today; the tile and the pop-up say which, and Now has "Switch on". What would have come next is not said while it will not
 *   come. A command for the first storyline waits for Cadence's own answer too, as one for another does. The band under the day is gone, with its key: Cadence
 *   has no hours of its own any more. The pop-up trigger for it is `switch`; a key of `popup:` that is not known is refused.
 * 1.7.0: a chapter still to come is started now, or over some minutes, and stays on (Cadence 0.33.0+); one that is over is not offered any more.
 *   `skip: false` leaves the start out, `skip_fade` is the minutes: on the tile, in openCadenceSheet, and from the view that opens the pop-up.
 * 1.8.0: starting a chapter that has other music than what plays asks when it changes: when this song ends, or now (Cadence 0.34.0+). The running
 *   chapter says when its music waits for a song to end, or is changing.
 * 1.9.0: in the theme's blue, no longer green. Cadence switched off reads "paused", and its switch Running / Paused; a hold reads "by hand".
 *   The same words as station-cadence-view 1.20.0 and the tablet toggle.
 */
(async () => {
  if (window.__cadenceCard) return;
  window.__cadenceCard = true;

  await Promise.race([
    customElements.whenDefined("ha-panel-lovelace"),
    customElements.whenDefined("hc-lovelace"),
  ]);
  const Base = Object.getPrototypeOf(
    customElements.get("ha-panel-lovelace") || customElements.get("hc-lovelace")
  );
  const html = Base.prototype.html;
  const css = Base.prototype.css;

  const VERSION = "1.9.0";
  const DEF = {
    entity: "sensor.cadence_status",
    script: "script.cadence_command",
    event: "cadence_command",
    triggerEntity: "input_button.cadence_show",
  };
  const TABS = ["now", "today", "away", "screen"];
  const DEAD = ["unavailable", "unknown"];
  const DIALOG_QUERY = "(min-width: 768px)"; // same switch point as the station sheets
  const isDialog = () => window.matchMedia(DIALOG_QUERY).matches;
  const isTablet = () => Math.min(window.screen.width, window.screen.height) >= 600;
  const PALETTE = ["#f2b24a", "#6fa8dc", "#93c47d", "#e06666", "#8e7cc3", "#f6b26b", "#76a5af", "#c27ba0"];
  const STATE_COLOR = { running: "var(--cad-on)", hold: "var(--cad-hold)", off: "var(--cad-off)", idle: "var(--cad-idle)" };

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
  /* What to leave out of a storyline's names by what the cards here say: the last one that says something, null when one says there is nothing,
     undefined when none here shows that storyline */
  function hiddenHere(sid) {
    const said = [...hidden.values()].filter((w) => (sid || "") in w).map((w) => w[sid || ""]).reverse();
    return said.length ? said.find((w) => w != null) ?? null : undefined;
  }
  /* the setting read, once for each way it is written */
  const readings = new Map();
  function readHidden(words) {
    const key = JSON.stringify(words ?? null);
    if (!readings.has(key)) { let hide = null; try { hide = hiding(words); } catch (err) { console.warn("[cadence-card]", err.message); } readings.set(key, hide); }
    return readings.get(key);
  }

  /* ---------- storylines: Cadence can run several days beside each other (0.27.0+). null is the first, which needs no naming ---------- */
  const CONTROLS = ["full", "basic", "none"];
  /* A status entity that has another name in Home Assistant: a tile's `entity` says it for the page, so also for what opens the pop-up
     without saying it. It goes with its tile. The first storyline's stays when its tile leaves, as it always has: #cadence and the
     pop-ups by themselves are there on pages without a tile. */
  const renamed = new Map(); // tile -> {sid, entity}, the one that came last at the end
  let firstLeft = null; // the first storyline's, from a tile that has left, or that is not shown yet
  const renamedOf = (sid) => [...renamed.values()].reverse().find((x) => x.sid === sid)?.entity || (sid ? null : firstLeft);
  const eidOf = (sid) => renamedOf(sid) || (sid ? `sensor.cadence_${sid}_status` : DEF.entity);
  /* the storyline an entity is the status of, by its name: null for the first, undefined for any other name */
  function sidOf(entity) {
    if (entity === DEF.entity) return null;
    const sid = String(entity || "").match(/^sensor\.cadence_([a-z0-9_]{1,32})_status$/)?.[1];
    return sid === "main" ? null : sid;
  }
  /* Which storyline a card's config or a call of openCadenceSheet is about, and what may be done to it: {sid, name, controls, entity, skip}, and
     `hide_text` as it was given, if it was. skip: over how many minutes it offers to start a later chapter (0: at once only), null: it does not.
     Throws, in words, on one that cannot be: it must never turn into the first storyline, or into more controls. */
  function storyOf({ storyline, entity, name, controls, hide_text, skip, skip_fade }) {
    const named = sidOf(entity), sid = storyline == null ? named ?? null : String(storyline);
    if (storyline != null) {
      if (!sid) throw new Error('"storyline" does not say which storyline: give it as Cadence has it, such as "exterior"');
      if (!/^[a-z0-9_]{1,32}$/.test(sid)) throw new Error(`"storyline" is small letters, digits and _, at most 32 of them, not "${sid}"`);
      if (sid === "main") throw new Error('"storyline" is for the others: the first storyline is shown without being named');
      if (named !== undefined && named !== sid) throw new Error("entity and storyline name two different storylines");
    }
    if (controls != null && !CONTROLS.includes(controls)) throw new Error(`"controls" is full, basic or none, not "${controls}"`);
    if (!sid && controls != null) throw new Error('"controls" is for another storyline: for the first one there are none');
    hiding(hide_text);
    if (skip != null && typeof skip !== "boolean") throw new Error(`"skip" is true or false, not "${skip}"`);
    const fade = Number(skip_fade ?? 5);
    if (!(fade >= 0 && fade <= 120)) throw new Error(`"skip_fade" is minutes, 0 to 120, not "${skip_fade}"`);
    return { sid, name: sid && name ? String(name) : null, controls: sid ? controls ?? "basic" : "full", entity: entity || null, skip: skip === false ? null : fade, ...(hide_text !== undefined ? { hide_text } : {}) };
  }
  /* what a storyline is called: as given, else as its entity is named ("Cadence (Exterior)"), else by its id; "" for the first */
  function whoOf(hass, { sid, name }, eid = eidOf(sid)) {
    if (!sid) return "";
    const fn = String(hass?.states?.[eid]?.attributes?.friendly_name || "");
    return name || fn.match(/^Cadence \((.+)\)$/)?.[1] || cap(sid.replace(/_+/g, " ").trim());
  }

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };
  const TAB_KEY = "cadence-card:tab";
  const POP_KEY = "cadence-card:popup";

  const getHass = () => document.querySelector("home-assistant")?.hass;
  const inApp = () => !!(window.externalApp || window.webkit?.messageHandlers?.externalBus);
  const haptic = (type = "light") => {
    const e = new Event("haptic", { bubbles: true, composed: true });
    e.detail = type;
    window.dispatchEvent(e);
    if (!inApp() && navigator.vibrate) {
      try { navigator.vibrate(["heavy", "warning", "failure"].includes(type) ? [18, 40, 18] : type === "selection" ? 5 : 10); } catch (err) { /* ignore */ }
    }
  };

  /* ---------- time helpers (everything in Home Assistant's time zone) ---------- */
  const tzOf = (hass) => hass?.config?.time_zone || undefined;
  const fmtT = (hass, iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return "";
    try { return d.toLocaleTimeString(hass?.locale?.language || [], { hour: "numeric", minute: "2-digit", timeZone: tzOf(hass) }); }
    catch (e) { return String(iso).slice(11, 16); }
  };
  const fmtHHMM = (hass, hhmm) => {
    const m = String(hhmm || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return "";
    const d = new Date(2000, 0, 1, +m[1], +m[2]);
    try { return d.toLocaleTimeString(hass?.locale?.language || [], { hour: "numeric", minute: "2-digit" }); }
    catch (e) { return `${m[1]}:${m[2]}`; }
  };
  /* minutes since midnight of an ISO string, as wall time in its own offset (= HA's zone) */
  const minOf = (iso) => {
    const m = String(iso || "").match(/T(\d{2}):(\d{2})/);
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const nowParts = (hass, at = new Date()) => {
    try {
      const p = new Intl.DateTimeFormat("en-CA", {
        timeZone: tzOf(hass), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(at);
      const g = (t) => p.find((x) => x.type === t)?.value;
      return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") };
    } catch (e) {
      const d = at;
      return { date: d.toISOString().slice(0, 10), min: d.getHours() * 60 + d.getMinutes() };
    }
  };
  const until = (iso) => {
    const ms = Date.parse(iso) - Date.now();
    if (!isFinite(ms)) return "";
    if (ms <= 30000) return "any moment";
    const min = Math.round(ms / 60000);
    if (min < 60) return `in ${min} min`;
    const h = Math.floor(min / 60), r = min % 60;
    return r ? `in ${h} h ${r} min` : `in ${h} h`;
  };
  const since = (iso) => {
    const ms = Date.now() - Date.parse(iso);
    if (!isFinite(ms) || ms < 0) return "";
    const min = Math.round(ms / 60000);
    if (min < 1) return "just now";
    if (min < 60) return `${min} min ago`;
    const h = Math.floor(min / 60), r = min % 60;
    return r ? `${h} h ${r} min ago` : `${h} h ago`;
  };
  /* whole days, "YYYY-MM-DD" in Home Assistant's zone (away periods) */
  const dayMs = (ymd) => { const m = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 12) : NaN; };
  const addDays = (ymd, n) => { const t = dayMs(ymd); return isNaN(t) ? "" : new Date(t + n * 86400000).toISOString().slice(0, 10); };
  const daysBetween = (a, b) => Math.round((dayMs(b) - dayMs(a)) / 86400000);
  /* "Sat, Dec 27"; long: "Saturday, Dec 27"; bare: "Dec 27". The year only when it is not this one. */
  const fmtDay = (hass, ymd, style = "short") => {
    const t = dayMs(ymd);
    if (isNaN(t)) return String(ymd || "");
    const o = { month: "short", day: "numeric", timeZone: "UTC" };
    if (style !== "bare") o.weekday = style === "long" ? "long" : "short";
    if (String(ymd).slice(0, 4) !== nowParts(hass).date.slice(0, 4)) o.year = "numeric";
    try { return new Date(t).toLocaleDateString(hass?.locale?.language || [], o); }
    catch (e) { return String(ymd).slice(0, 10); }
  };
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

  /* ---------- the model (one shape for both data sources) ---------- */
  const isDefault = (id) => String(id ?? "").startsWith("default:"); // the chapter that runs beneath the day, while no other does
  function norm(state, a, sid = null) {
    // copies: never touch Home Assistant's own state objects
    const rows = (list, from) => list.filter((r) => r && r.enabled !== false)
      .map((r, i) => ({ ...r, color: r.color || PALETTE[(from + i) % PALETTE.length], variants: r.variants || [] }));
    const tl = rows(a.timeline || [], 0), after = rows(Array.isArray(a.after_midnight) ? a.after_midnight : [], tl.length);
    const beneath = a.beneath?.name ? { id: `default:${a.beneath.id}`, name: a.beneath.name, color: a.beneath.color || null } : null;
    return {
      state: stateOf({ state, paused: a.paused }), version: a.version, date: a.date, dry_run: !!a.dry_run, ha_connected: a.ha_connected !== false,
      paused: a.paused || null, // only while Cadence is paused (switched off): {since, until}; until null: until someone resumes it
      template: a.template, template_kind: a.template_kind, template_reason: a.template_reason,
      chapter: a.chapter || null, variant: a.variant || null, scenes: a.scenes || [], next: a.next || null,
      // the last chapter started by hand today, as the day's events have it: {name, variant}
      applied: (Array.isArray(a.events) ? a.events : []).filter((e) => e?.type === "applied").pop() || null,
      hold: a.hold || { active: false }, chapter_hold: a.chapter_hold || null, carry_over: a.carry_over || null,
      sky: a.sky, weather: a.weather, motion: a.motion, occupied: a.occupied, asleep: a.asleep,
      sunrise: a.sunrise, sunset: a.sunset, timeline: tl, show: a.show || null,
      away: normAway(a.away),
      // run only when occupied: where the building stands (null on other days)
      presence: a.presence && typeof a.presence === "object" ? a.presence : null, music_change: a.music_change || null,
      // Cadence 0.23.0+: the default beneath the day {id, name, color}; 0.24.0+: tonight's chapters that start after midnight
      beneath, after, tomorrow: a.tomorrow && typeof a.tomorrow === "object" ? a.tomorrow : null,
      // whether the day says how its night goes and when its chapters end (dayOf)
      nights: !!(sid || beneath || after.length || a.carry_over?.since || tl.some((r) => r.end || r.end_pending)),
    };
  }
  /* Away mode: undefined on Cadence older than 0.9.0, and then no Away UI shows anywhere */
  function normAway(w) {
    if (!w || typeof w !== "object") return undefined;
    const periods = (Array.isArray(w.periods) ? w.periods : []).filter((p) => p && p.start && p.end);
    return { ...w, configured: !!w.configured, active: !!w.active, state: w.active ? w.state || "away" : null, periods, problem: w.problem || null };
  }
  /* whether there is a day to draw: chapters, or the default alone */
  const hasDay = (m) => !!(m.timeline.length || m.after.length || m.beneath);
  /* a chapter of today or tonight, by its id */
  const rowOf = (m, id) => m.timeline.find((r) => r.id === id) || m.after.find((r) => r.id === id);
  /* today's chapters still to come, after the last one started: those that Cadence starts early. Alike in station-cadence-view.js */
  const laterOf = (m, nowMs = Date.now()) => m.timeline.slice(m.timeline.reduce((n, r, i) => (r.start && Date.parse(r.start) <= nowMs ? i + 1 : n), 0));
  /* what a change of music under way says (Cadence 0.34.0+), and the question when what plays is to change. Written alike in station-cadence-view.js */
  const musicText = (m) => ({ waiting: "Music changes after this song", changing: "Music is changing" })[m.music_change?.state] || "";
  const MUSIC_WHEN = { icon: "mdi:music-note-outline", title: "Change the music when?", text: "Music is playing now. The lights change either way." };
  const MUSIC_WAYS = [["When this song ends", "after_song"], ["Now", "now"]];

  /* off, hold, idle or running: the status entity's own word; one it does not know is running. Written alike in station-cadence-view.js and
     station-cadence-tablet.js */
  const stateOf = (m) => (!m || m.state === "off" || m.paused ? "off" : m.state === "hold" || m.state === "idle" ? m.state : "running");
  /* whether it stands as the switch was asked for: on, off (until someone switches it on) or off_today */
  const isSwitched = (m, mode) => !!m && (stateOf(m) !== "off" ? "on" : m.paused?.until ? "off_today" : "off") === mode;
  /* a time in minutes since the midnight of the status's day */
  const minIn = (m, iso) => { const t = minOf(iso); return t == null ? null : daysBetween(m.date, String(iso).slice(0, 10)) * 1440 + t; };
  /* until when it is off, in those minutes: null while it is on, Infinity when someone has to switch it on. offBy: whether it still is at
     that minute, so that nothing starts or ends there; `min` null: nobody can say when. As in station-cadence-view.js */
  const offTo = (m) => (stateOf(m) !== "off" ? null : m.paused?.until ? minIn(m, m.paused.until) : Infinity);
  const offBy = (off, min) => off != null && (min == null || min < off);

  /* ---------- fallback: the app's ingress API (admins only, and the first storyline only) ---------- */
  const Ingress = {
    status: "idle", // idle | finding | ready | failed
    url: null, slug: null, version: null, model: null, err: null, // model: {state, attributes}, as a status entity has them
    wantedAt: 0, timer: null, sessAt: 0, busy: false,
    touch(hass) {
      if (!hass?.user?.is_admin) return;
      this.wantedAt = Date.now();
      if (this.status === "idle") this.start(hass);
    },
    async start(hass) {
      this.status = "finding";
      try {
        const list = await hass.callWS({ type: "supervisor/api", endpoint: "/addons", method: "get" });
        const app = (list?.addons || []).find((a) => a.slug === "cadence" || /_cadence$/.test(a.slug) || a.name === "Cadence");
        if (!app) throw new Error("Cadence app not installed");
        const info = await hass.callWS({ type: "supervisor/api", endpoint: `/addons/${app.slug}/info`, method: "get" });
        if (!info?.ingress_url) throw new Error("Cadence ingress not available");
        if (info.state && info.state !== "started") throw new Error("Cadence app is stopped");
        this.slug = app.slug;
        this.url = info.ingress_url.endsWith("/") ? info.ingress_url : info.ingress_url + "/";
        this.version = info.version;
        this.status = "ready";
        await this.refresh(hass);
      } catch (e) {
        this.status = "failed";
        this.err = e?.message || String(e);
        console.info("[cadence-card] ingress fallback unavailable:", this.err);
        setTimeout(() => { if (this.status === "failed") this.status = "idle"; }, 120000);
        return;
      }
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        const h = getHass();
        if (!h || document.hidden || Date.now() - this.wantedAt > 60000) return;
        this.refresh(h);
      }, 15000);
    },
    async session(hass, force = false) {
      if (!force && Date.now() - this.sessAt < 5 * 60000) return;
      const r = await hass.callWS({ type: "supervisor/api", endpoint: "/ingress/session", method: "post" });
      document.cookie = `ingress_session=${r.session};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === "https:" ? ";Secure" : ""}`;
      this.sessAt = Date.now();
    },
    async api(hass, path, body, method) {
      for (let attempt = 0; attempt < 2; attempt++) {
        await this.session(hass, attempt > 0);
        const res = await fetch(this.url + path, body === undefined
          ? { method: method || "GET", credentials: "same-origin" }
          : { method: method || "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        if (res.ok) return res.json();
        if (attempt || ![401, 403].includes(res.status)) {
          const why = await res.json().then((j) => (typeof j?.detail === "string" ? j.detail : ""), () => "");
          throw new Error(why || `Cadence API ${res.status}`);
        }
      }
      return null;
    },
    async refresh(hass) {
      if (this.status !== "ready" || this.busy) return;
      this.busy = true;
      try {
        const s = await this.api(hass, "api/status");
        if (!s || !s.date) return;
        const row = (r) => ({
          id: r.chapter_id, name: r.name, color: r.color, kind: r.kind, start: r.start, nominal: r.nominal, latest: r.latest,
          end: r.end, end_pending: r.end_pending, light_from: r.light_from,
          pending: r.pending_condition, enabled: r.enabled, fade: r.fade_minutes, held_by: r.held_by, forced: r.forced_variant,
          variants: (r.variants || []).map((v) => ({ key: v.key, label: v.label })), music_new: r.music_new,
        });
        this.model = { state: s.paused ? "off" : s.hold?.active ? "hold" : s.chapter ? "running" : "idle", attributes: { // (the word is on the entity alone)
          version: this.version, date: s.date, dry_run: s.dry_run, ha_connected: s.ha_connected, paused: s.paused,
          template: s.template_name, template_kind: s.template_kind, template_reason: s.template_reason,
          chapter: s.chapter, variant: s.variant, scenes: (s.scenes || []).map((x) => x.name),
          next: s.next_chapter ? { id: s.next_chapter.id, name: s.next_chapter.name, at: s.next_chapter.at, pending: s.next_chapter.pending_condition } : null,
          hold: s.hold,
          chapter_hold: s.chapter_hold ? { chapter: s.chapter_hold.chapter_id, label: s.chapter_hold.label, until: s.chapter_hold.until } : null,
          carry_over: s.carry_over, sky: s.sky?.state, weather: s.sky?.weather, motion: s.motion?.active,
          occupied: s.occupied, asleep: s.asleep, sunrise: s.sun?.sunrise, sunset: s.sun?.sunset, away: s.away, presence: s.presence, music_change: s.music_change,
          timeline: (s.timeline || []).map(row), after_midnight: (s.after_midnight || []).map(row), beneath: s.beneath, tomorrow: s.tomorrow, events: s.events,
        } };
        window.dispatchEvent(new Event("cadence-data"));
      } catch (e) {
        console.warn("[cadence-card] ingress refresh failed", e);
      } finally {
        this.busy = false;
      }
    },
    /* stands: whether the state is as the command asked, when that can be told */
    async command(hass, data, stands) {
      // the app answers here itself: { ok, message }, or an error carrying the reason
      const { command: cmd, action } = data, t0 = Date.now();
      const r = cmd === "away" ? (action === "add" ? await this.api(hass, "api/away/periods", { start: data.start, end: data.end })
          : action === "remove" ? await this.api(hass, `api/away/periods/${encodeURIComponent(data.period_id)}`, undefined, "DELETE")
          : await this.api(hass, action === "now" ? "api/away/now" : "api/away/end", {}))
        : cmd === "switch" ? await this.api(hass, "api/engine/switch", { mode: data.mode })
        : cmd === "resume" ? await this.api(hass, "api/engine/hold/release", {})
        : cmd === "apply" ? await this.api(hass, "api/engine/apply", { chapter_id: data.chapter_id || null, variant_key: data.variant_key || null, fade_minutes: data.fade_minutes || 0, music: data.music || null })
        : { ok: false, message: `The app's own API takes no "${cmd}"` };
      // the status is as of Cadence's last tick: read it again until it is, so that the answer comes with the state, as it does on the entity;
      // for 4 s, within the bound of whoever waits for this
      do { await sleep(400); await this.refresh(hass); } while (stands && !stands() && Date.now() - t0 < 4000);
      return { ok: r?.ok !== false, message: r?.message || "" };
    },
  };

  const seen = new Map(); // storyline, entity and words left out -> {st, m}: its state as last read, and the model made of it
  function modelOf(key, st, sid, hide) {
    key = `${key} ${hide?.key || ""}`;
    if (st !== seen.get(key)?.st) seen.set(key, { st, m: norm(st.state, shorter(st.attributes || {}, hide), sid) });
    return seen.get(key).m;
  }
  /* { m, via }: via = entity | ingress | loading | offline | missing. sid: which storyline, null for the first; eid: its entity; hide: the
     words left out of its names, as read (hiding) */
  function current(hass, sid = null, eid = eidOf(sid), hide = null) {
    const st = hass?.states?.[eid];
    if (st && !DEAD.includes(st.state)) return { m: modelOf(`${sid} ${eid}`, st, sid, hide), via: "entity" };
    if (!sid && hass?.user?.is_admin) {
      Ingress.touch(hass);
      if (Ingress.model) return { m: modelOf("ingress", Ingress.model, null, hide), via: "ingress" };
      if (Ingress.status === "finding" || (Ingress.status === "ready" && !Ingress.model)) return { m: null, via: "loading" };
    }
    return { m: null, via: st ? "offline" : "missing" };
  }

  /* A command for the first storyline goes out as it is given. One for another names it, and only a script that has a
     `storyline` field passes that on: one without would hand the command to the first, so then nothing is sent. */
  async function command(hass, data, via, sid = null, stands = undefined) {
    const script = DEF.script;
    if (sid) {
      data = { ...data, storyline: sid };
      if (hass.states[script] && !hass.services?.script?.[script.split(".")[1]]?.fields?.storyline) throw new Error(`${script} does not pass "storyline" on yet: see the README`);
    } else if (via === "ingress") return Ingress.command(hass, data, stands);
    if (hass.states[script]) {
      return hass.callService("script", script.split(".")[1], Object.fromEntries(Object.entries(data).filter(([, v]) => v != null && v !== "")));
    }
    return hass.callWS({ type: "fire_event", event_type: DEF.event, event_data: data });
  }

  /* ---------- the day in pieces ----------
     {nowMin, pieces, rows}. pieces, in time order: {k, r, a, b, cur, past, open, own, pre, from}; a and b: from and to, in minutes since the
     day's midnight (a: null for a chapter with no time at all; from: its earliest, where a waiting one is drawn later). Today's chapters are pieces, each to the next one's start. Where the
     day says more (Cadence 0.23.0+):
     - a chapter ends at its own `end`, unless the next one comes before it: `own`. open: nobody can say yet when it ends.
     - k "dfl" is the default beneath the day, where it runs; "ch" is a chapter.
     - tonight's chapters after midnight come last, from 1440 on. Last night's comes first, from its own time (`carry_over.since`).
     - pre: what runs on from before midnight. The ribbon draws it, but it is no row of the list: rows are the pieces without it.
     Worked out once a minute, or when the status changes. */
  function dayOf(hass, m) {
    const minute = Math.floor(Date.now() / 60000);
    if (m.day?.minute === minute) return m.day;
    const np = nowParts(hass), nowMin = np.date === m.date ? np.min : null, ch = m.chapter;
    const at = (iso) => minIn(m, iso);
    const heads = m.timeline.map((r) => ({ k: "ch", r, a: minOf(r.start || r.nominal) }));
    let bound = Infinity;
    if (m.nights) {
      bound = theNight(m, nowMin, at, heads); // (adds to the heads)
      // one that waits and could have come already stands ahead of now, as in station-cadence-view: at its latest start, else just after now
      if (nowMin != null) heads.forEach((h) => { if (h.r.pending && h.a != null && h.a <= nowMin) Object.assign(h, { from: h.a, a: Math.min(1439, Math.max(nowMin + 1, at(h.r.latest) ?? 0)) }); });
    }
    heads.sort((x, y) => (x.a ?? 9999) - (y.a ?? 9999));
    const endOf = (h) => { const e = at(h.r.end); return e > h.a ? e : null; }; // a chapter's own end
    if (m.beneath) { // where a chapter ends and none starts, the default takes over
      for (let i = heads.length - 1; i >= 0; i--) {
        const e = endOf(heads[i]), n = heads[i + 1];
        if (e != null && n?.k !== "dfl" && e < (n?.a ?? 1440)) heads.splice(i + 1, 0, { k: "dfl", r: { ...m.beneath, start: heads[i].r.end }, a: e });
      }
    }
    // the default, while it runs: where it last took over
    let dfl = -1;
    if (isDefault(ch?.id) && nowMin != null) heads.forEach((h, i) => { if (h.k === "dfl" && !h.r.pending && h.a <= nowMin) dfl = i; });
    const pieces = heads.map((h, i) => {
      const n = heads[i + 1], e = endOf(h), own = e != null && e <= (n?.a ?? Infinity);
      const b = own ? e : n ? n.a ?? 1440 : h.a >= 1440 ? (isFinite(bound) ? bound : null) : 1440;
      // which one runs: by its start, the day too: after midnight tonight's last chapter has the name and the time of last night's
      const cur = !ch ? false : h.k === "dfl" ? i === dfl
        : h.pre ? ch.id === h.r.id && at(ch.start) < 0
        : ch.id === h.r.id && at(ch.start) === at(h.r.start);
      return { ...h, b, cur, own: own ? h.r.end : null, open: h.open || (!own && !!h.r.end_pending),
        past: !cur && nowMin != null && h.a != null && b != null && b <= nowMin && !h.r.pending };
    });
    m.day = { minute, nowMin, pieces, rows: pieces.filter((x) => !x.pre) };
    return m.day;
  }
  /* What the day says of its night and of the default, beside today's own chapters: added to the heads. Gives back when tomorrow's
     first chapter starts: tonight's last one runs until then, and one that would start after it does not run at all */
  function theNight(m, nowMin, at, heads) {
    const ch = m.chapter, co = m.carry_over, nx = m.next, began = at(ch?.start), dfl = isDefault(ch?.id); // dfl: the default is what runs
    const head = (k, r, a, more) => ({ k, r: { variants: [], kind: "clock", ...r }, a, ...more });
    // a chapter's looks and colour, from tonight's row of the same id: none of its times
    const looks = (id) => { const { start, nominal, latest, end, end_pending, light_from, pending, day, ...r } = m.after.find((x) => x.id === id) || {}; return r; };
    // over midnight: last night's last chapter; one that began after midnight has a place of its own. Else the default ran
    const runsOn = !!co && ch?.id === co.chapter_id && (co.since ? began === at(co.since) : began < 0);
    if (co && !(dfl && began < 0 && !isDefault(co.chapter_id))) {
      const waits = runsOn && isDefault(nx?.id) && nx.pending; // for its end, which nobody can say yet
      heads.unshift(head(isDefault(co.chapter_id) ? "dfl" : "ch", { ...looks(co.chapter_id), id: co.chapter_id, name: co.name, ...(co.color ? { color: co.color } : {}),
        start: co.since || null, end: waits ? null : co.until, end_pending: !!waits }, co.since ? at(co.since) : 0, { pre: !co.since }));
    } else if (dfl || (m.beneath && !(began < 0))) heads.unshift(head("dfl", { ...(m.beneath || ch), start: null }, 0, { pre: true }));
    if (nowMin != null) {
      // the default, from when it took over
      if (dfl && began != null && began >= 0 && !heads.some((h) => h.k === "dfl" && !h.pre && h.a === began)) heads.push(head("dfl", ch, began));
      // what comes next, where no list has it: the default after an end that waits, or last night's chapter still to come (its end is not told yet)
      const a = at(nx?.at);
      if (nx?.name && a != null && a >= 0 && a < 1440 && (nx.pending || a > nowMin)) {
        const r = { id: nx.id, name: nx.name, start: nx.pending ? null : nx.at, nominal: nx.at, pending: !!nx.pending };
        if (isDefault(nx.id)) { if (nx.pending) heads.push(head("dfl", { ...(m.beneath || {}), ...r }, a)); }
        else if ((!ch || dfl || runsOn) && !heads.some((h) => h.r.id === nx.id && Math.abs(h.a - a) < 720)) heads.push(head("ch", { ...looks(nx.id), ...r }, a, { open: true }));
      }
    }
    const list = m.tomorrow && (Array.isArray(m.tomorrow.chapters) ? m.tomorrow.chapters : []).filter((c) => at(c?.nominal) != null);
    const bound = Math.min(Infinity, ...(list || []).filter((c) => !c.latest && !/^(motion|asleep|sensor)$/.test(c.kind)).map((c) => at(c.nominal)));
    for (const r of m.after) {
      const a = at(r.start || r.nominal);
      if (a >= 1440 && a < bound && (!list || list.length || r.end || r.end_pending)) heads.push({ k: "ch", r, a });
    }
    return bound;
  }

  /* ---------- words ---------- */
  const TITLES = { running: "Running the building", idle: "Nothing scheduled now" };
  const SHORT = { running: "Running", hold: "By hand", off: "Paused", idle: "Idle" };
  const STATE_ICON = { running: "mdi:robot-outline", hold: "mdi:hand-back-left-outline", off: "mdi:robot-off-outline", idle: "mdi:robot-confused-outline" };
  const SKY = {
    sunny: ["mdi:weather-sunny", "Sunny"], cloudy: ["mdi:weather-cloudy", "Cloudy"], dark: ["mdi:weather-night", "Dark"],
  };
  const KIND = {
    clock: ["mdi:clock-outline", "at a set time"], sun: ["mdi:weather-sunset", "with the sun"], motion: ["mdi:motion-sensor", "on motion"],
    asleep: ["mdi:sleep", "when the building is asleep"], sensor: ["mdi:radar", "on a sensor"],
  };

  const minLabel = (hass, min) => (min == null ? "" : fmtHHMM(hass, `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`));
  /* Run only when occupied: where the building stands; brief for the tile. "" on other days */
  function presLine(hass, m, brief = false) {
    const p = m.presence;
    if (!p || !p.state) return "";
    if (p.state === "empty") return brief ? "empty · lights off" : `Empty · lights off since ${fmtT(hass, p.since)}`;
    if (p.state === "fading_off") {
      const ms = Date.parse(p.fade_ends_at) - Date.now();
      return brief ? "lights fading off" : `Nobody here · lights fading off${isFinite(ms) ? ` · ${Math.max(1, Math.ceil(ms / 60000))} min left` : ""}`;
    }
    if (p.sensor_down) return brief ? "sensors unavailable" : "Sensors unavailable · lights stay as they are";
    if (p.active) return brief ? "someone is here" : "In use · someone is here";
    return p.off_at ? `${brief ? "quiet" : "Quiet"} · lights fade off at ${fmtT(hass, p.off_at)}` : brief ? "in use" : "In use";
  }
  /* how it is paused: "paused", or "paused until 6:46 AM" when it resumes by itself */
  const offText = (hass, m) => `paused${m.paused?.until ? ` until ${fmtT(hass, m.paused.until)}` : ""}`;
  const switchText = (hass, m) => `Cadence is ${m.state === "off" ? offText(hass, m) : "running"}`;
  const SILENT = "Cadence did not answer";
  /* What is said of a command once it is answered. The card's own sentence (`own`: {stands(m), says(m)}) when Cadence has taken it and the state
     stands as it asked; else Cadence's own words. Written alike in station-cadence-view.js and station-cadence-tablet.js */
  const saying = (res, m, own) => (res.ok && own?.stands(m) ? own.says(m) : res.message) || (res.ok ? "Done" : "Cadence refused that");
  const switching = (hass, mode) => ({ stands: (m) => isSwitched(m, mode), says: (m) => switchText(hass, m) });
  /* the same in short, under a title. The name of a storyline or a place does not say who is paused, so the text does: "Cadence paused
     until 6:46 AM"; under "Cadence" it is "Paused until 6:46 AM" */
  const offUnder = (title, hass, m) => (title === "Cadence" ? cap(offText(hass, m)) : `Cadence ${offText(hass, m)}`);
  function holdText(hass, m) {
    if (m.hold?.until) return `Resumes at ${fmtT(hass, m.hold.until)}`;
    return m.next ? `Resumes when ${m.next.name} starts${m.next.at && !m.next.pending ? ` · ${fmtT(hass, m.next.at)}` : ""}` : "Resumes at the next chapter";
  }
  /* "By hand · 32 min left", "Changed by hand" with nothing to count to: the same words as station-cadence-view and the tablet toggle */
  function holdLeft(m, now = Date.now()) {
    // the same maths as station-cadence-view.js (holdEnd) and station-cadence-tablet.js: keep the three identical
    const h = m.hold || {}, nx = m.next;
    const until = h.until ? Date.parse(h.until) : NaN, nxAt = nx && !nx.pending && nx.at ? Date.parse(nx.at) : NaN;
    const at = !isNaN(until) ? (h.timed && !isNaN(nxAt) && nxAt <= until ? nxAt : until) : !h.timed && !isNaN(nxAt) ? nxAt : null;
    return at == null ? null : at - now;
  }
  const holdSpan = (left) => {
    const min = Math.floor(left / 60000), h = Math.floor(min / 60), r = min % 60;
    return left < 60000 ? "under a minute" : min < 60 ? `${min} min` : r ? `${h} h ${r} min` : `${h} h`;
  };
  function holdShort(m, now = Date.now()) {
    const left = holdLeft(m, now);
    return left == null ? "Changed by hand" : `By hand · ${holdSpan(left)} left`;
  }
  function nextText(hass, m) {
    const n = m.next;
    if (!n) return "";
    const ch = rowOf(m, n.id);
    if (n.pending) {
      if (isDefault(n.id)) return "when it is ready"; // after a chapter whose end waits
      const k = ch?.kind;
      return (k === "motion" ? "waiting for motion" : k === "asleep" ? "when the building falls asleep" : k === "sensor" ? "waiting for its sensor" : "waiting")
        + (ch?.latest ? ` · by ${fmtT(hass, ch.latest)}` : "");   // Cadence 0.9.1+ says when it starts at the latest
    }
    if (ch && soonerBy(ch) && Date.parse(ch.start) === Date.parse(n.at)) return sooner(hass, ch);
    return n.at ? `${fmtT(hass, n.at)} · ${until(n.at)}` : "";
  }
  /* a start by the sun that light can bring forward (Cadence 0.25.0+), until it has started: "5:33 PM, or sooner from 2:33 PM" */
  const soonerBy = (r) => !!r.light_from && Date.parse(r.start || r.nominal) > Date.now();
  const sooner = (hass, r) => `${fmtT(hass, r.start || r.nominal)}, or sooner from ${fmtT(hass, r.light_from)}`;

  /* ---------- away mode (Cadence 0.9.0+): the same words on the tile, Now and the Away page ---------- */
  const AWAY_ICON = "mdi:home-export-outline";
  const AWAY_ENDS = [[1, "1 day"], [2, "2 days"], [3, "3 days"], [7, "1 week"], [14, "2 weeks"]];
  const awayIcon = (a) => (a?.state === "visit" ? "mdi:home-account" : AWAY_ICON);
  /* last day of the running period */
  const awayEnd = (hass, a) => a.period?.end || a.periods.find((p) => p.current)?.end
    || (a.until && !isNaN(Date.parse(a.until)) ? nowParts(hass, new Date(Date.parse(a.until) - 1000)).date : "");
  /* one line for where the running period stands; brief for the tile */
  function awayLine(hass, a, brief = false) {
    if (a.state === "visit") {
      if (a.sensor_down) return brief ? "sensors unavailable" : "Sensors unavailable · staying as it is";
      if (a.sensor_active) return brief ? "someone is here" : `Someone is here${a.normal_template ? ` · ${a.normal_template}` : ""}`;
      const at = a.back_at ? `away lights at ${fmtT(hass, a.back_at)}` : "";
      return brief ? at || "someone was here" : `Someone was here${at ? ` · ${at}` : ""}`;
    }
    if (a.state === "returning") {
      const ms = Date.parse(a.fade_ends_at) - Date.now();
      return brief ? "going back to away lights" : `Going back to away lights${isFinite(ms) ? ` · ${Math.max(1, Math.ceil(ms / 60000))} min left` : ""}`;
    }
    return brief ? "away lights on" : "Away lights on";
  }
  const awayRange = (hass, p) => (p.start === p.end ? fmtDay(hass, p.start) : `${fmtDay(hass, p.start)} to ${fmtDay(hass, p.end)}`);
  const awaySpan = (hass, p) => `Away ${p.start === p.end ? "on" : "from"} ${awayRange(hass, p)}`;
  /* not running: what the queue holds next, for the Away row on Now */
  function awayNext(hass, m) {
    const a = m.away;
    if (!a.configured) return "Not set up yet";
    const p = a.periods[0];
    if (!p) return "Nothing scheduled";
    // a period that has begun but is not running
    if (p.current) return `Away until ${fmtDay(hass, p.end)} · ${m.state === "off" ? "waits while Cadence is paused" : "not running yet"}`;
    return awaySpan(hass, p);
  }
  const lastCommand = (hass, eid) => hass?.states?.[eid]?.attributes?.last_command || null;

  /* ---------- pop-up preferences (per screen) ---------- */
  // nothing opens on its own unless Home Assistant asks; a screen opts in to the rest under "This screen"
  const POP_DEFAULTS = { tablet: { ask: true, switch: false, hold: false, chapter: false }, phone: { ask: true, switch: false, hold: false, chapter: false } };
  let cardPopup = null; // defaults from a card's `popup:` config on this dashboard
  const popOwn = () => { try { return JSON.parse(store.get(POP_KEY) || "{}") || {}; } catch (e) { return {}; } };
  const popPrefs = () => ({ ...POP_DEFAULTS[isTablet() ? "tablet" : "phone"], ...(cardPopup || {}), ...popOwn() });
  const setPop = (k, v) => { const o = popOwn(); o[k] = v; store.set(POP_KEY, JSON.stringify(o)); };

  const THEME_VARS = [
    "--primary-text-color", "--secondary-text-color", "--primary-color", "--accent-color",
    "--card-background-color", "--ha-card-background", "--secondary-background-color",
    "--divider-color", "--rgb-primary-text-color", "--rgb-primary-color", "--disabled-color",
    "--ha-card-border-radius", "--ha-card-border-color", "--ha-card-border-width", "--ha-card-box-shadow",
    "--error-color", "--success-color", "--warning-color", "--amber-color", "--orange-color", "--state-icon-color",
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
  const themeSig = (h) => (h?.themes ? `${h.themes.theme}|${h.themes.darkMode}` : "");

  /* ---------- shared styles ---------- */
  const shared = css`
    :host {
      --cad-on: var(--primary-color, #03a9f4);
      --cad-on-deep: color-mix(in srgb, var(--cad-on) 70%, #000);   /* under white words */
      --cad-hold: var(--orange-color, #ff9800);
      --cad-off: var(--disabled-color, #8a8a8a);
      --cad-idle: #7d8ea3;
      --soft: rgba(var(--rgb-primary-text-color, 225, 225, 225), 0.07);
      --soft2: rgba(var(--rgb-primary-text-color, 225, 225, 225), 0.12);
      --accent: var(--primary-color, #03a9f4);
      --warn: var(--warning-color, #ffa600);
      -webkit-tap-highlight-color: transparent;
    }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
    button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 500;
      background: var(--soft); color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .chip ha-icon { --mdc-icon-size: 15px; }
    .chip.st { color: var(--sc); background: color-mix(in srgb, var(--sc) 15%, transparent); }
    .chip.warn { color: color-mix(in srgb, var(--warn) 70%, var(--primary-text-color)); background: color-mix(in srgb, var(--warn) 16%, transparent); }

    /* day ribbon */
    .rb { position: relative; user-select: none; -webkit-user-select: none; }
    .rb-row { position: relative; border-radius: 8px; overflow: hidden; background: var(--soft); }
    .rb-ch { height: 34px; }
    .rb.mini .rb-ch { height: 16px; border-radius: 5px; }
    .night { position: absolute; top: 0; bottom: 0; background: rgba(0, 0, 0, 0.16); pointer-events: none; }
    .blk { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; overflow: hidden; padding: 0 6px;
      background: color-mix(in srgb, var(--c) 30%, transparent); border-left: 2px solid var(--c); font-size: 11px; font-weight: 600;
      color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color)); white-space: nowrap; cursor: pointer; }
    .blk.cur { background: color-mix(in srgb, var(--c) 52%, transparent); }
    .blk.wait { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--c) 22%, transparent) 0 5px, transparent 5px 10px); }
    .blk.past { opacity: 0.55; }
    /* the default beneath the day; a chapter nobody can say the end of yet; one that is not pressed */
    .blk.dfl { background: color-mix(in srgb, var(--c) 12%, transparent); border-left-color: color-mix(in srgb, var(--c) 45%, transparent); font-weight: 500; color: var(--secondary-text-color); }
    .blk.dfl.cur { background: color-mix(in srgb, var(--c) 24%, transparent); }
    .blk.dfl.wait { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--c) 14%, transparent) 0 5px, transparent 5px 10px); }
    .blk.open { background: linear-gradient(90deg, color-mix(in srgb, var(--c) 40%, transparent), color-mix(in srgb, var(--c) 8%, transparent)); }
    .blk.still, .blk.dfl { cursor: default; }
    .rb.mini .blk { padding: 0; font-size: 0; cursor: inherit; }
    .now { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; background: var(--primary-text-color); border-radius: 1px;
      pointer-events: none; box-shadow: 0 0 0 1px var(--bg, var(--card-background-color, #1c1c1c)); }
    .now::before { content: ""; position: absolute; top: -3px; left: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--primary-text-color); }
    .rb.mini .now { top: -2px; bottom: -2px; }
    .rb.mini .now::before { display: none; }
    .hours { position: relative; height: 16px; margin-top: 6px; font-size: 11px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
    .hours span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    .hours span:first-child { transform: none; }
    .hours span:last-child { transform: translateX(-100%); }
    .sun { position: absolute; top: -1px; display: flex; align-items: center; gap: 2px; transform: translateX(-50%); }
    .sun ha-icon { --mdc-icon-size: 13px; color: var(--amber-color, #ffc107); }
    /* day ribbon, fitted (phones): every chapter is at least as wide as its name, and wider the longer it
       runs, so time goes left to right but not to scale; start times sit under each chapter. It scrolls
       sideways when the day is wider than the screen, and opens centred on now (fitCentre). */
    .rb-fit { --fade: 22px; display: flex; overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain; }
    .rb-fit::-webkit-scrollbar { display: none; }
    .rb-fit.ml { -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--fade)); mask-image: linear-gradient(90deg, transparent, #000 var(--fade)); }
    .rb-fit.mr { -webkit-mask-image: linear-gradient(270deg, transparent, #000 var(--fade)); mask-image: linear-gradient(270deg, transparent, #000 var(--fade)); }
    .rb-fit.ml.mr { -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
      mask-image: linear-gradient(90deg, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent); }
    .fc { position: relative; flex: 1 0 auto; min-width: calc(var(--d) * 0.25px); display: flex; flex-direction: column; }
    .fc .blk { position: relative; flex: none; height: 34px; padding: 0 8px; border-left: none; }
    .fc .blk > span { position: relative; }
    .fc .blk.cur { background: color-mix(in srgb, var(--c) 30%, transparent); }
    .fc .done { position: absolute; left: 0; top: 0; bottom: 0; background: color-mix(in srgb, var(--c) 34%, transparent); pointer-events: none; }
    .fc.gap .blk { cursor: default; font-weight: 500; }
    .fc .blk.dfl.cur { background: color-mix(in srgb, var(--c) 12%, transparent); }
    .fc:first-child .blk { border-radius: 8px 0 0 8px; }
    .fc:last-child .blk { border-radius: 0 8px 8px 0; }
    .fc:first-child:last-child .blk { border-radius: 8px; }
    .ft { margin-top: 6px; padding: 0 8px 0 2px; font-size: 10.5px; line-height: 14px; white-space: nowrap; color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums; }
    .fc.cur .ft { color: var(--primary-text-color); font-weight: 600; }
    /* now: how far the current chapter has run fills its block, and a short line marks the spot under it, so the
       name is never crossed out */
    .fc .now { top: 30px; bottom: auto; height: 8px; z-index: 1; }
  `;

  /* Draw the day: its chapters, sun and now. With chapters after midnight it runs on to the end of the night, until noon at the latest */
  function ribbon(hass, m, { mini = false, fit = false, onPick } = {}) {
    const { nowMin, pieces } = dayOf(hass, m), timed = pieces.filter((x) => x.a != null);
    const total = Math.min(2160, Math.max(1440, ...timed.map((x) => x.b ?? x.a + 120)));
    const pct = (min) => `${(Math.max(0, Math.min(total, min)) / total) * 100}%`;
    const blocks = timed.map((x) => ({ ...x, b: Math.min(total, x.b ?? total) })).filter((x) => x.b > x.a);
    const sr = minOf(m.sunrise), ss = minOf(m.sunset);
    if (fit && !mini && blocks.length) return ribbonFit(hass, m, { blocks, nowMin, onPick });
    const nearSun = (min) => [sr, ss].some((x) => x != null && Math.abs(x - min) < 80);
    const hours = mini ? [] : [0, 6, 12, 18, 24, 30, 36].filter((h) => h === 0 || h === 24 || (h * 60 <= total && !nearSun(h * 60)));
    return html`
      <div class="rb ${mini ? "mini" : ""}" role="img"
        aria-label=${`Today: ${blocks.map((x) => `${x.r.name} ${fromWhen(hass, x)}`).join(", ")}`}>
        <div class="rb-row rb-ch">
          ${sr != null ? html`<div class="night" style="left:0;width:${pct(sr)}"></div>` : ""}
          ${ss != null ? html`<div class="night" style="left:${pct(ss)};right:${sr != null && total > 1440 + sr ? pct(total - 1440 - sr) : 0}"></div>` : ""}
          ${blocks.map((x) => {
            const past = nowMin != null && x.b <= nowMin;
            const w = ((x.b - x.a) / total) * 100;
            return html`<div class="${blkClass(x, past)} ${mini || pickable(x, onPick) ? "" : "still"}"
              style="--c:${x.r.color || "var(--cad-idle)"};left:${pct(x.a)};width:${w}%"
              title="${x.r.name} · ${fromWhen(hass, x)}"
              @click=${pickable(x, onPick) ? () => onPick(x.r) : null}>${!mini && w > 7 ? x.r.name : ""}</div>`;
          })}
        </div>
        ${nowMin != null ? html`<div class="now" style="left:${pct(nowMin)}"></div>` : ""}
        ${hours.length ? html`
          <div class="hours">
            ${hours.map((h) => html`<span style="left:${pct(h * 60)}">${h * 60 === total ? "" : minLabel(hass, h * 60).replace(":00", "")}</span>`)}
            ${sr != null ? html`<span class="sun" style="left:${pct(sr)}"><ha-icon icon="mdi:weather-sunset-up"></ha-icon></span>` : ""}
            ${ss != null ? html`<span class="sun" style="left:${pct(ss)}"><ha-icon icon="mdi:weather-sunset-down"></ha-icon></span>` : ""}
          </div>` : ""}
      </div>`;
  }

  /* a block of either ribbon: its classes, whether it can be pressed (what runs from yesterday and the default cannot), and since when it runs */
  const blkClass = (x, past) => `blk ${x.k === "dfl" ? "dfl" : ""} ${x.cur ? "cur" : ""} ${x.r.pending ? "wait" : ""} ${x.open ? "open" : ""} ${past ? "past" : ""}`;
  const pickable = (x, onPick) => !!onPick && x.k === "ch" && !x.pre;
  const fromWhen = (hass, x) => (x.pre ? "from yesterday" : minLabel(hass, x.from ?? x.a));

  /* The fitted ribbon scrolls: fade the side that has more, and keep now in the middle until someone moves it
     (then leave it alone for a minute). Called by the sheet after each render. */
  const fitEdges = (el) => {
    const max = el.scrollWidth - el.clientWidth;
    el.classList.toggle("ml", el.scrollLeft > 2);
    el.classList.toggle("mr", el.scrollLeft < max - 2);
  };
  const fitTouched = (e) => { e.currentTarget._userAt = Date.now(); };
  const fitCentre = (root) => root?.querySelectorAll(".rb-fit").forEach((el) => {
    const now = el.querySelector(".now");
    if (now && el.clientWidth && !(el._userAt && Date.now() - el._userAt < 60000)) {
      el.scrollLeft += now.getBoundingClientRect().left - el.getBoundingClientRect().left - el.clientWidth / 2;
    }
    fitEdges(el);
  });

  /* The fitted day: one column per chapter (its name, its start time under it). The now line is placed inside
     its own column, so it stays true to the chapter it falls in while the columns themselves are not to
     scale. A chapter is one plain block: no coloured edge
     and no night tint, which both read as another chapter starting. Where nothing runs there is a plain column with no name. */
  function ribbonFit(hass, m, { blocks, nowMin, onPick }) {
    const cols = [], gap = (a, b, name = "") => { if (b > a) cols.push({ gap: true, a, b, r: { name, color: "var(--cad-idle)" } }); };
    gap(0, blocks[0].a, m.nights ? "" : m.carry_over?.name);
    blocks.forEach((x, i) => { cols.push(x); gap(x.b, blocks[i + 1]?.a ?? 1440); });
    const time = (x) => `${x.r.pending ? "~" : ""}${minLabel(hass, x.from ?? x.a).replace(":00", "")}`;
    return html`
      <div class="rb" role="img"
        aria-label=${`Today: ${blocks.map((x) => `${x.r.name} ${fromWhen(hass, x)}`).join(", ")}`}>
        <div class="rb-fit" @scroll=${(e) => fitEdges(e.currentTarget)}
          @pointerdown=${fitTouched} @touchstart=${fitTouched} @wheel=${fitTouched}>
          ${cols.map((x) => {
            const past = nowMin != null && x.b <= nowMin;
            const here = nowMin != null && nowMin >= x.a && nowMin < x.b;
            const nowAt = here ? ((nowMin - x.a) / (x.b - x.a)) * 100 : 0;
            return html`
              <div class="fc ${x.gap ? "gap" : ""} ${x.cur ? "cur" : ""}" style="--c:${x.r.color || "var(--cad-idle)"};--d:${x.b - x.a};flex-grow:${x.b - x.a}">
                <div class="${blkClass(x, past)} ${x.gap || pickable(x, onPick) ? "" : "still"}"
                  title="${x.r.name} · ${fromWhen(hass, x)}" @click=${pickable(x, onPick) ? () => onPick(x.r) : null}>
                  ${here ? html`<div class="done" style="width:${nowAt}%"></div>` : ""}
                  <span>${x.r.name}</span>
                </div>
                <div class="ft">${time(x)}</div>
                ${here ? html`<div class="now" style="left:${nowAt}%"></div>` : ""}
              </div>`;
          })}
        </div>
      </div>`;
  }

  /* ================================================================== */
  /* Sheet                                                               */
  /* ================================================================== */
  class CadenceSheet extends Base {
    static get properties() {
      return {
        hass: { attribute: false },
        _tab: { state: true }, _dialog: { state: true }, _closing: { state: true },
        _sheetY: { state: true }, _subY: { state: true }, _sub: { state: true }, _subClosing: { state: true },
        _confirm: { state: true }, _toastMsg: { state: true }, _tick: { state: true }, _reason: { state: true },
        _aw: { state: true }, _awayBusy: { state: true }, _awayErr: { state: true }, _busy: { state: true }, _story: { state: true },
      };
    }

    constructor() {
      super();
      this._dialog = isDialog();
      const t = store.get(TAB_KEY);
      this._tab = TABS.includes(t) ? t : "now";
      if (this._tab === "away" || (!this._dialog && this._tab === "screen")) this._tab = "now";
      this._closing = false;
      this._sheetY = 0;
      this._subY = 0;
      this._sub = null; // phone sub-sheet: { kind: "chapter", r } | { kind: "screen" } | { kind: "away" }
      this._confirm = null;
      this._tick = 0;
      this._reason = null; // why a trigger opened us
      this._aw = {}; // away time being added: { start: "" = today | date, days: n | 0, end: date | "" }
      this._awayBusy = null; // the away action Cadence has not answered yet
      this._awayErr = null; // why Cadence refused the last away command
      this._story = storyOf({}); // whose this is: {sid, name, controls, entity}, for as long as it is open (openSheet)
      this._busy = false; // a command waits for Cadence's answer
      this._deaf = 0; // just changed over from another storyline: no press until then, it was meant for what was there
      this.addEventListener("click", (e) => { if (performance.now() < this._deaf) { e.stopPropagation(); e.preventDefault(); } }, true);
    }
    /* the storyline's state: { m, via } */
    _read() { return this._story.bad ? { m: null, via: "bad" } : current(this.hass, this._story.sid, this._eid, this._hide); }
    /* The words left out of names here, read. What the card it was opened from says now; when that has gone, what another here says of the
       storyline, else what was last said. Opened by itself: what the cards here say, else what the last one that has gone said */
    get _hide() {
      const { sid, hide_text: given } = this._story, k = sid || "", from = hidden.get(this._from);
      if (from) this._spoke = true;
      const here = from ? from[k] : this._spoke || given === undefined ? hiddenHere(sid) : undefined;
      if (here !== undefined) this._words = here;
      else if (this._words === undefined) this._words = given;
      return readHidden(this._words !== undefined ? this._words : hidden.left[k]);
    }
    /* its status entity: the one it was opened with, else as the page has it. One that a tile names stays, though the tile leaves */
    get _eid() {
      const { sid, entity } = this._story;
      this._kept = renamedOf(sid) || this._kept;
      return entity || this._kept || eidOf(sid);
    }
    get _who() { return whoOf(this.hass, this._story, this._eid); }
    get _title() { return this._who ? `Cadence · ${this._who}` : "Cadence"; }
    /* what may be done, by its `controls`: "all", or "basic" (Resume, and the switch) */
    _may(what) { const c = this._story.controls; return c === "full" || (what === "basic" && c === "basic"); }
    /* whether it has a page: for another storyline there is no This screen, and Away only with full controls, where it is set up there */
    _has(tab, m) {
      const { sid, bad } = this._story;
      return tab === "now" || (!bad && (tab === "today" || (tab === "away" ? !!m?.away && (!sid || (m.away.configured && this._may("all"))) : !sid)));
    }
    /* whether an away period runs, to be said whatever may be done to it */
    _isAway(m) { return !!m.away?.active && (!this._story.sid || m.away.configured); }

    connectedCallback() {
      super.connectedCallback();
      this.setAttribute("layout", this._dialog ? "dialog" : "sheet");
      this._mq = window.matchMedia(DIALOG_QUERY);
      this._onMq = (e) => {
        this._dialog = e.matches;
        this.setAttribute("layout", this._dialog ? "dialog" : "sheet");
        if (!this._dialog && (this._tab === "screen" || this._tab === "away")) { this._sub = { kind: this._tab }; this._tab = "now"; }
        else if (this._dialog && this._sub && this._sub.kind !== "chapter") { this._tab = this._sub.kind; this._sub = null; }
        this._sheetY = 0;
        this._subY = 0;
      };
      this._mq.addEventListener?.("change", this._onMq);
      this._hassT = setInterval(() => {
        const h = getHass();
        if (h && h !== this.hass) {
          const sig = themeSig(h);
          if (this._themeSig !== undefined && sig !== this._themeSig) {
            setTimeout(() => applyTheme(this, this._themeSrc || document.querySelector("home-assistant")), 60);
          }
          this._themeSig = sig;
          this.hass = h;
        }
      }, 250);
      this._clockT = setInterval(() => this._tick++, 20000); // keep "in 12 min" and the now line moving
      this._onData = () => this.requestUpdate();
      window.addEventListener("cadence-data", this._onData);
      this._onKey = (e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        if (this._confirm) this._cancelConfirm();
        else if (this._sub) this._closeSub();
        else this.close();
      };
      window.addEventListener("keydown", this._onKey, true);
    }

    disconnectedCallback() {
      clearInterval(this._hassT);
      clearInterval(this._clockT);
      clearTimeout(this._tt);
      window.removeEventListener("cadence-data", this._onData);
      window.removeEventListener("keydown", this._onKey, true);
      this._mq?.removeEventListener?.("change", this._onMq);
      super.disconnectedCallback();
    }

    close() {
      if (this._closing) return;
      this._closing = true;
      haptic();
      lastClosed = Date.now();
      setTimeout(() => this.remove(), 240);
    }
    openTab(tab) {
      if (!TABS.includes(tab)) return;
      if (!this._has(tab, this._read().m)) tab = "now"; // (Away too, on a Cadence older than 0.9.0)
      if (!this._dialog && (tab === "screen" || tab === "away")) { this._sub = { kind: tab }; return; }
      this._setTab(tab, false);
    }
    _setTab(tab, feel = true) {
      if (tab === this._tab) return;
      if (feel) haptic("selection");
      this._tab = tab;
      if (tab !== "away" && !this._story.sid) store.set(TAB_KEY, tab); // a screen never opens on Away by itself
      this.renderRoot?.querySelector(".body")?.scrollTo?.({ top: 0 });
    }
    _openSub(sub) { haptic("light"); this._subClosing = false; this._subY = 0; this._sub = sub; }
    _closeSub() {
      if (!this._sub || this._subClosing) return;
      this._subClosing = true;
      haptic();
      setTimeout(() => { this._sub = null; this._subClosing = false; this._subY = 0; }, 220);
    }
    _toast(msg, long = false) {
      this._toastLong = long; // Cadence's own answers: whole, on as many lines as they need
      this._toastMsg = msg;
      clearTimeout(this._tt);
      this._tt = setTimeout(() => (this._toastMsg = null), long ? 7000 : 2600);
    }
    _toastEl() {
      return html`<div class="toast ${this._toastLong ? "long" : ""}" role="status">${this._toastMsg}</div>`;
    }

    /* ---------- actions ---------- */
    /* A command, of any storyline: send it, wait for Cadence's answer and say what came of it (`saying`) */
    async _send(data, own) {
      if (this._busy) return false;
      this._busy = true;
      const res = await this._asked(data, own && (() => own.stands(this._read().m)));
      this._busy = false;
      if (!this.isConnected) return res.ok; // closed meanwhile, or another storyline's now
      this.hass = getHass() || this.hass; // (the state the answer came with)
      haptic(res.ok ? "success" : "failure");
      this._toast(saying(res, this._read().m, own), true);
      return res.ok;
    }
    /* Send, and wait for Cadence's own answer: {ok, message}, from last_command of the storyline addressed, or from the app's API itself. One bound
       round both: 6 s after the press nobody has answered, whether it is the sending or the answer that hangs. As in station-cadence-view.js */
    async _asked(data, stands) {
      const { sid } = this._story, eid = this._eid, { via } = this._read(), t0 = Date.now();
      const last = () => lastCommand(getHass() || this.hass, eid), before = Date.parse(last()?.at) || 0;
      let done = null, look = null; // done: what the API answered, or why it could not be sent; look: again at once
      command(this.hass, data, via, sid, stands).then((r) => { if (via === "ingress") { done = r; look?.(); } },
        (err) => { console.warn("[cadence-card]", data, err); done = { ok: false, message: err?.message || SILENT }; look?.(); });
      while (this.isConnected && Date.now() - t0 < 6000) {
        const lc = last();
        if (done) return done;
        if (lc?.command === data.command && Date.parse(lc.at) > before) return lc;
        await new Promise((next) => { look = next; setTimeout(next, 200); });
      }
      return { ok: false, message: SILENT };
    }
    /* the switch: Resume at once. Pause asks for how long, also while it is paused: one way can be made the other */
    _setOn(on, m) {
      const isOff = m.state === "off", who = this._who;
      if ((on && !isOff) || !this._may("basic")) return;
      const send = (mode) => this._send({ command: "switch", mode }, switching(this.hass, mode));
      if (on) { haptic("medium"); send("on"); return; }
      this._ask({
        icon: "mdi:pause", tone: "danger", title: `${isOff ? "Keep Cadence paused" : "Pause Cadence"}${who ? ` for ${who}` : ""}?`,
        text: isOff ? `It is paused until ${m.paused?.until ? fmtT(this.hass, m.paused.until) : "someone resumes it"}. Nothing changes now.`
          : `Cadence stops changing ${who || "lights and music"}. Everything stays as it is now.`,
        ways: [{ go: "Until I resume it", run: () => send("off") }, { go: "For the rest of today", run: () => send("off_today") }],
      });
    }
    _resume() {
      if (!this._may("basic")) return;
      haptic("medium");
      this._send({ command: "resume" });
    }
    /* cur: the one running, sent again at once with its music, which plays on when it was started early; any other starts early, now or over some minutes */
    _apply(r, variant, cur) {
      if (!this._may("all")) return;
      const who = this._who, { m } = this._read(), again = cur && m?.chapter?.by !== "hand";
      const what = () => { const now = this._asNow(r); return { name: now.name, look: variant && (now.variants.find((x) => x.key === variant.key) || variant).label }; }; // (by the names of now)
      const named = () => { const { name, look } = what(); return `${name}${look ? ` · ${look}` : ""}`; };
      const send = (min, music = "auto") => {
        const own = { stands: (now) => { const { name, look } = what(), did = now?.chapter?.by === "hand" ? { name: now.chapter.name, variant: now.variant?.label } : now?.applied; return did?.name === name && (!look || did.variant === look); },
          says: () => `Started ${named()}${min ? `, fading over ${min} min` : ""}` };
        this._send({ command: "apply", chapter_id: r.id, variant_key: variant?.key || "", ...(cur ? {} : { fade_minutes: min }), ...(again ? {} : { music }) }, own);
        if (this._sub) this._closeSub();
      };
      const start = (min) => (rowOf(this._read().m, r.id)?.music_new ? this._ask({ ...MUSIC_WHEN, tone: "on", ways: MUSIC_WAYS.map(([go, music]) => ({ go, run: () => send(min, music) })) }) : send(min));
      this._ask({
        icon: "mdi:play-circle-outline", tone: "on",
        title: () => `Start ${named()}${who ? ` for ${who}` : ""}${cur ? " now" : ""}?`,
        text: `${cur ? `Its scenes${again ? " and music" : ""} start right away.` : `It is on the schedule ${r.start ? "for" : "from"} ${fmtT(this.hass, r.start || r.nominal)}.`} ${m?.state === "off" ? `${switchText(this.hass, m)}: it carries on from there once it resumes.` : "Cadence carries on from there at the next chapter."}`,
        ways: cur ? [{ go: "Start", run: () => send() }] : [...(this._story.skip ? [{ go: `Fade over ${this._story.skip} min`, run: () => start(this._story.skip) }] : []), { go: "Now", run: () => start(0) }],
      });
    }
    /* Away: send, then wait for Cadence's own answer (last_command) and show it as it is */
    async _awayCmd(data) {
      if (this._awayBusy || !this._may("all")) return false;
      this._awayBusy = data.action;
      this._awayErr = null;
      const res = await this._asked({ command: "away", ...data });
      this._awayBusy = null;
      if (!this.isConnected) return !!res.ok; // closed meanwhile, or another storyline's now
      const text = saying(res);
      haptic(res.ok ? "success" : "failure");
      if (!res.ok) this._awayErr = text; // stays until dismissed or the next try
      this._toast(text, true);
      return !!res.ok;
    }
    _awayAdd(start, end) {
      haptic("medium");
      this._awayCmd({ action: "add", start, end }).then((ok) => { if (ok) this._aw = {}; });
    }
    _awayNow() {
      haptic("medium");
      this._awayCmd({ action: "now" });
    }
    _awayEnd(m) {
      const own = m.away?.normal_template, who = this._who;
      this._ask({
        icon: "mdi:home-import-outline", title: "End away now?", // (Away times are the whole site's: another storyline's ends the first one's too)
        text: `${who ? `Away mode stops for the whole site, and ${who} runs ${own || "its own template"} again today.` : `Away mode stops and today runs ${own || "its own template"} again.`} Away time scheduled for later stays.`,
        go: "End away",
      }, () => this._awayCmd({ action: "end" }));
    }
    _awayRemove(p) {
      this._ask({
        icon: "mdi:calendar-remove-outline", tone: "danger", title: "Remove this away time?",
        text: `${cap(awayRange(this.hass, p))} will run as ${p.start === p.end ? "a normal day" : "normal days"}.`,
        go: "Remove",
      }, () => this._awayCmd({ action: "remove", period_id: p.id }));
    }
    _openAway() {
      if (this._dialog) this._setTab("away");
      else this._openSub({ kind: "away" });
    }
    /* a question with one way to go on (`go`, then `run`), or with several: `ways`, each {go, run} */
    _ask(c, run) { haptic("warning"); this._confirm = { ways: [{ go: c.go, run }], ...c }; }
    _cancelConfirm() { haptic("selection"); this._confirm = null; }
    _go(way) {
      if (!this._confirm) return;
      this._confirm = null;
      haptic("heavy");
      way.run();
    }
    /* ---------- swipe to close ---------- */
    _hDown = (e) => { this._sd = { y: e.clientY, sub: false }; e.currentTarget.setPointerCapture(e.pointerId); };
    _hDownSub = (e) => { this._sd = { y: e.clientY, sub: true }; e.currentTarget.setPointerCapture(e.pointerId); };
    _hMove = (e) => {
      if (!this._sd) return;
      const dy = Math.max(0, e.clientY - this._sd.y);
      if (this._sd.sub) this._subY = dy; else this._sheetY = dy;
    };
    _hUp = () => {
      if (!this._sd) return;
      const sub = this._sd.sub;
      this._sd = null;
      if (sub) { if (this._subY > 90) this._closeSub(); else this._subY = 0; }
      else if (this._sheetY > 90) this.close(); else this._sheetY = 0;
    };

    /* ---------- render ---------- */
    /* another storyline stopped while its Away is open on a phone: there is no such page any more */
    willUpdate() { if (this._story.sid && this._sub?.kind === "away" && !this._has("away", this._read().m)) this._sub = null; }
    render() {
      if (!this.hass) return html``;
      const { m, via } = this._read();
      return this._dialog ? this._renderDialog(m, via) : this._renderSheet(m, via);
    }

    _renderSheet(m, via) {
      const style = this._sheetY > 0 ? `transform:translateY(${this._sheetY}px);transition:none;` : "";
      const st = m?.state;
      return html`
        <div class="backdrop ${this._closing ? "closing" : ""}" @click=${() => this.close()}></div>
        <div class="sheet ${this._closing ? "closing" : ""} ${this._sub ? "behind" : ""}" style=${style} role="dialog" aria-label=${this._title}>
          <div class="header" @pointerdown=${this._hDown} @pointermove=${this._hMove} @pointerup=${this._hUp} @pointercancel=${this._hUp}>
            <div class="grabber"></div>
            <div class="title-row">
              <ha-icon icon="mdi:movie-open-play" class="brand"></ha-icon>
              <span class="title">${this._title}</span>
              ${m ? html`<span class="chip st" style="--sc:${STATE_COLOR[st]}"><ha-icon .icon=${STATE_ICON[st]}></ha-icon>${SHORT[st]}</span>` : ""}
              ${this._has("screen") ? html`<button class="close" @pointerdown=${(e) => e.stopPropagation()} @click=${() => this._openSub({ kind: "screen" })} aria-label="Pop-ups on this phone">
                <ha-icon icon="mdi:cog-outline"></ha-icon></button>` : ""}
            </div>
            ${m ? html`
              <div class="seg tabs" role="tablist" @pointerdown=${(e) => e.stopPropagation()}>
                ${[["now", "Now"], ["today", "Today"]].map(([k, l]) => html`
                  <button role="tab" class=${this._tab === k ? "on" : ""} aria-selected=${this._tab === k ? "true" : "false"}
                    @click=${() => this._setTab(k)}>${l}</button>`)}
              </div>` : ""}
          </div>
          <div class="body">
            ${m ? (this._tab === "today" ? this._today(m) : this._now(m, via)) : this._empty(via)}
          </div>
          ${this._toastMsg && !this._sub ? this._toastEl() : ""}
        </div>
        ${this._sub ? this._subSheet(m) : ""}
        ${this._confirm ? this._confirmDialog() : ""}
      `;
    }

    _renderDialog(m, via) {
      const st = m?.state;
      const tab = this._has(this._tab, m) ? this._tab : "now", who = this._who;
      const nav = [["now", "mdi:robot-outline", "Now"], ["today", "mdi:timeline-clock-outline", "Today"],
        ["away", AWAY_ICON, "Away"], ["screen", "mdi:tablet-dashboard", "This screen"]].filter(([k]) => this._has(k, m));
      return html`
        <div class="backdrop ${this._closing ? "closing" : ""}" @click=${() => this.close()}></div>
        <div class="dialog ${this._closing ? "closing" : ""}" role="dialog" aria-label=${this._title}>
          <aside class="side">
            <div class="side-head">
              <ha-icon icon="mdi:movie-open-play" class="brand"></ha-icon>
              <span class="side-title">Cadence${who ? html`<span class="side-who">${who}</span>` : ""}</span>
            </div>
            <nav role="tablist">
              ${nav.map(([k, icon, label]) => html`
                <button class="nav-item ${tab === k ? "on" : ""}" role="tab" aria-selected=${tab === k ? "true" : "false"} @click=${() => this._setTab(k)}>
                  <ha-icon .icon=${icon}></ha-icon><span class="nav-name">${label}</span>
                  ${k === "now" && m ? html`<span class="dot" style="background:${STATE_COLOR[st]}"></span>` : ""}
                  ${k === "away" && m.away.active ? html`<span class="dot" style="background:var(--accent)" title="Away is on"></span>` : ""}
                </button>`)}
            </nav>
            <div class="side-spacer"></div>
            ${m ? this._sideInfo(m, via) : ""}
          </aside>
          <main class="content">
            <header class="content-head">
              <h2>${tab === "today" ? "Today" : tab === "screen" ? "This screen" : tab === "away" ? "Away" : "Now"}</h2>
              ${m && tab === "today" && m.template ? html`<span class="chip" title=${m.template_reason || ""}>${m.template}</span>` : ""}
              ${m && tab === "now" ? html`<span class="chip st" style="--sc:${STATE_COLOR[st]}"><ha-icon .icon=${STATE_ICON[st]}></ha-icon>${SHORT[st]}</span>` : ""}
              ${m?.dry_run && tab !== "screen" ? html`<span class="chip warn"><ha-icon icon="mdi:test-tube"></ha-icon>Dry run</span>` : ""}
              <button class="close" @click=${() => this.close()} aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>
            </header>
            <div class="body">
              ${tab === "screen" ? this._screen() : m ? (tab === "today" ? this._today(m) : tab === "away" ? this._awayPage(m) : this._now(m, via)) : this._empty(via)}
            </div>
            ${this._toastMsg ? this._toastEl() : ""}
          </main>
        </div>
        ${this._sub?.kind === "chapter" ? this._chapterDialog(m, this._sub.r) : ""}
        ${this._confirm ? this._confirmDialog() : ""}
      `;
    }

    _empty(via) {
      const admin = this.hass?.user?.is_admin, { bad } = this._story;
      const msg = bad ? ["mdi:help-circle-outline", "This cannot be opened", bad]
        : this._who ? ["mdi:lan-disconnect", `${this._who} is not running`, "Cadence is stopped, or does not run this one. Check it in the Cadence app under Settings → System → Storylines."] : {
        loading: ["mdi:progress-clock", "Asking Cadence…", "Reading the schedule from the Cadence app."],
        offline: ["mdi:lan-disconnect", "Cadence is not running", "The Cadence app stopped publishing its status. Check the app in Settings → Apps."],
        missing: ["mdi:help-circle-outline", "Cadence status not found",
          admin
            ? `No ${eidOf(null)} yet and the Cadence app's ingress API did not answer${Ingress.err ? ` (${Ingress.err})` : ""}. Update Cadence to 0.31.0 or later.`
            : `No ${eidOf(null)} yet. Cadence publishes it; ask an admin to update the app to 0.31.0 or later.`],
      }[via] || ["mdi:help-circle-outline", "Cadence status not found", ""];
      return html`<div class="empty-state"><ha-icon .icon=${msg[0]}></ha-icon><div class="es-t">${msg[1]}</div><div class="es-x">${msg[2]}</div></div>`;
    }

    /* Now: status, chapter, ribbon, the switch, senses */
    _now(m, via) {
      const st = m.state;
      const off = st === "off" ? offText(this.hass, m) : "", to = offTo(m);
      const sub = off ? `Nothing changes by itself${m.paused?.until ? " until then" : ""}` : presLine(this.hass, m);
      const ch = m.chapter;
      const chColor = (ch && (m.timeline.find((r) => r.id === ch.id)?.color || ch.color)) || "var(--cad-idle)";
      const nxt = m.next && offBy(to, m.next.pending ? null : minIn(m, m.next.at)) ? null : m.next; // (none that comes while it is paused)
      const nxtR = nxt && rowOf(m, nxt.id);
      const nxtColor = nxtR?.color || (isDefault(nxt?.id) && m.beneath?.color) || "var(--cad-idle)";
      // the chapter runs to its own end, else to the next one; no bar for the default, nor while nobody can say when it ends
      const run = dayOf(this.hass, m).pieces.find((x) => x.cur), waits = !!run?.r.end_pending && run.open;
      const end = !ch || isDefault(ch.id) || waits ? null : run?.own || (nxt?.at && !nxt.pending ? nxt.at : null), ends = offBy(to, minIn(m, end)) ? null : end;
      const progress = ch?.start && ends
        ? Math.min(1, Math.max(0, (Date.now() - Date.parse(ch.start)) / (Date.parse(ends) - Date.parse(ch.start)))) : null;
      // its own end, said where nothing takes over from it then
      const stops = offBy(to, minIn(m, run?.own)) ? "" : waits ? (isDefault(nxt?.id) ? "" : " · ends when it is ready") : run?.own && Date.parse(run.own) !== Date.parse(nxt?.at) ? ` · until ${fmtT(this.hass, run.own)}` : "";
      const all = this._may("all"), who = this._who;
      const next = nxt ? html`<span class="nx-dot" style="background:${nxtColor}"></span>
              <span class="nx-k">Next</span><span class="nx-n">${nxt.name}</span><span class="nx-t">${nextText(this.hass, m)}</span>` : "";
      return html`
        ${this._reason ? html`<div class="why"><ha-icon icon="mdi:bell-ring-outline"></ha-icon>${typeof this._reason === "function" ? this._reason(this._hide) : this._reason}
          <button class="why-x" @click=${() => (this._reason = null)} aria-label="Dismiss"><ha-icon icon="mdi:close"></ha-icon></button></div>` : ""}
        <section class="hero" style="--sc:${STATE_COLOR[st]}">
          <div class="hero-ic"><ha-icon .icon=${STATE_ICON[st]}></ha-icon></div>
          <div class="hero-t">
            <div class="hero-title">${off ? switchText(this.hass, m) : st === "hold" ? holdShort(m) : st === "running" && who ? `Running ${who}` : TITLES[st]}</div>
            ${sub ? html`<div class="hero-sub">${sub}</div>` : ""}
            ${m.dry_run && !this._dialog ? html`<span class="chip warn hero-dry" title="Cadence logs what it would do and leaves the lights alone"><ha-icon icon="mdi:test-tube"></ha-icon>Dry run · logging only</span>` : ""}
          </div>
          ${off && this._may("basic") ? html`<button class="pill on" ?disabled=${this._busy} @click=${() => this._setOn(true, m)}>Resume</button>` : ""}
        </section>
        ${this._isAway(m) ? html`${this._awayNote()}${this._awayStatus(m, this._has("away", m))}` : ""}
        ${st === "hold" ? html`
          <section class="banner hold">
            <ha-icon icon="mdi:hand-back-left-outline"></ha-icon>
            <div class="b-t"><b>Someone changed things by hand</b><span>${m.hold.since ? `${since(m.hold.since)} · ` : ""}${holdText(this.hass, m)}</span></div>
            ${this._may("basic") ? html`<button class="pill strong" ?disabled=${this._busy} @click=${() => this._resume()}>Resume</button>` : ""}
          </section>` : ""}
        ${m.chapter_hold ? html`
          <section class="banner">
            <ha-icon icon="mdi:timer-sand"></ha-icon>
            <div class="b-t"><b>${rowOf(m, m.chapter_hold.chapter)?.name || "This chapter"} is holding</b>
              <span>while ${m.chapter_hold.label || "its sensor"} stays on${m.chapter_hold.until ? ` · at most until ${fmtT(this.hass, m.chapter_hold.until)}` : ""}</span></div>
          </section>` : ""}

        <section class="chapter" style="--c:${chColor}">
          ${ch ? html`
            <div class="ch-top">
              <span class="ch-label">Now</span>
              ${m.variant ? html`<span class="chip vchip">${m.variant.label}</span>` : ""}
              <span class="ch-since">since ${fmtT(this.hass, ch.start)}${stops}</span>
            </div>
            <div class="ch-name">${ch.name}</div>
            ${m.scenes?.length ? html`<div class="ch-scenes">${m.scenes.join(" · ")}</div>` : ""}
            ${!off && musicText(m) ? html`<div class="ch-music"><ha-icon icon="mdi:music-note-outline"></ha-icon>${musicText(m)}</div>` : ""}
            ${progress != null ? html`<div class="prog"><i style="width:${progress * 100}%"></i></div>` : ""}
          ` : html`<div class="ch-top"><span class="ch-label">Now</span></div><div class="ch-name dim">${m.template ? "Between chapters" : "No template runs today"}</div>`}
          ${!nxt ? "" : all && (nxtR || !isDefault(nxt.id)) ? html`
            <div class="ch-next" role="button" tabindex="0" @click=${() => nxtR && this._pick(nxtR)}>
              ${next}
            </div>` : html`<div class="ch-next still">${next}</div>`}
        </section>

        <section class="section">
          <div class="sec-head"><span>Today</span><span class="sec-sub" title=${m.template_reason || ""}>${m.template || "Nothing runs"}</span></div>
          ${hasDay(m) ? ribbon(this.hass, m, { fit: !this._dialog, onPick: this._picks }) : html`<div class="muted">No chapters today.</div>`}
        </section>

        ${this._may("basic") ? html`<section class="section">
          <div class="sec-head"><span>Cadence</span>${off ? html`<span class="sec-sub">${cap(off)}</span>` : ""}</div>
          <div class="seg big" role="radiogroup" aria-label=${who ? `Cadence for ${who}` : "Cadence"}>
            ${[[true, "on", "mdi:robot-outline", "Running"], [false, "off", "mdi:pause", "Paused"]].map(([on, k, icon, l]) => html`
              <button role="radio" aria-checked=${on === !off ? "true" : "false"} class="${on === !off ? "on" : ""} k-${k}" ?disabled=${this._busy} @click=${() => this._setOn(on, m)}>
                <ha-icon .icon=${icon}></ha-icon>${l}</button>`)}
          </div>
        </section>` : ""}

        ${this._has("away", m) && !m.away.active ? html`
          <button class="row aw-link" @click=${() => this._openAway()}>
            <ha-icon class="aw-ic" .icon=${AWAY_ICON}></ha-icon>
            <span class="r-main"><span class="r-name">Away</span><span class="r-sub">${awayNext(this.hass, m)}</span></span>
            <ha-icon class="r-go" icon="mdi:chevron-right"></ha-icon>
          </button>` : ""}
        ${this._dialog ? this._upcoming(m) : html`<div class="senses">${this._senses(m)}</div>`}
        ${via === "ingress" ? html`<div class="muted small">Read from the Cadence app directly (admin). Cadence publishes ${eidOf(null)} for every account.</div>` : ""}
      `;
    }

    /* whether it is said that the building is occupied: not of another storyline that has no sensor of its own for it */
    _occupies(m) { return m.occupied != null && (!this._story.sid || !!m.presence); }
    _senses(m) {
      const items = [];
      if (m.sky && SKY[m.sky]) items.push([SKY[m.sky][0], SKY[m.sky][1]]);
      if (m.motion != null) items.push([m.motion ? "mdi:motion-sensor" : "mdi:motion-sensor-off", m.motion ? "Motion" : "Quiet"]);
      if (this._occupies(m)) items.push([m.occupied ? "mdi:account-group" : "mdi:home-outline", m.occupied ? "Occupied" : "Vacant"]);
      if (m.asleep != null) items.push([m.asleep ? "mdi:sleep" : "mdi:white-balance-sunny", m.asleep ? "Asleep" : "Awake"]);
      if (!this._dialog && m.template) items.push([m.template_kind === "away" ? AWAY_ICON : "mdi:calendar-text-outline", m.template, m.template_reason]);
      return items.map(([icon, l, why]) => html`<span class="chip" title=${why || ""}><ha-icon .icon=${icon}></ha-icon>${l}</span>`);
    }

    _sideInfo(m, via) {
      const rows = [
        m.template ? [m.template_kind === "away" ? AWAY_ICON : "mdi:calendar-text-outline", "Template", m.template, m.template_reason]
          : ["mdi:calendar-blank-outline", "Template", "Nothing runs"],
        m.away?.active ? [awayIcon(m.away), "Away", `until ${fmtDay(this.hass, awayEnd(this.hass, m.away), "bare")}`, awayLine(this.hass, m.away)] : null,
        m.sky && SKY[m.sky] ? [SKY[m.sky][0], "Sky", SKY[m.sky][1]] : null,
        m.motion != null ? ["mdi:motion-sensor", "Motion", m.motion ? "Yes" : "Quiet"] : null,
        this._occupies(m) ? ["mdi:account-group", "Building", m.occupied ? "Occupied" : "Vacant"] : null,
        m.asleep != null ? ["mdi:sleep", "Asleep", m.asleep ? "Yes" : "No"] : null,
        m.dry_run ? ["mdi:test-tube", "Dry run", "Logging only"] : null,
      ].filter(Boolean);
      return html`
        <div class="info" role="group" aria-label="Senses">
          ${rows.map(([icon, k, v, why]) => html`<div class="info-row" title="${k}: ${why || v}"><ha-icon .icon=${icon}></ha-icon><span class="k">${k}</span><span class="v">${v}</span></div>`)}
          ${via === "ingress" ? html`<div class="info-row muted"><ha-icon icon="mdi:shield-account-outline"></ha-icon><span class="k">Read via the app (admin)</span></div>` : ""}
        </div>`;
    }

    /* Today: every chapter with its start, tap to start it */
    _row({ k, r, cur, past, own, open }) {
      const h = this.hass;
      const [kIcon, kText] = KIND[r.kind] || KIND.clock;
      const tag = cur ? "Now" : r.pending ? (r.held_by ? `Held by ${r.held_by}` : "Waiting") : past ? "Done" : "";
      const time = html`<span class="r-time">${r.start ? fmtT(h, r.start) : html`<span class="approx">${fmtT(h, r.nominal)}</span>`}</span>`;
      const tagEl = tag ? html`<span class="r-tag ${cur ? "is-now" : ""}">${tag}</span>` : "";
      // the default beneath the day, where it takes over: its name, and nothing to start (Cadence takes it only while it runs)
      if (k === "dfl") return html`<div class="row dfl ${cur ? "cur" : ""} ${past ? "past" : ""}" style="--c:${r.color || "var(--cad-idle)"}">
          ${time}<span class="r-bar"></span><span class="r-main"><span class="r-name">${r.name}</span></span>${tagEl}</div>`;
      const early = !cur && !past && soonerBy(r), stops = own ? ` · until ${fmtT(h, own)}` : open && r.end_pending ? " · ends when it is ready" : "";
      const all = this._may("all"), cls = `row ${cur ? "cur" : ""} ${past ? "past" : ""}`;
      const body = html`
          ${time}
          <span class="r-bar"></span>
          <span class="r-main">
            <span class="r-name">${r.name}</span>
            <span class="r-sub ${early || stops ? "whole" : ""}"><ha-icon .icon=${kIcon}></ha-icon>${r.pending ? `${kText}${r.latest ? ` · by ${fmtT(h, r.latest)}` : ""}` : r.kind === "clock" ? (r.fade >= 1 ? `fades over ${Math.round(r.fade)} min` : "at a set time") : early ? sooner(h, r) : kText}${stops}
              ${r.forced ? html` · <b>${r.variants.find((v) => v.key === r.forced)?.label || r.forced}</b> forced` : ""}</span>
          </span>
          ${tagEl}`;
      return all ? html`<button class=${cls} style="--c:${r.color}" @click=${() => this._pick(r)}>${body}<ha-icon class="r-go" icon="mdi:chevron-right"></ha-icon></button>`
        : html`<div class="${cls} still" style="--c:${r.color}">${body}</div>`;
    }

    _today(m) {
      const { rows, pieces, nowMin: min } = dayOf(this.hass, m), nowMin = rows.length ? min : null;
      const on = m.nights ? pieces.find((x) => x.pre && x.cur) : null; // what runs on from yesterday
      const nx = m.next, waits = isDefault(nx?.id) && nx.pending, to = offTo(m);
      const till = !on || offBy(to, waits ? null : on.b) ? "" : waits ? `${nx.name} starts` : on.b < 1440 ? minLabel(this.hass, on.b) : "";
      return html`
        ${hasDay(m) ? html`<section class="section">${ribbon(this.hass, m, { fit: !this._dialog, onPick: this._picks })}</section>` : ""}
        ${this._isAway(m) ? html`<div class="muted small aw-why"><ha-icon .icon=${awayIcon(m.away)}></ha-icon><span>${m.template_kind === "away"
          ? `${m.template_reason || "Away mode"}${m.template ? ` · ${m.template} runs while the building is empty` : ""}`
          : `Away mode · someone is here${m.template ? `, so ${m.template} runs` : ""}`}</span></div>` : ""}
        ${on ? html`
          <div class="muted small">← ${on.r.name} from yesterday${till ? ` runs until ${till}` : ""}</div>`
          : !m.nights && m.carry_over && m.carry_over.until && nowMin != null && minOf(m.carry_over.until) > nowMin ? html`
          <div class="muted small">← ${m.carry_over.name} from yesterday${offBy(to, minOf(m.carry_over.until)) ? "" : ` runs until ${fmtT(this.hass, m.carry_over.until)}`}</div>` : ""}
        <div class="list">
          ${rows.length ? rows.map((x) => this._row(x)) : html`<div class="muted">No chapters today${m.template ? "" : ": no template runs"}.</div>`}
        </div>`;
    }

    /* Next few chapters, for the roomy tablet Now page: none that comes while Cadence is paused */
    _upcoming(m) {
      const { rows } = dayOf(this.hass, m), off = offTo(m);
      const i = rows.findIndex((x) => x.cur);
      const next = rows.filter((x, j) => j > i && !x.past && !offBy(off, x.a)).slice(0, 4);
      if (!next.length) return "";
      return html`
        <section class="section">
          <div class="sec-head"><span>Coming up</span>
            <button class="link" @click=${() => this._setTab("today")}>Whole day<ha-icon icon="mdi:chevron-right"></ha-icon></button></div>
          <div class="list">${next.map((x) => this._row(x))}</div>
        </section>`;
    }

    /* a press on a chapter: it opens, to be started. Only with full controls; the ribbon takes it from _picks */
    get _picks() { return this._may("all") ? (r) => this._pick(r) : null; }
    _pick(r) {
      if (!r || !this._may("all")) return;
      this._openSub({ kind: "chapter", r });
    }
    /* the chapter that was picked, by the names of now: the words left out may be others since */
    _asNow(r) {
      const words = this._hide?.key || "";
      if ((r.words || "") === words) return r; // (rows say with which words they were made: shorter)
      const { m } = this._read(), now = m && dayOf(this.hass, m).pieces.find((x) => x.r.id === r.id)?.r;
      return now ? { ...r, name: now.name, variants: now.variants, looks: now.looks, words } : r;
    }

    _chapterBody(m, r) {
      // last night's chapter and tonight's can carry the same id: then its start tells which one runs
      const cur = m?.chapter && m.chapter.id === r.id && (m.nights ? Date.parse(m.chapter.start) === Date.parse(r.start) : !(String(m.chapter.start) < String(m.date)));
      const later = !cur && !!m && laterOf(m).some((x) => x.id === r.id && x.nominal === r.nominal), can = cur || (later && this._story.skip != null);
      const [kIcon, kText] = KIND[r.kind] || KIND.clock;
      const when = !r.start ? `from ${fmtT(this.hass, r.nominal)}` : soonerBy(r) ? sooner(this.hass, r) : fmtT(this.hass, r.start);
      const what = `${when} · ${kText}${r.end ? ` · until ${fmtT(this.hass, r.end)}` : ""}`;
      return html`
        <div class="cd-meta">
          <span class="chip"><ha-icon .icon=${kIcon}></ha-icon>${what}</span>
          ${cur ? html`<span class="chip st" style="--sc:var(--cad-on)">Running now${m.variant ? ` · ${m.variant.label}` : ""}</span>` : ""}
          ${r.held_by ? html`<span class="chip">Held by ${r.held_by}</span>` : ""}
        </div>
        ${cur || later ? "" : html`<div class="muted small">Only a chapter of today that is still to come can be started.</div>`}
        ${can && m?.state === "off" ? html`<div class="muted small">${switchText(this.hass, m)}. Starting a chapter fires its scenes once; Cadence won't follow up until it resumes.</div>` : ""}
        ${m?.dry_run ? html`<div class="muted small">Dry run: Cadence logs what it would do and leaves the building alone.</div>` : ""}
        ${can ? html`<button class="act" ?disabled=${this._busy} @click=${() => this._apply(r, null, cur)}><ha-icon icon="mdi:play"></ha-icon>Start ${r.name}${cur ? " now" : ""}</button>` : ""}
        ${can && (r.looks ?? r.variants.length) > 1 && r.variants.length ? html`
          <div class="sec-head"><span>Or start as</span></div>
          <div class="vgrid">
            ${r.variants.map((v) => html`<button class="vbtn ${cur && m.variant?.key === v.key ? "on" : ""}" ?disabled=${this._busy} @click=${() => this._apply(r, v, cur)}>${v.label}</button>`)}
          </div>` : ""}`;
    }

    /* a sub-sheet's title: with whose it is, unless that is the first storyline */
    _named(title) { return this._who ? `${title} · ${this._who}` : title; }
    _chapterDialog(m, r) {
      r = this._asNow(r);
      return html`
        <div class="cf-scrim" @click=${() => this._closeSub()}></div>
        <div class="cd" style="--c:${r.color}" role="dialog" aria-label=${r.name}>
          <div class="cd-head"><span class="cd-dot"></span><span class="cd-title">${this._named(r.name)}</span>
            <button class="close" @click=${() => this._closeSub()} aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button></div>
          ${this._chapterBody(m, r)}
        </div>`;
    }

    _subSheet(m) {
      const s = this._sub.kind === "chapter" ? { ...this._sub, r: this._asNow(this._sub.r) } : this._sub;
      const style = this._subY > 0 ? `transform:translateY(${this._subY}px);transition:none;` : "";
      const title = s.kind === "screen" ? "Pop-ups on this phone" : this._named(s.kind === "away" ? "Away" : s.r.name);
      return html`
        <div class="backdrop sub-bd ${this._subClosing ? "closing" : ""}" @click=${() => this._closeSub()}></div>
        <div class="sheet sub ${this._subClosing ? "closing" : ""}" style="${style}${s.kind === "chapter" ? `--c:${s.r.color}` : ""}" role="dialog" aria-label=${title}>
          <div class="header" @pointerdown=${this._hDownSub} @pointermove=${this._hMove} @pointerup=${this._hUp} @pointercancel=${this._hUp}>
            <div class="grabber"></div>
            <div class="title-row">
              <button class="close back" @pointerdown=${(e) => e.stopPropagation()} @click=${() => this._closeSub()} aria-label="Back">
                <ha-icon icon="mdi:chevron-left"></ha-icon></button>
              ${s.kind === "chapter" ? html`<span class="cd-dot"></span>` : html`<ha-icon .icon=${s.kind === "away" ? AWAY_ICON : "mdi:bell-cog-outline"} class="brand"></ha-icon>`}
              <span class="title">${title}</span>
            </div>
          </div>
          <div class="body">${s.kind === "screen" ? this._screen() : s.kind === "away" ? this._awayPage(m) : this._chapterBody(m, s.r)}</div>
          ${this._toastMsg ? this._toastEl() : ""}
        </div>`;
    }

    /* ---------- away mode ---------- */
    _awayNote() {
      return this._awayErr ? html`<div class="why err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${this._awayErr}</span>
        <button class="why-x" @click=${() => (this._awayErr = null)} aria-label="Dismiss"><ha-icon icon="mdi:close"></ha-icon></button></div>` : "";
    }

    /* The running period: until when, where it stands, end it, or go to the away lights on the way out */
    _awayStatus(m, link) {
      const a = m.away;
      const busy = !!this._awayBusy;
      const head = html`
        <ha-icon .icon=${awayIcon(a)}></ha-icon>
        <span class="b-t"><b>Away until ${fmtDay(this.hass, awayEnd(this.hass, a))}</b><span>${awayLine(this.hass, a)}</span></span>
        ${link ? html`<ha-icon class="r-go" icon="mdi:chevron-right"></ha-icon>` : ""}`;
      return html`
        <section class="away">
          ${link ? html`<button class="aw-head" @click=${() => this._openAway()} aria-label="Away: schedule and queue">${head}</button>` : html`<div class="aw-head">${head}</div>`}
          ${m.state === "off" ? html`<div class="muted small">${switchText(this.hass, m)}, so it is not changing the lights. Away keeps its place until it resumes.</div>`
            : m.hold?.active ? html`<div class="muted small">Cadence leaves things as they are after a change by hand. ${holdLeft(m) == null ? holdText(this.hass, m) : holdLeft(m) <= 0 ? "Carries on any moment" : `Carries on in ${holdSpan(holdLeft(m))}`}.</div>` : ""}
          ${this._may("all") ? html`<div class="aw-btns">
            ${a.state === "visit" ? html`<button class="pill" ?disabled=${busy} @click=${() => this._awayNow()}><ha-icon icon="mdi:exit-run"></ha-icon>Away lights now</button>` : ""}
            <button class="pill" ?disabled=${busy} @click=${() => this._awayEnd(m)}>End away</button>
          </div>` : ""}
        </section>`;
    }

    _dateChip(value, min, label, onPick) {
      return html`
        <label class="opt date ${value ? "on" : ""}">
          <ha-icon icon="mdi:calendar"></ha-icon><span>${value ? fmtDay(this.hass, value) : label}</span>
          <input type="date" aria-label=${label} .value=${value || ""} min=${min}
            @click=${(e) => { try { e.target.showPicker?.(); } catch (err) { /* the field opens its own picker */ } }}
            @change=${(e) => { const v = e.target.value; if (v && v >= min) onPick(v); }}>
        </label>`;
    }

    /* Add away time: whole days, from today or a picked date, to a quick choice or a picked date */
    _awayForm(m) {
      const a = m.away;
      const f = this._aw;
      const today = m.date || nowParts(this.hass).date;
      const start = f.start && f.start > today ? f.start : today;
      const fromNow = start === today;
      const end = f.days ? addDays(start, f.days - 1) : f.end || "";
      const n = end ? daysBetween(start, end) + 1 : 0;
      const runsTo = a.active && fromNow ? awayEnd(this.hass, a) : ""; // Cadence joins this to the running period: it can only make it longer
      const bad = !end ? "" : n < 1 ? "That ends before it starts. Pick a later end." : n > 366 ? "Away time can be 366 days at most."
        : runsTo && end <= runsTo ? `Away already runs until ${fmtDay(this.hass, runsTo)}. Pick a later end.` : "";
      const set = (patch) => { haptic("selection"); this._aw = { ...f, ...patch }; };
      const quiet = fromNow
        ? (a.active ? "" : `Lights change once ${m.state === "off" ? "Cadence has resumed and " : ""}the building has been quiet for ${a.timeout_minutes != null ? `${a.timeout_minutes} min` : "a while"}.`)
        : "If people are in the building when it starts, lights change once it has gone quiet.";
      return html`
        <section class="section">
          <div class="sec-head"><span>Add away time</span></div>
          <div class="aw-k">Starts</div>
          <div class="opts" role="group" aria-label="Starts">
            <button class="opt ${fromNow ? "on" : ""}" aria-pressed=${fromNow ? "true" : "false"} @click=${() => set({ start: "" })}>Today</button>
            ${this._dateChip(fromNow ? "" : start, today, "Pick a date", (v) => set({ start: v }))}
          </div>
          <div class="aw-k">Ends</div>
          <div class="opts" role="group" aria-label="Ends">
            ${AWAY_ENDS.map(([d, l]) => html`
              <button class="opt ${f.days === d ? "on" : ""}" aria-pressed=${f.days === d ? "true" : "false"} @click=${() => set({ days: d, end: "" })}>${l}</button>`)}
            ${this._dateChip(f.days ? "" : f.end || "", start, "Pick a date", (v) => set({ end: v, days: 0 }))}
          </div>
          <div class="aw-sum ${bad ? "bad" : ""}">
            ${!end ? html`<span class="muted">Pick when it ends.</span>` : bad ? bad : html`
              <b>${runsTo ? "Away carries on" : `Away from ${fromNow ? "now" : fmtDay(this.hass, start, "long")}`} until the end of ${fmtDay(this.hass, end, "long")}</b>
              <span>${runsTo ? `${daysBetween(runsTo, end)} more ${daysBetween(runsTo, end) === 1 ? "day" : "days"}` : n === 1 ? "1 day" : `${n} days`}${quiet ? ` · ${quiet}` : ""}</span>`}
          </div>
          <button class="act" ?disabled=${!end || !!bad || !!this._awayBusy} @click=${() => this._awayAdd(start, end)}>
            <ha-icon .icon=${fromNow ? AWAY_ICON : "mdi:calendar-plus"}></ha-icon>${this._awayBusy === "add" ? "Asking Cadence…" : runsTo ? "Extend away" : fromNow ? "Start away" : "Schedule"}</button>
        </section>`;
    }

    _awayQueue(m) {
      const a = m.away;
      return html`
        <section class="section">
          <div class="sec-head"><span>Scheduled</span></div>
          ${a.periods.length ? html`<div class="aw-list">${a.periods.map((p) => {
            const n = daysBetween(p.start, p.end) + 1;
            const running = p.current && a.active;
            return html`
              <div class="aw-row ${p.current ? "cur" : ""}">
                <ha-icon .icon=${p.current ? AWAY_ICON : "mdi:calendar-range"}></ha-icon>
                <span class="r-main"><span class="r-name">${cap(awayRange(this.hass, p))}</span>
                  <span class="r-sub">${n === 1 ? "1 day" : `${n} days`}${p.current && !a.active ? " · not running" : ""}${p.note ? ` · ${p.note}` : ""}</span></span>
                ${p.current ? html`<span class="r-tag is-now">Now</span>` : ""}
                ${running || !this._may("all") ? "" : html`<button class="close" ?disabled=${!!this._awayBusy} @click=${() => this._awayRemove(p)}
                  aria-label="Remove ${awayRange(this.hass, p)}"><ha-icon icon="mdi:trash-can-outline"></ha-icon></button>`}
              </div>`;
          })}</div>` : html`<div class="muted">No away time is scheduled.</div>`}
        </section>`;
    }

    /* Away: sidebar page on tablets, sub-sheet on phones */
    _awayPage(m) {
      const a = m?.away;
      if (!a) return html`<div class="muted">Away mode needs Cadence 0.9.0 or later.</div>`;
      const fields = this.hass.states?.[DEF.script] && this.hass.services?.script?.[DEF.script.split(".")[1]]?.fields;
      const all = this._may("all"), who = this._who, oldScript = all && fields && Object.keys(fields).length && !("action" in fields);
      return html`
        ${this._awayNote()}
        ${a.active ? this._awayStatus(m, false) : ""}
        ${who ? html`<div class="muted small">Away times are the whole site's, not ${who}'s alone.</div>` : ""}
        ${a.configured ? (all ? this._awayForm(m) : "") : html`
          <section class="banner">
            <ha-icon icon="mdi:cog-off-outline"></ha-icon>
            <div class="b-t"><b>Away mode is not set up yet</b>
              <span>${a.problem ? `${cap(a.problem)}. ` : ""}Set it up in the Cadence app under Settings → Away mode.</span></div>
          </section>`}
        ${this._awayQueue(m)}
        ${a.configured ? html`<div class="muted small">While away, ${a.template || "the Away template"} runs when the building is empty. When ${a.sensor || "the sensor"} sees someone,
          the day's own lights come on${a.timeout_minutes != null ? html`; after ${a.timeout_minutes} min of quiet (at this hour) the away lights
          ${a.fade_back_minutes >= 1 ? `fade back over ${a.fade_back_minutes} min` : "come back"}` : ""}.</div>` : ""}
        ${oldScript ? html`<div class="muted small">${DEF.script} does not list the away fields. Away commands only reach Cadence once it passes on
          action, start, end and period_id.</div>` : ""}`;
    }

    /* This screen: which triggers pop the sheet up here */
    _screen() {
      const p = popPrefs();
      const kind = isTablet() ? "tablet" : "phone";
      const rows = [
        ["ask", "mdi:bell-ring-outline", "When Home Assistant asks", "An automation sends Cadence's show command, or presses the trigger button."],
        ["switch", "mdi:robot-outline", "When Cadence is paused or resumed", "Someone pauses or resumes it, or it resumes by itself."],
        ["hold", "mdi:hand-back-left-outline", "When someone changes things by hand", "A keypad scene changes and Cadence holds until the next chapter."],
        ["chapter", "mdi:book-open-page-variant-outline", "When a new chapter starts", "Every chapter change through the day."],
      ];
      return html`
        <div class="muted small">This ${kind} pops Cadence up on its own when:</div>
        <div class="toggles">
          ${rows.map(([k, icon, t, x]) => html`
            <button class="tg ${p[k] ? "on" : ""}" role="switch" aria-checked=${p[k] ? "true" : "false"}
              @click=${() => { haptic("selection"); setPop(k, !p[k]); this.requestUpdate(); }}>
              <ha-icon .icon=${icon}></ha-icon>
              <span class="tg-t"><b>${t}</b><span>${x}</span></span>
              <span class="sw"><i></i></span>
            </button>`)}
        </div>
        <div class="muted small">Settings are kept on this ${kind} only. A pop-up closes after ${isTablet() ? "2 minutes" : "a minute"} without a touch.</div>
        <div class="muted small">Cadence card ${VERSION}${current(this.hass).m?.version ? ` · Cadence ${current(this.hass).m.version}` : ""}</div>`;
    }

    _confirmDialog() {
      const c = { ...this._confirm, title: typeof this._confirm.title === "function" ? this._confirm.title() : this._confirm.title };
      return html`
        <div class="cf-scrim top" @click=${() => this._cancelConfirm()}></div>
        <div class="cf" role="alertdialog" aria-label=${c.title}>
          <div class="cf-icon ${c.tone || ""}"><ha-icon .icon=${c.icon}></ha-icon></div>
          <div class="cf-title">${c.title}</div>
          <div class="cf-text">${c.text}</div>
          <div class="cf-btns ${c.ways.length > 1 ? "stack" : ""}">
            <button class="cf-cancel" @click=${() => this._cancelConfirm()}>Cancel</button>
            ${c.ways.map((way) => html`<button class="cf-go ${c.tone || ""}" @click=${() => this._go(way)}>${way.go}</button>`)}
          </div>
        </div>`;
    }

    static get styles() {
      return [shared, css`
        :host {
          position: fixed; inset: 0; z-index: 10000; display: block;
          color: var(--primary-text-color, #e1e1e1);
          --bg: var(--ha-card-background, var(--card-background-color, #1c1c1c));
          --danger: var(--error-color, #db4437);
        }
        .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.5); animation: fade-in .24s ease; }
        .backdrop.sub-bd { background: rgba(0,0,0,.28); }
        .backdrop.closing { animation: fade-out .24s ease forwards; }
        .sheet { position: fixed; left: 0; right: 0; bottom: 0; margin: 0 auto; max-width: 560px; max-height: 92vh; max-height: 92dvh;
          display: flex; flex-direction: column; background: var(--bg); border-radius: 18px 18px 0 0; box-shadow: 0 -8px 32px rgba(0,0,0,.35);
          animation: slide-up .28s cubic-bezier(.25,1,.4,1); transition: transform .2s ease, filter .2s ease; padding-bottom: env(safe-area-inset-bottom, 0); }
        .sheet.behind { filter: brightness(.82); }
        .sheet.sub { max-height: 84vh; max-height: 84dvh; min-height: 36vh; }
        .sheet.closing { animation: slide-down .24s ease forwards; }
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: none; } }
        @keyframes slide-down { from { transform: none; } to { transform: translateY(110%); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes cf-up { from { opacity: 0; transform: translateY(16px) scale(.97); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .sheet, .backdrop, .cf, .cd, .dialog { animation-duration: .01s !important; } }

        .header { padding: 6px 16px 10px; cursor: grab; touch-action: none; flex-shrink: 0; }
        .grabber { width: 40px; height: 4px; border-radius: 2px; background: var(--divider-color, rgba(120,120,120,.4)); margin: 6px auto 12px; }
        .title-row { display: flex; align-items: center; gap: 8px; }
        .brand { color: var(--accent); }
        .title { flex: 1; min-width: 0; font-size: 18px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .close { width: 40px; height: 40px; border-radius: 50%; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
          background: var(--soft2); color: var(--secondary-text-color); flex-shrink: 0; }
        .close.back { background: transparent; margin-left: -8px; width: 36px; }
        .close:active { transform: scale(.94); }

        .body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 24px; display: flex; flex-direction: column; gap: 12px; }
        .body > * { flex-shrink: 0; }
        .section { background: var(--secondary-background-color, rgba(120,120,120,.08)); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
        .sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 600; }
        .sec-sub { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .muted { color: var(--secondary-text-color); font-size: 13px; }
        .small { font-size: 12px; line-height: 1.45; }

        /* segmented controls */
        .seg { display: flex; gap: 4px; padding: 4px; border-radius: 12px; background: var(--soft); }
        .seg button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; border: none; border-radius: 9px; padding: 8px 6px;
          background: transparent; color: var(--secondary-text-color); font-size: 13px; font-weight: 600; cursor: pointer; transition: background .15s ease, color .15s ease; }
        .seg button:disabled, .vbtn:disabled { opacity: .5; cursor: default; }
        .seg button.on { background: var(--bg); color: var(--primary-text-color); box-shadow: 0 1px 3px rgba(0,0,0,.18); }
        .seg button ha-icon { --mdc-icon-size: 18px; }
        .seg.tabs { margin-top: 12px; }
        .seg.big button { padding: 11px 6px; font-size: 14px; }
        .seg.big button.on.k-on { background: color-mix(in srgb, var(--cad-on) 22%, var(--bg)); }
        .seg.big button.on.k-on ha-icon { color: var(--cad-on); }
        .seg.big button.on.k-off { background: color-mix(in srgb, var(--danger) 16%, var(--bg)); }
        .seg.big button.on.k-off ha-icon { color: var(--danger); }

        /* hero */
        .why { display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 12px; border-radius: 12px; font-size: 13px; font-weight: 500;
          background: color-mix(in srgb, var(--accent) 14%, transparent); }
        .why ha-icon { --mdc-icon-size: 18px; color: var(--accent); }
        .why-x { margin-left: auto; border: none; background: none; cursor: pointer; display: flex; padding: 4px; color: var(--secondary-text-color); }
        .hero { display: flex; align-items: center; gap: 14px; padding: 4px 2px; }
        .hero-ic { width: 54px; height: 54px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          color: var(--sc); background: color-mix(in srgb, var(--sc) 18%, transparent); position: relative; }
        .hero-ic ha-icon { --mdc-icon-size: 30px; }
        :host([state="running"]) .hero-ic::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid var(--sc);
          opacity: .0; animation: pulse 2.8s ease-out infinite; }
        @keyframes pulse { 0% { opacity: .55; transform: scale(.92); } 80%, 100% { opacity: 0; transform: scale(1.18); } }
        @media (prefers-reduced-motion: reduce) { .hero-ic::after { animation: none !important; } }
        .hero-t { flex: 1; min-width: 0; }
        .hero-title { font-size: 20px; font-weight: 600; line-height: 1.25; }
        .hero-sub { margin-top: 2px; font-size: 13px; color: var(--secondary-text-color); }
        .hero-dry { margin-top: 6px; padding: 2px 9px; }

        .banner { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; border-radius: 14px; background: var(--secondary-background-color, rgba(120,120,120,.08)); }
        .banner > ha-icon { color: var(--secondary-text-color); flex-shrink: 0; }
        .banner.hold { background: color-mix(in srgb, var(--cad-hold) 14%, transparent); }
        .banner.hold > ha-icon { color: var(--cad-hold); }
        .b-t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
        .b-t span { color: var(--secondary-text-color); font-size: 12px; }
        .pill { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: none; border-radius: 999px; padding: 9px 16px;
          background: var(--soft2); cursor: pointer; font-size: 13px; font-weight: 600; flex-shrink: 0; }
        .pill.strong { background: var(--cad-hold); color: #000; }
        .pill.on { background: var(--cad-on-deep); color: #fff !important; }
        .pill:active { transform: scale(.97); }

        /* current chapter */
        .chapter { position: relative; overflow: hidden; border-radius: 16px; padding: 14px 16px 12px; display: flex; flex-direction: column; gap: 4px;
          background: color-mix(in srgb, var(--c) 16%, var(--secondary-background-color, rgba(120,120,120,.08))); }
        .chapter::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--c); }
        .ch-top { display: flex; align-items: center; gap: 8px; }
        .ch-label { font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: color-mix(in srgb, var(--c) 60%, var(--primary-text-color)); }
        .vchip { color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color)); background: color-mix(in srgb, var(--c) 22%, transparent); padding: 2px 9px; }
        .ch-since { margin-left: auto; font-size: 12px; color: var(--secondary-text-color); }
        .ch-name { font-size: 26px; font-weight: 600; line-height: 1.2; }
        .ch-name.dim { font-size: 18px; color: var(--secondary-text-color); }
        .ch-scenes { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .prog { height: 4px; border-radius: 2px; background: var(--soft2); margin: 8px 0 2px; overflow: hidden; }
        .prog i { display: block; height: 100%; background: var(--c); border-radius: 2px; transition: width .4s ease; }
        .ch-music { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--secondary-text-color); }
        .ch-music ha-icon { --mdc-icon-size: 16px; flex-shrink: 0; }
        .ch-next { display: flex; align-items: center; gap: 8px; margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--soft2); font-size: 13px; cursor: pointer; min-width: 0; }
        .ch-next.still { cursor: default; }
        .nx-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .nx-k { color: var(--secondary-text-color); }
        .nx-n { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .nx-t { margin-left: auto; color: var(--secondary-text-color); white-space: nowrap; font-variant-numeric: tabular-nums; }

        /* away */
        .why.err { background: color-mix(in srgb, var(--danger) 14%, transparent); }
        .why.err > ha-icon { color: var(--danger); flex-shrink: 0; }
        .away { display: flex; flex-direction: column; gap: 10px; padding: 12px 12px 12px 14px; border-radius: 14px;
          background: color-mix(in srgb, var(--accent) 12%, var(--secondary-background-color, rgba(120,120,120,.08))); }
        .aw-head { display: flex; align-items: center; gap: 12px; width: 100%; padding: 0; border: none; background: none; text-align: left; min-width: 0; }
        button.aw-head { cursor: pointer; }
        .aw-head > ha-icon:first-child { color: var(--accent); flex-shrink: 0; }
        .aw-head b { font-size: 15px; }
        .aw-btns { display: flex; flex-wrap: wrap; gap: 8px; }
        .aw-btns .pill { flex: 1 1 130px; background: var(--bg); }
        .pill ha-icon { --mdc-icon-size: 18px; }
        .pill:disabled, .act:disabled, .close:disabled { opacity: .45; cursor: default; transform: none; }
        .aw-link { padding-left: 14px; gap: 12px; min-height: 56px; }
        .aw-link .aw-ic { --mdc-icon-size: 22px; flex-shrink: 0; color: var(--secondary-text-color); }
        .aw-k { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); margin-bottom: -4px; }
        .opts { display: flex; flex-wrap: wrap; gap: 6px; }
        .opt { position: relative; display: inline-flex; align-items: center; gap: 6px; border: none; border-radius: 999px; padding: 9px 14px; background: var(--bg);
          font-size: 13px; font-weight: 600; color: var(--secondary-text-color); cursor: pointer; white-space: nowrap; }
        .opt.on { color: var(--primary-text-color); background: color-mix(in srgb, var(--accent) 22%, var(--bg)); box-shadow: inset 0 0 0 2px var(--accent); }
        .opt:active { transform: scale(.97); }
        .opt ha-icon { --mdc-icon-size: 16px; }
        .opt.date:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
        .opt.date input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: none; opacity: 0; cursor: pointer; font: inherit; }
        .aw-sum { display: flex; flex-direction: column; gap: 2px; font-size: 14px; line-height: 1.4; min-height: 40px; justify-content: center; }
        .aw-sum span { font-size: 12px; color: var(--secondary-text-color); }
        .aw-sum.bad { color: var(--danger); font-size: 13px; }
        .aw-list { display: flex; flex-direction: column; gap: 6px; }
        .aw-row { --c: var(--accent); display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 12px; border-radius: 12px; background: var(--bg); min-width: 0; min-height: 56px; }
        .aw-row > ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); flex-shrink: 0; }
        .aw-row.cur > ha-icon { color: var(--accent); }
        .aw-row .r-name { white-space: normal; }
        .aw-row .r-tag.is-now { color: #fff; }
        .aw-why { display: flex; align-items: center; gap: 6px; }
        .aw-why ha-icon { --mdc-icon-size: 16px; flex-shrink: 0; }
        .toast.long { white-space: normal; text-align: center; line-height: 1.4; width: max-content; }

        .senses { display: flex; flex-wrap: wrap; gap: 6px; }
        .link { display: inline-flex; align-items: center; gap: 2px; border: none; background: none; padding: 0; cursor: pointer;
          font-size: 12px; font-weight: 600; color: var(--accent); }
        .link ha-icon { --mdc-icon-size: 16px; }
        .section .row { background: var(--bg); }
        .section .row.cur { background: color-mix(in srgb, var(--c) 18%, var(--bg)); }

        /* today list */
        .list { display: flex; flex-direction: column; gap: 6px; }
        .row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 8px 10px 10px; border: none; border-radius: 12px; text-align: left; cursor: pointer;
          background: var(--secondary-background-color, rgba(120,120,120,.08)); min-width: 0; }
        .row:active { transform: scale(.99); }
        .row.cur { background: color-mix(in srgb, var(--c) 18%, var(--secondary-background-color, rgba(120,120,120,.08))); }
        .row.past { opacity: .6; }
        .r-time { width: 66px; flex-shrink: 0; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--secondary-text-color); }
        .row.cur .r-time { color: var(--primary-text-color); }
        .approx { font-style: italic; font-weight: 500; }
        .approx::before { content: "~"; }
        .r-bar { width: 4px; align-self: stretch; border-radius: 2px; background: var(--c); flex-shrink: 0; }
        .r-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
        .r-name { font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .r-sub { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .r-sub ha-icon { --mdc-icon-size: 14px; flex-shrink: 0; }
        .r-sub.whole { white-space: normal; }
        .row.still, .row.dfl { cursor: default; }
        .row.still:active { transform: none; }
        /* the default beneath the day: quieter than a chapter */
        .row.dfl, .section .row.dfl { background: none; padding-top: 5px; padding-bottom: 5px; }
        .row.dfl .r-name { font-size: 13px; font-weight: 500; color: var(--secondary-text-color); }
        .row.dfl .r-bar { opacity: .5; }
        .row.dfl.cur, .section .row.dfl.cur { background: color-mix(in srgb, var(--c) 14%, transparent); }
        .row.dfl.cur .r-name { font-weight: 600; color: var(--primary-text-color); }
        .r-tag { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 999px; background: var(--soft2); color: var(--secondary-text-color); white-space: nowrap; }
        .r-tag.is-now { background: var(--c); color: #000; }
        .r-go { --mdc-icon-size: 20px; color: var(--secondary-text-color); flex-shrink: 0; }

        /* chapter actions */
        .cd-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--c); flex-shrink: 0; }
        .cd-meta { display: flex; flex-wrap: wrap; gap: 6px; }
        .act { display: flex; align-items: center; justify-content: center; gap: 8px; border: none; border-radius: 12px; padding: 13px 10px; font-weight: 600; font-size: 15px;
          cursor: pointer; background: color-mix(in srgb, var(--c, var(--accent)) 30%, transparent); color: var(--primary-text-color); }
        .act ha-icon { --mdc-icon-size: 20px; }
        .act:active { transform: scale(.98); }
        .vgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vbtn { border: none; border-radius: 12px; padding: 12px 8px; background: var(--soft2); font-weight: 600; font-size: 14px; cursor: pointer;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .vbtn.on { box-shadow: inset 0 0 0 2px var(--c); }
        .vbtn:active { transform: scale(.97); }
        .cd { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 41; width: min(440px, 92vw); max-height: 86vh; overflow-y: auto;
          display: flex; flex-direction: column; gap: 12px; padding: 18px; background: var(--bg); border-radius: 18px; box-shadow: 0 12px 36px rgba(0,0,0,.4);
          animation: fade-in .18s ease; }
        .cd-head { display: flex; align-items: center; gap: 10px; }
        .cd-title { flex: 1; font-size: 19px; font-weight: 600; }

        /* this screen */
        .toggles { display: flex; flex-direction: column; gap: 8px; }
        .tg { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border: none; border-radius: 12px; text-align: left; cursor: pointer;
          background: var(--secondary-background-color, rgba(120,120,120,.08)); }
        .tg > ha-icon { color: var(--secondary-text-color); flex-shrink: 0; }
        .tg.on > ha-icon { color: var(--accent); }
        .tg-t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; font-size: 14px; }
        .tg-t span { font-size: 12px; color: var(--secondary-text-color); }
        .sw { width: 40px; height: 24px; border-radius: 12px; background: var(--soft2); position: relative; flex-shrink: 0; transition: background .18s ease; }
        .sw i { position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3);
          transition: left .18s cubic-bezier(.25,1,.4,1); }
        .tg.on .sw { background: var(--accent); }
        .tg.on .sw i { left: 19px; }

        .empty-state { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 32px 12px; text-align: center; }
        .empty-state ha-icon { --mdc-icon-size: 40px; color: var(--secondary-text-color); }
        .es-t { font-size: 17px; font-weight: 600; }
        .es-x { font-size: 13px; color: var(--secondary-text-color); max-width: 380px; line-height: 1.45; }

        .toast { position: absolute; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 30;
          max-width: calc(100% - 32px); padding: 10px 16px; border-radius: 12px; background: rgba(30,30,30,.92); color: #fff; font-size: 13px;
          box-shadow: 0 6px 20px rgba(0,0,0,.35); animation: fade-in .2s ease; pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* confirm (same look as the station sheets) */
        .cf-scrim { position: fixed; inset: 0; z-index: 40; background: rgba(0,0,0,.45); animation: fade-in .18s ease; }
        .cf-scrim.top { z-index: 42; }
        .cf { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); z-index: 43; max-width: 440px; margin: 0 auto;
          display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px 16px 16px; text-align: center; background: var(--bg);
          border-radius: 18px; box-shadow: 0 12px 36px rgba(0,0,0,.4); animation: cf-up .22s cubic-bezier(.25,1,.4,1); color: var(--primary-text-color); }
        .cf-icon { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: var(--accent); background: color-mix(in srgb, var(--accent) 15%, transparent); }
        .cf-icon.danger { color: var(--danger); background: color-mix(in srgb, var(--danger) 15%, transparent); }
        .cf-icon.on { color: var(--cad-on); background: color-mix(in srgb, var(--cad-on) 15%, transparent); }
        .cf-icon ha-icon { --mdc-icon-size: 28px; }
        .cf-title { margin-top: 4px; font-size: 17px; font-weight: 600; }
        .cf-text { max-width: 360px; font-size: 13px; line-height: 1.45; color: var(--secondary-text-color); }
        .cf-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; margin-top: 8px; }
        .cf-btns.stack { grid-template-columns: 1fr; }   /* several ways: one under the other, and Cancel last */
        .cf-btns.stack .cf-cancel { order: 1; }
        .cf-btns button { border: none; border-radius: 12px; padding: 13px; font-weight: 600; cursor: pointer; }
        .cf-btns button:active { filter: brightness(.92); }
        .cf-cancel { background: var(--soft2); }
        .cf-go { background: var(--accent); color: #fff !important; }
        .cf-go.danger { background: var(--danger); }
        .cf-go.on { background: var(--cad-on-deep); }

        /* tablet / desktop dialog */
        .dialog { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(1060px, 94vw); height: min(86vh, 860px);
          display: flex; background: var(--bg); border-radius: 22px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.4); animation: dlg-in .22s cubic-bezier(.25,1,.4,1); }
        .dialog.closing { animation: dlg-out .2s ease forwards; }
        @keyframes dlg-in { from { opacity: 0; transform: translate(-50%, -48%) scale(.97); } to { opacity: 1; transform: translate(-50%, -50%); } }
        @keyframes dlg-out { to { opacity: 0; transform: translate(-50%, -48%) scale(.97); } }
        .side { width: 236px; flex-shrink: 0; display: flex; flex-direction: column; gap: 6px; padding: 22px 14px 16px; overflow-y: auto;
          background: var(--secondary-background-color, rgba(120,120,120,.08)); }
        .side-head { display: flex; align-items: center; gap: 8px; padding: 0 8px 14px; }
        .side-title { flex: 1; min-width: 0; font-size: 22px; font-weight: 600; }
        .side-who { display: block; margin-top: 2px; font-size: 16px; line-height: 1.25; overflow-wrap: anywhere; color: var(--accent); }
        nav { display: flex; flex-direction: column; gap: 4px; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: none; border-radius: 12px; background: transparent; text-align: left;
          font-weight: 500; font-size: 15px; color: var(--secondary-text-color); cursor: pointer; min-width: 0; }
        .nav-item ha-icon { --mdc-icon-size: 20px; flex-shrink: 0; }
        .nav-item.on { background: var(--bg); color: var(--primary-text-color); box-shadow: 0 1px 3px rgba(0,0,0,.15); }
        .nav-item.on > ha-icon { color: var(--accent); }
        .nav-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .side-spacer { flex: 1; min-height: 8px; }
        .info { display: flex; flex-direction: column; gap: 9px; padding: 12px; border-radius: 14px; background: var(--bg); }
        .info-row { display: flex; align-items: center; gap: 8px; font-size: 12px; min-width: 0; }
        .info-row ha-icon { --mdc-icon-size: 16px; color: var(--secondary-text-color); flex-shrink: 0; }
        .info-row .k { color: var(--secondary-text-color); flex-shrink: 0; }
        .info-row .v { margin-left: auto; font-weight: 600; text-align: right; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .content { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; }
        .content-head { display: flex; align-items: center; gap: 10px; padding: 20px 20px 10px; flex-shrink: 0; }
        .content-head h2 { flex: 1; margin: 0; font-size: 21px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        :host([layout="dialog"]) .body { padding: 4px 20px 24px; gap: 14px; }
        :host([layout="dialog"]) .hero-ic { width: 64px; height: 64px; }
        :host([layout="dialog"]) .hero-ic ha-icon { --mdc-icon-size: 34px; }
        :host([layout="dialog"]) .hero-title { font-size: 24px; }
        :host([layout="dialog"]) .ch-name { font-size: 32px; }
        :host([layout="dialog"]) .rb-ch { height: 44px; }
        :host([layout="dialog"]) .blk { font-size: 12px; }
        :host([layout="dialog"]) .seg.big { max-width: 520px; }
        :host([layout="dialog"]) .list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        :host([layout="dialog"]) .toggles { max-width: 620px; }
        :host([layout="dialog"]) .away { flex-direction: row; flex-wrap: wrap; align-items: center; padding: 14px 14px 14px 16px; }
        :host([layout="dialog"]) .aw-head { flex: 1 1 280px; width: auto; }
        :host([layout="dialog"]) .away > .muted { order: 3; flex-basis: 100%; }
        :host([layout="dialog"]) .aw-btns .pill { flex: 0 0 auto; }
        :host([layout="dialog"]) .aw-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        :host([layout="dialog"]) .cf { top: 50%; bottom: auto; left: 50%; right: auto; width: min(440px, 90vw); transform: translate(-50%, -50%); animation: fade-in .18s ease; }
        @media (max-width: 900px) { :host([layout="dialog"]) .list, :host([layout="dialog"]) .aw-list { grid-template-columns: 1fr; } }
      `];
    }

    updated() {
      const { m } = this._read();
      const st = m?.state || "none";
      if (this.getAttribute("state") !== st) this.setAttribute("state", st);
      fitCentre(this.renderRoot);
    }
  }
  if (!customElements.get("cadence-sheet")) customElements.define("cadence-sheet", CadenceSheet);

  /* ---------- opener ---------- */
  let lastClosed = 0;
  /* One pop-up for the page. Open already on the same storyline, with the same controls, it is that one; on another it is
     put away with all it held (a half-typed date, a question, an answer waited for) and a new one takes its place. One that
     opens by itself (auto) never does that to one on another storyline: a person has that open. */
  const openSheet = ({ tab, reason, from, auto, storyline, entity, controls, name, hide_text, skip, skip_fade } = {}) => {
    let story;
    try { story = storyOf({ storyline, entity, controls, name, hide_text, skip, skip_fade }); }
    catch (err) { console.warn("[cadence-card]", err.message); story = { sid: null, name: null, controls: "none", bad: err.message }; }
    const existing = document.body.querySelector("cadence-sheet"), open = existing && !existing._closing;
    if (auto && open && existing._story.sid !== story.sid) return existing;
    if (open && ["sid", "controls", "bad"].every((k) => existing._story[k] === story[k])) {
      const given = "hide_text" in story ? story.hide_text : from ? undefined : existing._story.hide_text;
      if (from || "hide_text" in story) Object.assign(existing, { _from: from, _spoke: false, _words: undefined }); // the words are the last opener's
      existing._story = { ...story, name: story.name || existing._story.name, entity: story.entity || existing._story.entity, ...(given !== undefined ? { hide_text: given } : {}) };
      if (tab) existing.openTab(tab);
      if (reason) existing._reason = reason;
      return existing;
    }
    existing?.remove();
    const el = document.createElement("cadence-sheet");
    el.hass = getHass();
    const src = from || document.querySelector("home-assistant");
    el._themeSrc = src;
    el._themeSig = themeSig(el.hass);
    el._auto = !!auto;
    el._from = from;
    el._story = story;
    if (story.sid || story.bad) el._tab = "now"; // the page a screen remembers is the first storyline's
    if (open) el._deaf = performance.now() + 400;
    applyTheme(el, src);
    document.body.appendChild(el);
    if (tab) el.openTab(tab);
    if (reason) el._reason = reason;
    return el;
  };
  window.openCadenceSheet = (opts = {}) => openSheet(opts || {});
  window.openCadenceSheet.storylines = true; // it takes `storyline`, `controls`, `name` and `entity`: station-cadence-view looks for this
  window.addEventListener("cadence-sheet-open", (e) => openSheet(e.detail || {}));

  /* #cadence, #cadence-today, #cadence-away, #cadence-screen, #pop-up-cadence */
  const HASH = /^#(?:pop-up-)?cadence(?:-(now|today|away|screen))?$/;
  const checkHash = () => {
    const mt = location.hash.match(HASH);
    if (!mt) return;
    history.replaceState(history.state, "", location.pathname + location.search);
    openSheet({ tab: mt[1] });
  };
  window.addEventListener("hashchange", checkHash);
  window.addEventListener("location-changed", () => setTimeout(checkHash, 0));
  checkHash();

  /* ---------- pop-up triggers ---------- */
  (() => {
    let prev = null;
    let prevTrig;
    const reasons = [];
    setInterval(() => {
      const h = getHass();
      if (!h) return;
      const { m } = current(h);
      const trig = h.states?.[DEF.triggerEntity]?.state;
      if (prev === null) { prev = m ? { ...m } : {}; prevTrig = trig; return; }
      const p = popPrefs();
      reasons.length = 0;
      let tab = null;
      if (m) {
        if (p.switch && prev.state && (m.state === "off") !== (prev.state === "off")) reasons.push(m.state === "off" ? "Cadence was paused" : "Cadence has resumed");
        if (p.hold && m.hold?.active && !prev.hold?.active) reasons.push("Someone changed things by hand");
        if (p.chapter && m.chapter?.id && prev.chapter && (m.chapter.id !== prev.chapter.id || m.chapter.start !== prev.chapter.start)) {
          const { name } = m.chapter;
          reasons.push((hide) => `${hide ? hide.name(name) : name} started`);
        }
        const sh = m.show;
        if (p.ask && sh?.at && sh.at !== prev.show?.at && Date.now() - Date.parse(sh.at) < 120000) {
          const fits = !sh.screens || sh.screens === "all" || (sh.screens === "tablets") === isTablet();
          if (fits) { reasons.push("Home Assistant asked to show Cadence"); tab = TABS.includes(sh.tab) ? sh.tab : null; }
        }
      }
      if (p.ask && trig !== prevTrig && trig !== undefined && prevTrig !== undefined && !DEAD.includes(trig)) {
        reasons.push("Home Assistant asked to show Cadence");
      }
      prev = m ? { ...m } : prev;
      prevTrig = trig;
      if (!reasons.length || document.hidden) return;
      if (Date.now() - lastClosed < 5000) return; // just closed by hand: don't bounce back
      openSheet({ tab: tab || "now", reason: reasons[0], auto: true });
    }, 1000);
  })();

  /* Idle close: same rules as the station sheets; never mid-confirmation */
  (() => {
    const IDLE_PHONE_S = 60, IDLE_TABLET_S = 120;
    const idleMs = () => (isTablet() ? IDLE_TABLET_S : IDLE_PHONE_S) * 1000;
    let last = Date.now();
    const bump = () => (last = Date.now());
    for (const ev of ["pointerdown", "pointermove", "touchstart", "touchmove", "keydown", "wheel", "input"]) {
      window.addEventListener(ev, bump, { capture: true, passive: true });
    }
    const closeInstant = () => document.querySelectorAll("cadence-sheet").forEach((s) => s.remove());
    document.addEventListener("visibilitychange", () => document.hidden && closeInstant());
    window.addEventListener("pagehide", closeInstant);
    let wasOpen = false;
    setInterval(() => {
      if (document.hidden) return;
      const open = [...document.querySelectorAll("cadence-sheet")].filter((s) => !s._closing);
      if (!open.length) { wasOpen = false; return; }
      if (!wasOpen) { wasOpen = true; bump(); return; }
      if (open.some((s) => s._confirm)) return;
      if (Date.now() - last < idleMs()) return;
      open.forEach((s) => { s._closing = true; setTimeout(() => s.remove(), 240); });
      wasOpen = false;
    }, 1000);
  })();

  /* ================================================================== */
  /* Tile card                                                           */
  /* ================================================================== */
  class CadenceCard extends Base {
    static get properties() { return { hass: { attribute: false }, _config: { state: true }, _tick: { state: true } }; }

    static getStubConfig() { return { ribbon: true }; }
    static getConfigForm() {
      return {
        schema: [
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } },
          { name: "ribbon", selector: { boolean: {} } },
          { name: "vertical", selector: { boolean: {} } },
          { name: "tab", selector: { select: { mode: "dropdown", options: [{ value: "now", label: "Now" }, { value: "today", label: "Today" }, { value: "away", label: "Away" }, { value: "screen", label: "This screen" }] } } },
          { name: "entity", selector: { entity: { domain: "sensor" } } },
          { name: "storyline", selector: { text: {} } },
          { name: "hide_text", selector: { text: { multiple: true } } },
          { name: "controls", selector: { select: { mode: "dropdown", options: [{ value: "basic", label: "Resume and Pause" }, { value: "full", label: "Everything" }, { value: "none", label: "Nothing, it only shows" }] } } },
        ],
        computeLabel: (s) => ({ name: "Name", icon: "Icon", ribbon: "Show today's ribbon", vertical: "Vertical", tab: "Opens on", entity: "Cadence status entity",
          storyline: "Another storyline, such as exterior (empty: the first)", controls: "What can be done to that storyline",
          hide_text: "Words to leave out of names, such as unoccupied" })[s.name],
      };
    }

    setConfig(config) {
      // a key left blank in YAML is null, and one emptied in the editor is undefined: that is the first storyline's tile again
      if (config?.storyline === null) throw new Error("storyline is empty: give the id, or take the line out");
      if (config?.storylines !== undefined) throw new Error('"storylines" is for a phone view or a wall tablet: a tile shows one storyline, named with "storyline"');
      const keys = Object.keys(POP_DEFAULTS.phone), unknown = config?.popup && typeof config.popup === "object" && Object.keys(config.popup).find((k) => !keys.includes(k));
      if (unknown) throw new Error(`popup: unknown key "${unknown}". It takes ${keys.slice(0, -1).join(", ")} and ${keys[keys.length - 1]}`);
      const story = storyOf(config || {});
      this._config = { ...(config || {}) };
      this._story = story; // whose tile it is, and what its pop-up may do: {sid, name, controls, entity}
      if (this.isConnected) { this._sayEntity(true); this._sayWords(true); }
      else { // it may never be shown (`visibility`, a conditional card): said all the same
        if (!story.sid && story.entity) firstLeft = story.entity;
        if (story.hide_text != null) hidden.left[story.sid || ""] = story.hide_text;
      }
      if (!story.sid && config?.popup && typeof config.popup === "object") cardPopup = { ...(cardPopup || {}), ...config.popup };
    }
    getCardSize() { return this._config?.ribbon ? 2 : 1; }
    getGridOptions() {
      const v = this._config?.vertical;
      return { columns: 6, rows: (this._config?.ribbon ? 1 : 0) + (v ? 2 : 1), min_columns: 3, min_rows: 1 };
    }
    /* its `entity`, for the page: said while the tile is there (see renamed) */
    _sayEntity(here) {
      const had = renamed.get(this), { sid, entity } = this._story || {};
      renamed.delete(this);
      if (here && entity) renamed.set(this, { sid, entity });
      else if (had && !had.sid) firstLeft = here ? null : had.entity;
    }
    /* its `hide_text`, for a pop-up on its storyline: said while the tile is there, and none too */
    _sayWords(here) { sayHidden(this, here && this._story ? { [this._story.sid || ""]: this._story.hide_text ?? null } : null); }
    connectedCallback() {
      super.connectedCallback();
      this._sayEntity(true);
      this._sayWords(true);
      this._t = setInterval(() => this._tick = (this._tick || 0) + 1, 30000);
      this._onData = () => this.requestUpdate();
      window.addEventListener("cadence-data", this._onData);
    }
    disconnectedCallback() {
      this._sayEntity(false);
      this._sayWords(false);
      clearInterval(this._t);
      window.removeEventListener("cadence-data", this._onData);
      super.disconnectedCallback();
    }

    _open() {
      haptic("light");
      const { sid, name, controls, entity, hide_text, skip } = this._story;
      openSheet({ tab: this._config?.tab, from: this, ...(sid ? { storyline: sid, name, controls, entity } : {}), ...(hide_text != null ? { hide_text } : {}), ...(skip == null ? { skip: false } : { skip_fade: skip }) });
    }

    render() {
      if (!this._config || !this.hass) return html``;
      const c = this._config;
      const { m, via } = current(this.hass, this._story.sid, undefined, readHidden(this._story.hide_text));
      const name = whoOf(this.hass, this._story) || c.name; // another storyline's tile always says whose it is
      const st = m?.state;
      const color = !m ? "var(--disabled-color, #8a8a8a)" : STATE_COLOR[st];
      const aw = m?.away?.active ? m.away : null;
      const icon = c.icon || (m ? (aw ? awayIcon(aw) : STATE_ICON[st]) : "mdi:movie-open-play");
      let primary, secondary;
      if (!m) {
        primary = name || "Cadence";
        secondary = via === "loading" ? "Loading…" : via === "offline" || this._story.sid ? "Not running" : "Status not found";
      } else {
        const whose = name || (st === "off" ? "Cadence" : ""); // (off is said of Cadence, not of the chapter)
        primary = whose || (m.chapter ? m.chapter.name : "Cadence");
        const dry = this._story.sid && m.dry_run ? ["dry run"] : []; // early in the line, where it is not cut off; the first storyline has its badge
        const lead = st === "hold" ? holdShort(m) : st === "off" ? offUnder(primary, this.hass, m) : SHORT[st], bits = [lead, ...dry];
        if (m.variant && st !== "off" && !isDefault(m.chapter?.id)) bits.push(m.variant.label);
        if (m.next && st !== "off" && st !== "hold") bits.push(`next ${m.next.name}${m.next.at && !m.next.pending ? ` ${fmtT(this.hass, m.next.at)}` : ""}`);
        if (whose && m.chapter) bits.splice(1 + dry.length, 0, m.chapter.name);
        secondary = bits.join(" · ");
        if (st === "running" && m.presence && m.presence.state !== "in_use") secondary = [lead, ...dry, presLine(this.hass, m, true)].join(" · ");   // nobody there: that, not what is next
        if (aw) { // away says more than the chapter clock does
          secondary = [st === "hold" || st === "off" ? lead : "", ...dry, `Away until ${fmtDay(this.hass, awayEnd(this.hass, aw), "bare")}`, awayLine(this.hass, aw, true)]
            .filter(Boolean).join(" · ");
        }
      }
      return html`
        <ha-card class="${c.vertical ? "vertical" : ""}" style="--tile-color:${color}" @click=${() => this._open()}
          role="button" tabindex="0" aria-label="Open Cadence: ${primary}, ${secondary}"
          @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._open(); } }}>
          <div class="t-head">
            <div class="t-icon"><ha-icon .icon=${icon}></ha-icon>${m?.dry_run ? html`<span class="badge" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : ""}</div>
            <div class="t-info">
              <span class="t-name">${primary}</span>
              <span class="t-state">${secondary}</span>
            </div>
          </div>
          ${c.ribbon && m && hasDay(m) ? html`<div class="t-feat">${ribbon(this.hass, m, { mini: true })}</div>` : ""}
        </ha-card>`;
    }

    static get styles() {
      return [shared, css`
        :host { display: block; height: 100%; }
        ha-card { height: 100%; display: flex; flex-direction: column; justify-content: center; cursor: pointer; overflow: hidden;
          -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
        ha-card:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
        .t-head { display: flex; align-items: center; gap: 10px; padding: 10px; min-width: 0; }
        .t-icon { position: relative; width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          color: var(--tile-color); background: color-mix(in srgb, var(--tile-color) 20%, transparent); transition: background-color .18s ease, color .18s ease, transform .1s ease; }
        .t-icon ha-icon { --mdc-icon-size: 24px; }
        ha-card:active .t-icon { transform: scale(.92); }
        .badge { position: absolute; right: -4px; bottom: -4px; width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          background: var(--warning-color, #ffa600); color: #000; }
        .badge ha-icon { --mdc-icon-size: 11px; }
        .t-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .t-name { font-size: 14px; font-weight: 500; line-height: 20px; letter-spacing: .1px; color: var(--primary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .t-state { font-size: 12px; line-height: 16px; letter-spacing: .4px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .t-feat { padding: 0 12px 12px; }
        .vertical .t-head { flex-direction: column; text-align: center; gap: 6px; padding: 12px 10px 10px; }
        .vertical .t-info { align-items: center; width: 100%; }
      `];
    }
  }
  if (!customElements.get("cadence-card")) customElements.define("cadence-card", CadenceCard);

  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "cadence-card")) {
    window.customCards.push({
      type: "cadence-card", name: "Cadence", preview: false,
      description: "Cadence at a glance; tap for the day, the schedule and controls.",
      documentationURL: "https://github.com/BWilky/cadence-card",
    });
  }

  console.info(`%c CADENCE-CARD %c ${VERSION} `,
    "background:#6fa8dc;color:#000;border-radius:4px 0 0 4px;padding:2px 6px",
    "background:#555;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");
})();
