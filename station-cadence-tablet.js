/**
 * station-cadence-tablet — Cadence beside the light zones, for wall tablets
 * ---------------------------------------------------------------------------
 * Wraps a tablet's block of zone tiles and gives it two looks:
 *
 *   Cadence   (Cadence on) two columns: the Cadence panel on the left (chapter, how far it
 *             has run, where the building stands, today's chapters), the zones as condensed
 *             rows on the right. The rows are the same zone cards with `layout: row`, made
 *             from the tiles' own settings, so there is no second list to keep.
 *   Zones     the zone tiles, exactly as the card you hand it draws them. This is what shows
 *             while Cadence is paused or not running, and after the toggle button
 *             is tapped. Left untouched for `idle_minutes` it goes back to Cadence.
 *
 * The panel is the phone's with one thing to press: its action button, whose menu drops down from it (skip, pause, template, away, as the
 * storyline's `controls` allow), and a Resume where the lights were changed by hand. The way back while Cadence is paused is the
 * toggle's "Resume".
 *
 * Made for slow tablets: the swap is instant (no animation), and only the set that shows
 * is kept up to date; the other one is off the page until it is wanted.
 *
 * Each screen flips on its own (the choice lives in the page, not in Home Assistant), and a
 * reload starts on Cadence.
 *
 * Needs station-cadence-view 1.10.0+ loaded as a resource: the panel is that card's own, so
 * the two never drift apart. Without it the zone tiles simply stay.
 *
 * Config:
 *   type: custom:station-cadence-tablet
 *   zones: { any card, normally the grid of zone tiles }   (required)
 *   entity: sensor.cadence_status                            (default)
 *   script: script.cadence_command                           (default)
 *   name: Station          (optional: what the first storyline is called here, beside others; default "Cadence")
 *   storylines:            (optional: others to show in the panel, Cadence 0.27.0+; needs station-cadence-view 1.14.0)
 *     - id: exterior       (its id in Cadence)
 *       name: Exterior     (default: as its entity is called, "Cadence (Exterior)")
 *       show: lane         (lane: its day as a column beside the first one's; lines, the default: its chapters' starts as thin rows; track: a
 *                           thin line of its own on the right, a row to itself for each start, needs station-cadence-view 1.16.0; none)
 *       hide_text: [unoccupied, occupied]   (optional: as below, for this storyline's names: "Dusk, unoccupied" reads "Dusk")
 *   hide_text: Living Audio   (optional: words to leave out of names, one text or a list: of the first storyline's chapters and looks, in the panel
 *                              and on the toggle, and of the audio zones. Found whole, in large or small letters; between slashes it is a pattern:
 *                              /, un.*$/. Names in Cadence do not change. Needs station-cadence-view 1.16.0)
 *   switch_storylines: true   (optional: the panel's menu can show each of those storylines. Needs station-cadence-view 1.20.0)
 *   playlists: false          (optional: leaves "Change playlist" out of the panel's menu. Needs station-cadence-view 1.21.0)
 *   idle_minutes: 5        (zone tiles go back to Cadence after this long untouched; 0 = they stay)
 *   row: { ... }           (optional: keys laid over every generated row, after `layout: row`)
 *   section_gap: 8         (optional: the sections page's own gap between its columns, in px or a
 *                           CSS length, so the page's columns sit as close as the zone columns.
 *                           Set on the page while this card is on it, and given back after.)
 *
 * The toggle, a small tile for anywhere on the same page:
 *   type: custom:station-cadence-tablet-button
 *   entity: sensor.cadence_status                            (default)
 *   script: script.cadence_command                           (default: as the card above has it)
 *   zones_title: Light Zones                                 (default)
 *   While Cadence shows it reads "Light Zones · 6 of 8 lit" and brings the tiles; while the
 *   tiles show it reads "Cadence · <chapter>" and brings Cadence back. While Cadence is paused
 *   it reads "Cadence · Paused", or "Cadence · Paused until 6:46 AM" when it resumes by itself,
 *   and offers "Resume", which asks nothing.
 *
 * While a hold is on, the toggle (with the zone tiles showing) reads "By hand · 32 min left" and
 * follows the clock each minute.
 *
 * No outside downloads: built on Home Assistant's own Lit, like the other cards here.
 * Added 14 Dec 2026.
 *
 * 1.0.0: the card and its toggle.
 * 1.1.0: the toggle says how long a hold still has.
 * 1.2.0: `name` and `storylines`: another storyline beside the first in the panel, as a lane or as lines, and a line with its
 *   own Resume while it is on hold (Cadence 0.27.0+, station-cadence-view 1.14.0).
 * 1.3.0: goes with station-cadence-view 1.15.0, whose panel gives the audio zones' names in full.
 * 1.3.1: `show: track` for a storyline, drawn by the panel: a thin line on the right with a row to itself for each start. Needs
 *   station-cadence-view 1.16.0, and an older one refuses it: name it once every screen has that file. `hide_text`: words to leave out of
 *   names, in the panel and on the toggle.
 * 1.4.0: the zone tiles show while Cadence is switched off (its one switch, Cadence 0.31.0+), and the toggle says until when, if that is
 *   known. Goes with station-cadence-view 1.17.0.
 * 1.4.1: while Cadence is switched off the toggle offers the way back, waits for last_command and says a refusal in Cadence's own words. It is for
 *   the storyline whose status entity the toggle has.
 * 1.5.0: the panel has the start of the next chapter (station-cadence-view 1.18.0, Cadence 0.33.0); `skip` and `skip_fade` are handed to it.
 * 1.6.0: the panel's action button and menu, in place of Skip and Resume, and `switch_storylines` (station-cadence-view 1.20.0). "Paused" is
 *   Cadence switched off, a hold reads "By hand", and "running" is in the theme's blue.
 * 1.7.0: `playlists` is handed to the panel: false leaves "Change playlist" out of its menu (station-cadence-view 1.21.0, Cadence 0.35.0).
 */
(async () => {
  if (window.__stationCadenceTablet) return;
  window.__stationCadenceTablet = true;

  await Promise.race([
    customElements.whenDefined("ha-panel-lovelace"),
    customElements.whenDefined("hc-lovelace"),
  ]);
  const Base = Object.getPrototypeOf(
    customElements.get("ha-panel-lovelace") || customElements.get("hc-lovelace")
  );
  const html = Base.prototype.html;
  const css = Base.prototype.css;

  const VERSION = "1.7.0";
  const DEF = { entity: "sensor.cadence_status", script: "script.cadence_command", zonesTitle: "Light Zones", idle: 5 };
  const DEAD = ["unavailable", "unknown"];
  const GAP_VAR = "--ha-view-sections-column-gap";
  let oldView = false;   // said once: the station-cadence-view on this page draws no other storyline
  const len = (v) => (typeof v === "number" || /^\d+(\.\d+)?$/.test(String(v)) ? `${v}px` : String(v));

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

  /* ---------- which of the two shows: one answer for the page ---------- */
  const onTouch = () => { store.touchAt = Date.now(); };
  const store = {
    mode: "cadence", touchAt: 0, idleMs: DEF.idle * 60000, lightIds: [], hide: null, script: null, subs: new Set(), timer: null,
    tell() { this.subs.forEach((f) => f()); },
    set(mode) {
      if (mode === this.mode) return;
      this.mode = mode;
      this.touchAt = Date.now();
      this.watch();
      this.tell();
    },
    /* while the zone tiles show, any touch on the page keeps them; left alone they go back to Cadence */
    watch() {
      clearInterval(this.timer);
      this.timer = null;
      window.removeEventListener("pointerdown", onTouch, true);
      if (this.mode !== "zones" || !(this.idleMs > 0)) return;
      window.addEventListener("pointerdown", onTouch, { capture: true, passive: true });
      this.timer = setInterval(() => {
        if (Date.now() - this.touchAt >= this.idleMs) this.set("cadence");
      }, Math.max(250, Math.min(5000, this.idleMs / 4)));
    },
  };

  /* ---------- Cadence, as much of it as these two need ---------- */
  function cadence(hass, eid) {
    const st = hass?.states?.[eid];
    if (!st) return { state: "none", missing: true };
    if (DEAD.includes(st.state)) return { state: "none" };
    const a = st.attributes || {}, state = stateOf({ state: st.state, paused: a.paused });
    return { state, chapter: a.chapter?.name || "", away: !!a.away?.active, hold: state === "hold" ? holdOf(a) : null, until: a.paused?.until || null };
  }
  /* off, hold, idle or running: the status entity's own word; one it does not know is running. Written alike in station-cadence-view.js and
     cadence-card.js */
  const stateOf = (m) => (!m || m.state === "off" || m.paused ? "off" : m.state === "hold" || m.state === "idle" ? m.state : "running");
  /* what the toggle needs of a hold: when it lets go (its end, or the next chapter's time when it holds until then), as a time or null */
  function holdOf(a) {
    // the same maths as station-cadence-view.js (holdEnd) and cadence-card.js: keep the three identical
    const h = a.hold || {}, nx = a.next;
    const until = h.until ? Date.parse(h.until) : NaN, nxAt = nx && !nx.pending && nx.at ? Date.parse(nx.at) : NaN;
    const at = !isNaN(until) ? (h.timed && !isNaN(nxAt) && nxAt <= until ? nxAt : until) : !h.timed && !isNaN(nxAt) ? nxAt : null;
    return { at };
  }
  /* "By hand · 32 min left", "By hand · 1 h 5 min left", "By hand · under a minute left", "Changed by hand" with nothing to count to */
  function handText(c, now = Date.now()) {
    if (c.hold?.at == null) return "Changed by hand";
    const min = Math.floor((c.hold.at - now) / 60000);
    return min < 1 ? "By hand · under a minute left" : `By hand · ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`} left`;
  }
  /* how it is paused: "Paused", or "Paused until 6:46 AM" when it resumes by itself */
  function offText(hass, c) {
    const o = { hour: "numeric", minute: "2-digit", timeZone: hass.config?.time_zone || undefined };
    return c.until ? `Paused until ${new Date(c.until).toLocaleTimeString(hass.locale?.language || [], o)}` : "Paused";
  }
  const isOn = (state) => state !== "off" && state !== "none";   // Cadence runs, and is not paused
  const SILENT = "Cadence did not answer";
  /* What is said of a command once it is answered. The card's own sentence (`own`: {stands(m), says(m)}) when Cadence has taken it and the state
     stands as it asked; else Cadence's own words. Written alike in station-cadence-view.js and cadence-card.js */
  const saying = (res, m, own) => (res.ok && own?.stands(m) ? own.says(m) : res.message) || (res.ok ? "Done" : "Cadence refused that");
  const STATE_COLOR = { running: "var(--primary-color, #03a9f4)", hold: "var(--orange-color, #ff9800)", idle: "#7d8ea3", off: "var(--disabled-color, #8a8a8a)", none: "var(--disabled-color, #8a8a8a)" };
  const STATE_ICON = { running: "mdi:robot-outline", hold: "mdi:hand-back-left-outline", idle: "mdi:robot-confused-outline", off: "mdi:robot-off-outline", none: "mdi:robot-off-outline" };

  /* the cards inside the zones card: the leaves, whatever stacks or grids hold them */
  function leaves(cfg, out = []) {
    if (Array.isArray(cfg?.cards)) cfg.cards.forEach((c) => leaves(c, out));
    else if (cfg && typeof cfg === "object") out.push(cfg);
    return out;
  }
  /* what the borrowed panel is told: to show, with its action button, which storylines it shows, and which words to leave out of names */
  const panelConfig = (c) => ({
    type: "custom:station-cadence-view", entity: c.entity || DEF.entity, script: c.script || DEF.script, panel_only: true, readonly: true, height: "100%",
    ...(c.name != null ? { name: c.name } : {}), ...(c.storylines != null ? { storylines: c.storylines } : {}),
    ...(c.switch_storylines != null ? { switch_storylines: c.switch_storylines } : {}), ...(c.hide_text != null ? { hide_text: c.hide_text } : {}), ...(c.skip != null ? { skip: c.skip } : {}), ...(c.skip_fade != null ? { skip_fade: c.skip_fade } : {}), ...(c.playlists != null ? { playlists: c.playlists } : {}),
  });
  const lightIds = (cfg) => leaves(cfg).map((c) => c.lightcount_entity || c.light_count_entity).filter((e) => typeof e === "string");
  const isLit = (s) => !["lights off", "unavailable", "unknown", "off", "0", "null", ""].includes(String(s ?? "").toLowerCase().trim());

  /* ================================================================== */
  /* The zone block                                                      */
  /* ================================================================== */
  class CadenceTablet extends Base {
    static get properties() { return { _config: { state: true } }; }
    static getStubConfig() { return { zones: { type: "grid", columns: 2, square: false, cards: [] } }; }

    constructor() {
      super();
      this._sub = () => this.requestUpdate();
    }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Invalid configuration");
      if (!config.zones || typeof config.zones !== "object") throw new Error("zones is required: the card that holds the zone tiles");
      // (blank too: only an emptied field of an editor, undefined, is no such key)
      if (config.storyline !== undefined) throw new Error('"storyline" is for a phone view or a tile: this card shows the first storyline, and others beside it with "storylines"');
      const hide = hiding(config.hide_text);
      if (Array.isArray(config.storylines)) config.storylines.forEach((s) => hiding(s?.hide_text, `"hide_text" of "${s?.id}"`));
      // the panel judges its own part, in words: at once when it is loaded, as it is when a dashboard is edited
      if ((config.storylines ?? config.switch_storylines ?? config.skip ?? config.skip_fade ?? config.playlists) != null && customElements.get("station-cadence-view")?.panelOnly) document.createElement("station-cadence-view").setConfig(panelConfig(config));
      const same = this._config && JSON.stringify(this._config) === JSON.stringify(config);
      this._config = { ...config };
      store.lightIds = lightIds(config.zones);
      store.hide = hide;   // the toggle names the chapter too, and sends as the panel does
      store.script = config.script || null;
      const idle = config.idle_minutes == null ? DEF.idle : Number(config.idle_minutes);
      store.idleMs = (idle > 0 ? idle : 0) * 60000;
      store.watch();
      store.tell();
      if (!same) this._build();
      if (this.isConnected) this._gap(true);
    }
    getCardSize() { return 12; }
    getGridOptions() { return { columns: "full", rows: 10, min_rows: 6 }; }
    _eid() { return this._config?.entity || DEF.entity; }

    set hass(h) {
      this._hass = h;
      const on = isOn(cadence(h, this._eid()).state);
      if (on && this._wasOn === false) store.set("cadence");   // resumed: show Cadence
      this._wasOn = on;
      if (this._wants() !== this._shown) this.requestUpdate();
      else this._feed();
    }
    get hass() { return this._hass; }

    connectedCallback() {
      super.connectedCallback();
      store.subs.add(this._sub);
      this._gap(true);
      this.requestUpdate();
    }
    disconnectedCallback() {
      store.subs.delete(this._sub);
      this._gap(false);
      super.disconnectedCallback();
    }

    async _build() {
      const c = this._config;
      const gen = (this._gen = (this._gen || 0) + 1);
      let helpers;
      try {
        helpers = await window.loadCardHelpers();
      } catch (err) {
        console.warn("[station-cadence-tablet] card helpers", err);
        return;
      }
      if (gen !== this._gen) return;
      const make = (cfg) => {
        const el = helpers.createCardElement(cfg);
        el.addEventListener("ll-rebuild", (ev) => { ev.stopPropagation(); this._build(); }, { once: true });
        return el;
      };
      try {
        this._zonesEl = make(c.zones);
        this._rowEls = leaves(c.zones).map((z) => make({ ...z, layout: "row", ...(c.row || {}) }));
      } catch (err) {
        console.warn("[station-cadence-tablet] zones", err);
        return;
      }
      this._viewEl = null;
      // the panel is station-cadence-view's own; without one that can come alone, the tiles stay.
      // Normally it is loaded already, and the first paint goes straight to the right look
      if (!customElements.get("station-cadence-view")) {
        this.requestUpdate();
        await customElements.whenDefined("station-cadence-view");
        if (gen !== this._gen) return;
      }
      const View = customElements.get("station-cadence-view");
      if (View.panelOnly) {
        if (c.storylines?.length && !View.storylines && !oldView) {
          oldView = true;
          console.warn("[station-cadence-tablet] station-cadence-view 1.14.0 or newer is needed to show other storylines; showing the first one only");
        }
        const v = document.createElement("station-cadence-view");
        try { v.setConfig(panelConfig(c)); this._viewEl = v; }
        catch (err) { console.error(`[station-cadence-tablet] ${err.message}; showing the zone tiles only`); }
      } else {
        console.warn("[station-cadence-tablet] station-cadence-view 1.10.0 or newer is needed for the Cadence panel; showing the zone tiles only");
      }
      this.requestUpdate();
    }

    /* Cadence shows when the page says so, it is on and the panel is there to show */
    _wants() {
      return !!this._viewEl && !!this._rowEls && store.mode === "cadence" && isOn(cadence(this._hass, this._eid()).state);
    }
    /* only the set on the page gets the new state */
    _feed() {
      const h = this._hass;
      if (!h) return;
      const els = this._shown ? [this._viewEl, ...this._rowEls] : [this._zonesEl];
      els.forEach((el) => { if (el && el.hass !== h) el.hass = h; });
    }
    /* the sections page's own column gap, while this card is on it */
    _gap(on) {
      const g = this._config?.section_gap;
      if (this._gapView) { this._gapView.style.removeProperty(GAP_VAR); this._gapView = null; }
      if (!on || g == null || g === "") return;
      let n = this;
      while (n && n.localName !== "hui-sections-view") n = n.parentNode || n.host;
      if (!n) return;
      n.style.setProperty(GAP_VAR, len(g));
      this._gapView = n;
    }

    willUpdate() {
      this._shown = this._wants();
      this.setAttribute("mode", this._shown ? "cadence" : "zones");
      this._feed();
    }
    render() {
      if (!this._config) return html``;
      return this._shown
        ? html`<div class="two"><div class="cad">${this._viewEl}</div><div class="rows">${this._rowEls}</div></div>`
        : html`<div class="zones">${this._zonesEl || ""}</div>`;
    }

    static get styles() {
      return css`
        :host { display: block; height: 100%; }
        /* the zones card keeps its own display (Home Assistant's grid is a flex column that stretches its rows) */
        .zones, .zones > * { height: 100%; }
        .two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; height: 100%; min-height: 320px; }
        .cad { position: relative; min-width: 0; min-height: 0; }
        .cad > * { position: absolute; top: 0; right: 0; bottom: 0; left: 0; }
        .rows { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; }
        .rows > * { flex: 1 1 0; min-height: 0; }
      `;
    }
  }
  if (!customElements.get("station-cadence-tablet")) customElements.define("station-cadence-tablet", CadenceTablet);

  /* ================================================================== */
  /* The toggle                                                          */
  /* ================================================================== */
  class CadenceTabletButton extends Base {
    static get properties() { return { _config: { state: true }, _busy: { state: true }, _said: { state: true } }; }
    static getStubConfig() { return {}; }

    constructor() {
      super();
      this._sub = () => this.requestUpdate();
    }
    setConfig(config) { this._config = { ...(config || {}) }; }
    getCardSize() { return 1; }
    getGridOptions() { return { columns: 6, rows: 1 }; }
    _eid() { return this._config?.entity || DEF.entity; }

    set hass(h) {
      const old = this._hass;
      this._hass = h;
      if (!old || [this._eid(), ...store.lightIds].some((id) => old.states[id] !== h.states[id])) this.requestUpdate();
    }
    get hass() { return this._hass; }

    connectedCallback() {
      super.connectedCallback();
      store.subs.add(this._sub);
      this.requestUpdate();
    }
    disconnectedCallback() {
      store.subs.delete(this._sub);
      this._ticker(false);
      this._turn = (this._turn || 0) + 1;
      this._busy = false;   // nobody waits for the answer any more
      this._say(null);
      super.disconnectedCallback();
    }
    /* the minutes left count down on their own clock while a hold is on, and only then */
    _ticker(on) {
      if (on && !this._iv) this._iv = setInterval(() => this.requestUpdate(), 20000);
      else if (!on && this._iv) { clearInterval(this._iv); this._iv = null; }
    }

    _tap() {
      if (!isOn(cadence(this._hass, this._eid()).state)) return;
      store.set(store.mode === "cadence" ? "zones" : "cadence");
    }

    /* ---------- Resume, while Cadence is paused ---------- */
    /* whose status this is: a storyline's id, or null for the first. station-cadence-view.js names the entity by the id (statusOf) */
    get _sid() { return /^sensor\.cadence_(.+)_status$/.exec(this._eid())?.[1] || null; }
    /* A command for the first storyline goes out as it is given. One for another names it, and only a script that has a
       `storyline` field passes that on: one without would hand the command to the first, so then nothing is sent. As in station-cadence-view.js */
    async _call(data, sid = this._sid) {
      const h = this._hass;
      const script = this._config?.script || store.script || DEF.script, name = script.split(".")[1];
      if (sid) {
        data = { ...data, storyline: sid };
        if (h.states[script] && !h.services?.script?.[name]?.fields?.storyline) throw new Error(`${script} does not pass "storyline" on yet: see the README`);
      }
      return h.states[script]
        ? h.callService("script", name, data)
        : h.callWS({ type: "fire_event", event_type: "cadence_command", event_data: data });
    }
    /* Send, and wait for Cadence's own answer: {ok, message}, from last_command of the storyline it was for. One bound round both: 6 s after the
       press nobody has answered, whether it is the sending or the answer that hangs. null: whoever asked is not there any more. As in
       station-cadence-view.js and cadence-card.js */
    async _asked(data, sid, there) {
      const last = () => this._hass?.states?.[this._eid()]?.attributes?.last_command, before = Date.parse(last()?.at) || 0, t0 = Date.now();
      let done = null, look = null;   // done: why it could not be sent; look: again at once
      this._call(data, sid).catch((err) => { console.warn("[station-cadence-tablet]", data, err); done = { ok: false, message: err?.message || SILENT }; look?.(); });
      while (Date.now() - t0 < 6000) {
        const lc = last();
        if (!there()) return null;
        if (done) return done;
        if (lc?.command === data.command && Date.parse(lc.at) > before) return lc;
        await new Promise((next) => { look = next; setTimeout(next, 200); });
      }
      return { ok: false, message: SILENT };
    }
    /* what came of a press, in place of the tile's words for a while */
    _say(msg) {
      this._said = msg;
      clearTimeout(this._st);
      if (msg) this._st = setTimeout(() => (this._said = null), 6000);
    }
    /* at once. Taken, the tile itself shows it: Cadence runs, and its panel comes back. Anything else is said */
    async _switchOn(e) {
      e.stopPropagation();
      if (this._busy) return;
      const turn = (this._turn = (this._turn || 0) + 1);
      this._busy = true;
      this._say(null);
      const res = await this._asked({ command: "switch", mode: "on" }, this._sid, () => turn === this._turn);
      if (!res) return;
      this._busy = false;
      if (!res.ok || !isOn(cadence(this._hass, this._eid()).state)) this._say(saying(res));
    }

    render() {
      if (!this._config || !this._hass) return html``;
      const h = this._hass;
      const c = cadence(h, this._eid());
      const on = isOn(c.state), off = c.state === "off", said = off ? this._said : null;
      this._ticker(c.state === "hold" && this.isConnected);
      let icon, name, sub, color;
      if (on && store.mode === "cadence") {
        const ids = store.lightIds;
        const lit = ids.filter((id) => isLit(h.states[id]?.state)).length;
        icon = "mdi:lightbulb-group-outline";
        name = this._config.zones_title || DEF.zonesTitle;
        sub = !ids.length ? "Tap to show" : lit ? `${lit} of ${ids.length} lit` : "All zones off";
        color = lit ? "var(--orange-color, #ff9800)" : "var(--disabled-color, #8a8a8a)";
      } else {
        icon = STATE_ICON[c.state];
        color = STATE_COLOR[c.state];
        name = "Cadence";
        sub = c.state === "none" ? (c.missing ? "Status sensor not found" : "Not running")
          : c.state === "off" ? offText(h, c)
          : c.state === "idle" ? "Nothing scheduled"
          : c.state === "hold" ? handText(c)
          : `${store.hide ? store.hide.name(c.chapter) : c.chapter}${c.away ? " · away" : ""}`;
      }
      const label = on ? `Show ${store.mode === "cadence" ? name : "Cadence"}: ${sub}` : `${name}: ${sub}`;
      return html`
        <ha-card class=${on ? "" : off ? "still off" : "still"} role=${on ? "button" : off ? "group" : "status"} tabindex=${on ? "0" : "-1"} aria-label=${label} style="--c:${color}"
          @click=${() => this._tap()} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._tap(); } }}>
          <div class="icon"><ha-icon .icon=${icon}></ha-icon></div>
          <div class="text">${said ? html`<span class="sub said" role="alert" title=${said}>${said}</span>` : html`<span class="name">${name}</span><span class="sub">${sub}</span>`}</div>
          ${on ? html`<ha-icon class="go" icon="mdi:swap-horizontal"></ha-icon>` : off ? html`
            <button class="onbtn" ?disabled=${this._busy} @click=${(e) => this._switchOn(e)} @keydown=${(e) => e.stopPropagation()} aria-label="Resume Cadence">Resume</button>` : ""}
        </ha-card>`;
    }

    static get styles() {
      return css`
        :host { display: block; height: 100%; -webkit-tap-highlight-color: transparent; }
        ha-card { display: flex; align-items: center; gap: 10px; box-sizing: border-box; height: 100%; min-height: 58px; padding: 10px; overflow: hidden;
          cursor: pointer; user-select: none; -webkit-user-select: none; }
        ha-card.still { cursor: default; }
        ha-card:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
        ha-card:active:not(.still) .icon { filter: brightness(.9); }
        .icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%; color: var(--c);
          background: rgba(127, 127, 127, .16); background: color-mix(in srgb, var(--c) 18%, transparent); }
        .icon ha-icon { --mdc-icon-size: 20px; }
        .text { display: flex; flex-direction: column; flex: 1; min-width: 0; }
        .name, .sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .name { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--primary-text-color); }
        .sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
        .go { flex-shrink: 0; --mdc-icon-size: 18px; color: var(--secondary-text-color); opacity: .6; }
        /* paused, the button takes room: the words go on two lines, and on a narrow tile the icon makes way */
        ha-card.off { container-type: inline-size; padding-top: 4px; padding-bottom: 4px; }
        .off .sub { white-space: normal; line-height: 14px; text-wrap: balance; }
        .off .said { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; color: var(--primary-text-color); overflow-wrap: anywhere; }
        @container (max-width: 260px) { .off .icon { display: none; } }
        .onbtn { flex-shrink: 0; height: 40px; padding: 0 12px; border: none; border-radius: 999px; background: rgba(127, 127, 127, .16); color: var(--primary-text-color);
          font: inherit; font-size: 12.5px; font-weight: 500; white-space: nowrap; cursor: pointer; }
        .onbtn:active { filter: brightness(.9); }
        .onbtn:disabled { opacity: .5; }
        .onbtn:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
      `;
    }
  }
  if (!customElements.get("station-cadence-tablet-button")) customElements.define("station-cadence-tablet-button", CadenceTabletButton);

  window.customCards = window.customCards || [];
  [
    { type: "station-cadence-tablet", name: "Cadence + light zones (tablet)", description: "Wall tablets: the Cadence panel beside condensed zone rows while Cadence is on, the zone tiles otherwise." },
    { type: "station-cadence-tablet-button", name: "Cadence / light zones toggle (tablet)", description: "Small tile that flips station-cadence-tablet between Cadence and the zone tiles." },
  ].forEach((c) => { if (!window.customCards.some((x) => x.type === c.type)) window.customCards.push(c); });
  console.info(`%c station-cadence-tablet %c ${VERSION} `, "background:#43a047;color:#fff;border-radius:3px 0 0 3px", "background:#333;color:#fff;border-radius:0 3px 3px 0");
})();
