/**
 * station-cadence-view — Cadence auto mode + light zones for phones
 * ---------------------------------------------------------------------------
 * Wraps the phone's zone rows and swaps the layout with Cadence auto mode.
 *
 *   Auto mode on (auto, hold or idle):
 *     Cadence panel fills the space: current chapter + variant, how far it
 *     has run, why auto is on, a "Turn off auto" button (asks first), a hold
 *     banner with Resume, and today's chapters as a vertical timeline that
 *     scrolls (auto-band rail, sunrise / sunset, a "now" line; it re-centres
 *     on now after 2 min without a touch). The timeline is view-only; a
 *     quiet "Skip ahead" link opens the Cadence sheet's Today tab, where a
 *     chapter can be started (with a variant) after a confirm.
 *     Above it one card that alternates: "Light Zones" while Cadence shows;
 *     tap it and the zone rows fold out under it while the card turns into
 *     a one-line Cadence summary; tap that to swap back.
 *   Auto mode off (or Cadence not running):
 *     A one-line Cadence strip (tap = Cadence sheet) above the zone rows,
 *     which stay open as before.
 *   Away mode (Cadence 0.9.0+; nothing shows on older versions):
 *     While an away period runs, a banner says until when and what the
 *     building is doing (away lights on, someone is here, going back), with
 *     "End away" (asks first) and, during a visit, "Away lights now". It sits
 *     in the Cadence panel; while the zone rows show, the Cadence tile on top
 *     reads "Away until …" and nothing else is added there.
 *     An "Away" button (beside the template button; in the strip while auto
 *     mode is off) opens a sheet: where it stands,
 *     the away times queued (removing one asks first) and "Add away time":
 *     start today or on a date, end after 1 day to 2 weeks or on a date.
 *     Whole days in Home Assistant's time zone. A queued away time shows as
 *     one line in the same place as the banner.
 *
 * Config:
 *   type: custom:station-cadence-view
 *   zones: { any card, normally the zone grid }     (required)
 *   entity: sensor.cadence_status                     (default)
 *   script: script.cadence_command                    (default)
 *   height: calc(100dvh - 262px)                      (area it fills; default)
 *   zones_title: Light Zones                          (default)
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
 *   wide, alternates as before; with auto off it shows Cadence and opens its sheet) and one
 *   square tile per action. Without `actions` the card looks as it always has.
 *
 * Data: sensor.cadence_status (Cadence app 0.5+). Commands go through
 * script.cadence_command, so every account can use them.
 * No outside downloads: built on Home Assistant's own Lit, like the sheets.
 * Added 13 Dec 2026. 1.1.0: calmer look (neutral surfaces, thin rail, chapter colour only on dots).
 * 1.2.0: Light Zones bar sits above the Cadence card.
 * 1.3.0: that top card alternates: Light Zones over Cadence, Cadence over the zones.
 * 1.3.1: timeline scrolls to the top of the current chapter, so its name stays readable.
 * 1.4.0: smaller header; template button beside "Today" (Cadence 0.8.1+) opens a sheet of
 *        templates, then a stacked sheet: Now, Fade over 2/5/10/20 min, From the next chapter,
 *        Keep music as is. Confirms by watching last_command on the status sensor.
 * 1.4.1: Turn off auto and Resume also wait for last_command and show Cadence's own answer.
 * 1.5.0: timeline shows music (Cadence 0.8.2+ timeline[].music): cover + playlist on the chapter
 *        that starts it, zone fade-ups under it, "plays on" on later chapters, "Music stops".
 * 1.5.1: the chapter running now asks the player itself: "is paused" / "is not playing" instead of
 *        "plays on" when the music is not playing, and no "plays on" on the chapters after it.
 * 1.5.2: the speaker named like the Spotify Connect device counts as well, because the Spotify
 *        entity can sit at idle while the speaker plays: then it says "Music plays on".
 * 1.5.3: a playlist Home Assistant refused to start (Cadence 0.8.3+ marks it failed) says
 *        "Did not start" with the reason on its chapter, and nothing "plays on" after it.
 * 1.6.0: optional `actions`: Light Zones / Cadence as a double-wide tile beside square action
 *        tiles (mushroom-style). A tile spins while its script runs.
 * 1.6.1: panel_gap / zones_gap: separate bottom space under the Cadence card and the zone list,
 *        so neither runs into a floating menu.
 * 1.7.0: zones_footer: a stamped status line (no card) under the open zone list. The bottom fade is gone.
 * 1.7.1: the footer scrolls with the zone list (its last item); a soft fade at the top of the list
 *        shows once it is scrolled, so a half-hidden zone row does not look chopped.
 * 1.8.0: Away mode: banner, start / schedule / end, queue (Cadence 0.9.0+).
 * 1.8.1: the robot icon in the Cadence panel opens the full Cadence sheet (cadence-card).
 * 1.8.2: Away no longer sits under the top row or takes a tile of its own: the Cadence tile names it while
 *   it is on, and the Away button in the Cadence panel opens the Away sheet.
 * 1.9.0: on a day that runs only when occupied, a line says where the building stands (in use, quiet and
 *   when the lights fade off, fading off, empty). A chapter running into one that waits on a condition
 *   "ends by" that one's latest start (Cadence 0.9.1+) instead of counting down to its earliest time.
 * 1.10.0: panel_only (the Cadence panel alone, nothing while auto mode is off) and readonly (no Turn off
 *   auto, Skip ahead, template or Away controls; Resume stays), for station-cadence-tablet.
 * 1.11.0: run only when occupied: a quiet margin under the running chapter. Once nobody is seen the "now"
 *   marker moves into it (countdown, fade-off, lights off) and goes back when someone is seen again.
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

  const VERSION = "1.11.0";
  const DEF = {
    entity: "sensor.cadence_status",
    script: "script.cadence_command",
    height: "calc(100dvh - 262px)",
    zonesTitle: "Light Zones",
  };
  const DEAD = ["unavailable", "unknown"];
  const PX_PER_MIN = 0.9;          // timeline scale; clamped per block below
  const BLOCK_MIN = 70, BLOCK_MAX = 210, BLOCK_CUR_MIN = 96;
  const RECENTRE_MS = 120000;     // re-centre on "now" after this long untouched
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
  const minOf = (iso) => {
    const m = String(iso || "").match(/T(\d{2}):(\d{2})/);
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const hhmmMin = (s) => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const minLabel = (hass, min) => (min == null ? "" : fmtHHMM(hass, `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`));
  const nowParts = (hass) => {
    try {
      const p = new Intl.DateTimeFormat("en-CA", {
        timeZone: tzOf(hass), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(new Date());
      const g = (t) => p.find((x) => x.type === t)?.value;
      return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") };
    } catch (e) {
      const d = new Date();
      return { date: d.toISOString().slice(0, 10), min: d.getHours() * 60 + d.getMinutes() };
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
    try { return new Date(t).toLocaleDateString(hass?.locale?.language || [], { ...(wd ? { weekday: wd } : {}), month: "short", day: "numeric", timeZone: "UTC" }); }
    catch (e) { return String(ymd).slice(0, 10); }
  };
  const dur = (min) => {
    if (min == null || min < 0) return "";
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60), r = min % 60;
    return r ? `${h} h ${r} min` : `${h} h`;
  };
  const friendly = (hass, eid) => hass?.states?.[eid]?.attributes?.friendly_name || eid;
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const len = (v) => (v == null || v === "" ? "0px" : typeof v === "number" ? `${v}px` : String(v));
  const tone = (c) => (!c ? "var(--primary-color)" : /^(#|rgb|hsl|var\()/.test(c) ? c : `var(--${c}-color)`);

  /* ---------- the model (same shape as cadence-card) ---------- */
  function norm(state, a) {
    const tl = (a.timeline || []).filter((r) => r && r.enabled !== false)
      .map((r, i) => ({ ...r, color: r.color || PALETTE[i % PALETTE.length], variants: r.variants || [] }));
    return {
      state, date: a.date, dry_run: !!a.dry_run,
      auto_active: !!a.auto_active, auto_reason: a.auto_reason || "", auto_override: a.auto_override || "none",
      auto_mode: a.auto_mode || "windows", auto_source: a.auto_source || null, auto_entity: a.auto_entity || null,
      auto_windows: a.auto_windows || [], template: a.template,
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
    };
  }
  const stateOf = (m) => (!m || !m.auto_active ? "off" : m.hold?.active ? "hold" : !m.chapter ? "idle" : "auto");
  const STATE_COLOR = { auto: "var(--cad-auto)", hold: "var(--cad-hold)", off: "var(--cad-off)", idle: "var(--cad-idle)" };
  const STATE_ICON = { auto: "mdi:robot-outline", hold: "mdi:hand-back-left-outline", off: "mdi:robot-off-outline", idle: "mdi:robot-confused-outline" };
  const KIND = {
    clock: ["mdi:clock-outline", "at a set time"], sun: ["mdi:weather-sunset", "with the sun"], motion: ["mdi:motion-sensor", "on motion"],
    asleep: ["mdi:sleep", "when the building is asleep"], sensor: ["mdi:radar", "on a sensor"],
  };

  /* Auto band for the day: [{a, b, kind: on | entity}] in minutes (cadence-card's rule) */
  function autoBand(m) {
    const full = [{ a: 0, b: 1440, kind: "on" }];
    if (m.auto_override === "on") return full;
    if (m.auto_override === "off") return [];
    if (m.auto_mode === "on") return full;
    if (m.auto_mode === "off") return [];
    if (m.auto_source === "always") return full;
    const wins = [];
    for (const w of m.auto_windows || []) {
      const s = hhmmMin(w.start), e = hhmmMin(w.end);
      if (s == null || e == null) continue;
      if (s < e) wins.push({ a: s, b: e, kind: "on" });
      else if (s === e) wins.push({ a: 0, b: 1440, kind: "on" });
      else { wins.push({ a: s, b: 1440, kind: "on" }); wins.push({ a: 0, b: e, kind: "on" }); }
    }
    if (m.auto_source === "entity") return m.auto_entity ? [{ a: 0, b: 1440, kind: "entity" }] : [];
    if (m.auto_source === "schedule" || !m.auto_entity) return wins;
    wins.sort((x, y) => x.a - y.a);
    const out = [];
    let t = 0;
    for (const w of wins) {
      if (w.a > t) out.push({ a: t, b: w.a, kind: "entity" });
      out.push(w);
      t = Math.max(t, w.b);
    }
    if (t < 1440) out.push({ a: t, b: 1440, kind: "entity" });
    return out;
  }
  function windowEdge(m, nowMin) {
    const band = autoBand(m).filter((x) => x.kind === "on").sort((x, y) => x.a - y.a);
    const inside = band.find((x) => x.a <= nowMin && nowMin < x.b);
    if (inside) {
      const end = inside.b === 1440 && band.some((x) => x.a === 0) ? band.find((x) => x.a === 0).b : inside.b;
      return { inside: true, at: end % 1440 };
    }
    const next = band.find((x) => x.a > nowMin) || band[0];
    return { inside: false, at: next ? next.a : null };
  }
  function reasonText(hass, m) {
    const r = m.auto_reason || "";
    const now = nowParts(hass).min;
    if (/^manual override: on/.test(r)) return "Turned on for today";
    if (/^manual override: off/.test(r)) return "Turned off for today";
    if (r === "day plan: auto on") return "On all day (day plan)";
    if (r === "day plan: auto off") return "Off today (day plan)";
    if (r === "always on") return "Always on";
    if (r === "schedule window") {
      const e = windowEdge(m, now);
      return e.inside && e.at && e.at !== now ? `In the schedule until ${minLabel(hass, e.at)}` : "In the schedule window";
    }
    if (r.startsWith("outside schedule")) {
      const e = windowEdge(m, now);
      const ent = m.auto_entity ? ` · ${friendly(hass, m.auto_entity)} off` : "";
      return (e.at != null && !e.inside ? `Outside the schedule · back at ${minLabel(hass, e.at)}` : "Outside the schedule") + ent;
    }
    const em = r.match(/^(\S+\.\S+) is (on|off)$/);
    if (em) return `${friendly(hass, em[1])} is ${em[2]}`;
    if (r === "no schedule or entity configured") return "No schedule or auto entity set up";
    return cap(r);
  }
  function holdText(hass, m) {
    if (m.hold?.until) return `Resumes at ${fmtT(hass, m.hold.until)}`;
    return m.next ? `Resumes when ${m.next.name} starts${m.next.at && !m.next.pending ? ` · ${fmtT(hass, m.next.at)}` : ""}` : "Resumes at the next chapter";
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
  /* Run only when occupied: the quiet margin under the running chapter, or null. `live`: "now" sits in it;
     `done`: percent of the quiet time, or of the fade-off, gone by. */
  function marginOf(hass, m) {
    const p = m?.presence, now = Date.now();
    if (!p || !p.state || p.sensor_down) return null;
    const pct = (a, b) => (b > a ? Math.round(Math.max(0, Math.min(1, (now - a) / (b - a))) * 100) : 100);
    const g = (state, done, text, icon = "mdi:timer-sand") => ({ state, done, text, icon, live: state !== "idle" });
    if (p.state !== "in_use") {
      const [icon, text] = presOf(hass, m), end = Date.parse(p.fade_ends_at);
      return g(p.state, p.state === "fading_off" && end ? pct(Date.parse(p.since), end) : 100, text, icon);
    }
    const T = +p.timeout_minutes || 0, off = Date.parse(p.off_at);
    if (!p.active && off) {
      const left = Math.ceil((off - now) / 60000);
      return g("quiet", T ? pct(off - T * 60000, off) : 0, `Quiet · lights fade off ${left >= 1 ? `in ${left} min` : "now"}`);
    }
    return g("idle", 0, T ? `Lights fade off after ${T} quiet min` : "Lights fade off when it goes quiet");
  }
  /* what the Away button says to a screen reader */
  function awayHint(hass, a) {
    if (a.active) return `${awayUntil(hass, a)} · ${awayLine(hass, a)}`;
    const q = awayNext(a);
    if (q) return awayFrom(hass, q);
    return a.configured ? "Off" : "Not set up";
  }
  const endAwayOpts = (a) => ({
    icon: "mdi:home-import-outline", tone: "var(--cad-away)",
    title: "End away mode now?",
    text: `The building goes back to its normal days${a.normal_template ? `: today is ${a.normal_template}` : ""}. Away times still to come stay in the list.`,
    go: "End away",
  });

  /* Today's chapters as blocks [{r, a, b, cur, past, from, end}].
     A chapter that waits on a condition (asleep, motion, a sensor) has no start yet. Once its earliest time
     (`from`) has passed it sits ahead of now: at its latest start when Cadence says one (0.9.1+), else just
     after now. The block before it gets `end` {by, min, name}: it ends by then, not at a set time. */
  function blocksOf(m, nowMin) {
    const late = (r) => { const t = minOf(r.latest); return t == null ? null : t + (String(r.latest).slice(0, 10) > m.date ? 1440 : 0); };
    const rows = m.timeline
      .map((r) => {
        const a = minOf(r.start || r.nominal);
        const waits = r.pending && nowMin != null && a != null && a <= nowMin;
        return { r, from: a, a: waits ? Math.min(1439, Math.max(nowMin + 1, late(r) ?? 0)) : a };
      })
      .filter((x) => x.a != null)
      .sort((x, y) => x.a - y.a);
    return rows
      .map((x, i) => {
        const nx = rows[i + 1];
        const b = nx ? nx.a : 1440;
        const cur = !!(m.chapter && m.chapter.id === x.r.id && minOf(m.chapter.start) === minOf(x.r.start));
        const past = !cur && nowMin != null && b <= nowMin && !x.r.pending;
        const end = nx?.r.pending ? { by: nx.r.latest || null, min: late(nx.r), name: nx.r.name } : null;
        return { ...x, b, cur, past, end };
      })
      .filter((x) => x.b > x.a);
  }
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
    const tl = hass?.states?.[eid]?.attributes?.timeline;
    const out = [];
    (Array.isArray(tl) ? tl : []).forEach((r) => (Array.isArray(r.music) ? r.music : []).forEach((a) => {
      if (!PLAY_KINDS.includes(a.kind)) return;
      [a.entity_id, speakerFor(hass, a)].forEach((id) => { if (id && !out.includes(id)) out.push(id); });
    }));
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
  const zoneName = (hass, eid) => String(friendly(hass, eid)).replace(/^bose\s*csp\s*/i, "").replace(/([a-z])([A-Z])/g, "$1 $2");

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
      --cad-auto: var(--success-color, #43a047);
      --cad-hold: var(--orange-color, #ff9800);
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
     with open the text is a button (the card: it opens the Away sheet) */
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
      <div class="ab-btns">
        ${a.state === "visit" ? html`
          <button class="ab-now" ?disabled=${!!o.busy} @click=${o.now}>
            ${o.spin === "now" ? html`<span class="spin"></span>` : html`<ha-icon icon="mdi:lightbulb-night-outline"></ha-icon>`}Away lights now
          </button>` : ""}
        <button class="ab-end" ?disabled=${!!o.busy} @click=${o.end}>${o.spin === "end" ? html`<span class="spin"></span>` : ""}End away</button>
      </div>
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
  /* "Turn off auto mode?" prompt (body-level)                          */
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
      const c = this.opts || {};
      return html`
        <div class="cf-scrim" @click=${() => this._answer(false)}></div>
        <div class="cf" role="alertdialog" aria-label=${c.title} style="--tone:${c.tone || "var(--danger)"}">
          <div class="cf-icon"><ha-icon .icon=${c.icon || "mdi:robot-off-outline"}></ha-icon></div>
          <div class="cf-title">${c.title}</div>
          <div class="cf-text">${c.text}</div>
          <div class="cf-btns">
            <button class="cf-cancel" @click=${() => this._answer(false)}>Cancel</button>
            <button class="cf-go" @click=${() => this._answer(true)}>${c.go || "OK"}</button>
          </div>
        </div>`;
    }
    static get styles() {
      return [hostVars, css`
        :host { position: fixed; inset: 0; z-index: 10001; display: block; }
        .cf-scrim { position: fixed; inset: 0; background: rgba(0,0,0,.45); animation: fade-in .18s ease; }
        .cf { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
          max-width: 440px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px 16px 16px;
          text-align: center; background: var(--bg); border-radius: 18px; box-shadow: 0 12px 36px rgba(0,0,0,.4);
          animation: cf-up .22s cubic-bezier(.25,1,.4,1); color: var(--primary-text-color); }
        .cf-icon { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: var(--tone); background: color-mix(in srgb, var(--tone) 15%, transparent); }
        .cf-icon ha-icon { --mdc-icon-size: 28px; }
        .cf-title { margin-top: 4px; font-size: 17px; font-weight: 600; }
        .cf-text { max-width: 360px; font-size: 13px; line-height: 1.45; color: var(--secondary-text-color); }
        .cf-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; margin-top: 8px; }
        .cf-btns button { border: none; border-radius: 12px; padding: 13px; font-weight: 600; cursor: pointer; }
        .cf-btns button:active { filter: brightness(.92); }
        .cf-cancel { background: var(--soft2); }
        .cf-go { background: var(--tone); color: #fff !important; }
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
  /* Template picker: a sheet of templates, then a stacked sheet asking  */
  /* how to switch (now / fade over N min / from the next chapter)       */
  /* ================================================================== */
  const FADES = [2, 5, 10, 20];
  class CadenceTemplates extends Base {
    static get properties() {
      return { _pick: { state: true }, _fade: { state: true }, _keepMusic: { state: true }, _busy: { state: true }, _err: { state: true }, _closing: { state: true }, _tick: { state: true } };
    }
    constructor() { super(); this._fade = 5; this._keepMusic = false; }
    connectedCallback() {
      super.connectedCallback();
      this._onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); this._pick ? this._back() : this._close(); } };
      window.addEventListener("keydown", this._onKey, true);
      this._iv = setInterval(() => { this._tick = (this._tick || 0) + 1; }, 1000); // follow the sensor while open
    }
    disconnectedCallback() {
      window.removeEventListener("keydown", this._onKey, true);
      clearInterval(this._iv);
      clearInterval(this._wait);
      super.disconnectedCallback();
    }
    get m() { return this.card?._model().m || null; }
    updated() {
      // stacked look: lift the list sheet so its top peeks out above the second sheet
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
      clearInterval(this._wait);
      setTimeout(() => this.remove(), 230);
    }
    _back() { if (this._busy) return; haptic("selection"); this._pick = null; this._err = null; }
    _choose(t) {
      haptic("selection");
      this._err = null;
      this._pick = t;
    }
    async _go(extra, which) {
      if (this._busy || !this._pick) return;
      const card = this.card, m = this.m;
      const before = m?.last_command?.at ? Date.parse(m.last_command.at) : 0;
      const data = { command: "template", template_id: this._pick.id, ...extra };
      if (this._keepMusic) data.music = "keep";
      if (m?.day_detached && !this._pick.auto) data.replace_own = true;
      this._busy = which;
      this._err = null;
      haptic("medium");
      try {
        await card._call(data);
      } catch (err) {
        this._busy = null;
        this._err = err?.message || "Could not reach Home Assistant";
        haptic("failure");
        return;
      }
      const t0 = Date.now();
      clearInterval(this._wait);
      this._wait = setInterval(() => {
        const lc = this.m?.last_command;
        const at = lc?.at ? Date.parse(lc.at) : 0;
        if (lc && lc.command === "template" && at > before) {
          clearInterval(this._wait);
          this._busy = null;
          if (lc.ok) { haptic("success"); card._toast(lc.message || "Template switched"); this._close(); }
          else { haptic("failure"); this._err = lc.message || "Cadence refused the switch"; }
        } else if (Date.now() - t0 > 6000) {
          clearInterval(this._wait);
          this._busy = null;
          this._err = "Cadence did not answer. Check the Cadence app is running.";
          haptic("failure");
        }
      }, 200);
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
      const reason = kind === "custom" ? "chosen for today" : kind === "rule" ? "set by a rule" : kind === "default" ? "default" : kind === "own" ? "today's own chapters" : "";
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet s1 ${pick ? "under" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-label="Today's template">
          <div class="grab"></div>
          <div class="sh-head">
            <div class="sh-title">Today's template</div>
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
                : "The current chapter re-applies from this template."}</div>
            </div>
            ${m.day_detached && !pick.auto ? html`<div class="warn"><ha-icon icon="mdi:alert-outline"></ha-icon>Today has its own chapters. Switching replaces them.</div>` : ""}
            <button class="opt now" ?disabled=${!!this._busy} @click=${() => this._go({ fade_minutes: 0 }, "now")}>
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
            </label>
            ${this._err ? html`<div class="err" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._err}</div>` : ""}
            <button class="cancel" ?disabled=${!!this._busy} @click=${() => this._back()}>Back</button>
          </div>` : ""}`;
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
        .check { --mdc-icon-size: 20px; color: var(--cad-auto); }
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
        .toggle input:checked + .sw { background: var(--cad-auto); }
        .toggle input:checked + .sw::after { transform: translateX(16px); }
        .toggle input:focus-visible + .sw { outline: 2px solid var(--primary-color); outline-offset: 2px; }
        .cancel { width: 100%; padding: 12px; border-radius: 12px; font-size: 14px; font-weight: 600; background: var(--soft2); }
        .cancel:active:not(:disabled) { filter: brightness(.95); }
        .spin { width: 18px; height: 18px; flex-shrink: 0; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent;
          animation: rot .8s linear infinite; opacity: .8; }
        @keyframes rot { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .sheet, .scrim, .scrim2 { animation: none; transition: none; } }
      `];
    }
  }
  if (!customElements.get("station-cadence-templates")) customElements.define("station-cadence-templates", CadenceTemplates);

  /* ================================================================== */
  /* Away mode (Cadence 0.9.0+): a sheet with where it stands and the    */
  /* away times queued, then a stacked sheet to add one (start, end,     */
  /* what will happen). Same chrome and same wait as the template sheet. */
  /* ================================================================== */
  const AWAY_LENGTHS = [[1, "1 day"], [2, "2 days"], [3, "3 days"], [7, "1 week"], [14, "2 weeks"]];
  class CadenceAway extends Base {
    static get properties() {
      return { _form: { state: true }, _start: { state: true }, _len: { state: true }, _end: { state: true }, _busy: { state: true }, _err: { state: true }, _msg: { state: true }, _closing: { state: true }, _tick: { state: true } };
    }
    constructor() { super(); this._start = ""; this._len = null; this._end = ""; }
    connectedCallback() {
      super.connectedCallback();
      // a prompt on top of the sheet answers Escape itself
      this._onKey = (e) => { if (e.key === "Escape" && !this._asking) { e.stopPropagation(); this._form ? this._back() : this._close(); } };
      window.addEventListener("keydown", this._onKey, true);
      this._iv = setInterval(() => { this._tick = (this._tick || 0) + 1; }, 1000); // follow the sensor while open
    }
    disconnectedCallback() {
      window.removeEventListener("keydown", this._onKey, true);
      clearInterval(this._iv);
      clearInterval(this._wait);
      super.disconnectedCallback();
    }
    get m() { return this.card?._model().m || null; }
    get a() { return awayOf(this.m); }
    willUpdate() { if (!this.a) this._close(); } // Cadence stopped, or it no longer publishes Away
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
      clearInterval(this._wait);
      setTimeout(() => this.remove(), 230);
    }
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
      const lc0 = this.m?.last_command;
      const before = lc0?.at ? Date.parse(lc0.at) : 0;
      this._busy = which;
      this._err = null;
      this._msg = null;
      haptic("medium");
      try {
        await card._call({ command: "away", ...data });
      } catch (err) {
        this._busy = null;
        this._err = err?.message || "Could not reach Home Assistant";
        haptic("failure");
        return;
      }
      const t0 = Date.now();
      clearInterval(this._wait);
      this._wait = setInterval(() => {
        const lc = this.m?.last_command;
        const at = lc?.at ? Date.parse(lc.at) : 0;
        if (lc && lc.command === "away" && at > before) {
          clearInterval(this._wait);
          this._busy = null;
          if (!lc.ok) { haptic("failure"); this._err = cap(lc.message) || "Cadence refused that"; return; }
          haptic("success");
          if (stay) { this._msg = cap(lc.message) || "Done"; this._form = false; this._start = ""; this._len = null; this._end = ""; }
          else { card._toast(cap(lc.message) || "Done"); this._close(); }
        } else if (Date.now() - t0 > 6000) {
          clearInterval(this._wait);
          this._busy = null;
          this._err = "Cadence did not answer. Check the Cadence app is running.";
          haptic("failure");
        }
      }, 200);
    }
    async _endAway() {
      const a = this.a;
      if (this._busy || !a) return;
      if (await this._ask(endAwayOpts(a))) this._go({ action: "end" }, "end");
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
        : today ? `Away from now until the end of ${r.end === r.today ? "today" : fmtDay(h, r.end, "long")}. Lights change once the building has been quiet${quiet}.`
        : `Away from the start of ${fmtDay(h, r.start, "long")} until the end of ${fmtDay(h, r.end, "long")}. If someone is in the building then, lights change once it has gone quiet.`;
      return html`
        <div class="scrim ${this._closing ? "out" : ""}" @click=${() => this._close()}></div>
        <div class="sheet s1 ${this._form ? "under" : ""} ${this._closing ? "out" : ""}" role="dialog" aria-label="Away mode">
          <div class="grab"></div>
          <div class="sh-head">
            <div class="sh-title">Away mode</div>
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
      // the template sheet's chrome (sheets, items, chips, options), plus what Away adds
      return [...CadenceTemplates.styles, awayBoxCss, css`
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
        .warn.ok ha-icon { color: var(--cad-auto); }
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
  /* The card                                                            */
  /* ================================================================== */
  class CadenceView extends Base {
    static get properties() {
      return { _config: { state: true }, _zopen: { state: true }, _tick: { state: true }, _toastMsg: { state: true }, _busy: { state: true } };
    }

    static getStubConfig() { return { zones: { type: "grid", columns: 1, square: false, cards: [] } }; }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Invalid configuration");
      const old = this._config;
      this._config = { ...config };
      this._lightIds = countEntities(config.zones || {});
      this._zoneInfo = zoneList(config.zones || {});
      this._motionIds = this._zoneInfo.map((z) => z.motion).filter(Boolean);
      this._actIds = (Array.isArray(config.actions) ? config.actions : []).map((a) => this._actScript(a)).filter(Boolean);
      if (!old || JSON.stringify(old.zones) !== JSON.stringify(config.zones)) this._buildZones();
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
      const ids = [this._eid(), this._config?.script || DEF.script, ...(this._lightIds || []), ...(this._motionIds || []), ...(this._actIds || []), ...musicPlayers(n, this._eid())];
      return ids.some((id) => o.states[id] !== n.states[id]) || o.themes !== n.themes || o.locale !== n.locale;
    }
    _eid() { return this._config?.entity || DEF.entity; }

    connectedCallback() {
      super.connectedCallback();
      this._t = setInterval(() => {
        this._tick = (this._tick || 0) + 1;
        if (Date.now() - (this._userAt || 0) > RECENTRE_MS) this._wantScroll = true;
      }, 30000);
      if (this._zonesEl && this._zonesEl.hass !== this._hass) this._zonesEl.hass = this._hass;
      this._wantScroll = true;
    }
    disconnectedCallback() {
      clearInterval(this._t);
      clearInterval(this._cw);
      clearTimeout(this._tt);
      clearTimeout(this._actT);
      this._tplSheet?.remove();
      this._awaySheet?.remove();
      super.disconnectedCallback();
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
    _model() {
      const st = this._hass?.states?.[this._eid()];
      if (!st || DEAD.includes(st.state)) return { m: null, missing: !st };
      if (st !== this._st) { this._st = st; this._m = norm(st.state, st.attributes || {}); }
      return { m: this._m };
    }

    willUpdate() {
      const { m } = this._model();
      const auto = !!m?.auto_active;
      // auto mode switched on: fold the zones away and show Cadence
      if (auto && this._wasAuto === false) { this._zopen = false; this._wantScroll = true; }
      this._wasAuto = auto;
      const chKey = m?.chapter ? `${m.chapter.id}@${m.chapter.start}` : "";
      if (chKey !== this._chKey) { this._chKey = chKey; this._wantScroll = true; }
    }

    updated() {
      if (!this._wantScroll || this._zopen) return;
      const tl = this.renderRoot?.querySelector(".tl");
      if (!tl) return;
      if (!tl.clientHeight) { if ((this._tries = (this._tries || 0) + 1) < 20) setTimeout(() => this.requestUpdate(), 150); return; }
      this._tries = 0;
      // bring the current chapter's own heading into view (not the now marker, which can sit far down a long chapter)
      const mark = tl.querySelector(".row.cur") || tl.querySelector(".nowline")?.parentElement || tl.querySelector(".row:not(.past)");
      this._wantScroll = false;
      if (!mark) return;
      const top = mark.getBoundingClientRect().top - tl.getBoundingClientRect().top + tl.scrollTop;
      this._prog = true;
      tl.scrollTo({ top: Math.max(0, top - 8), behavior: this._scrolledOnce && !this._config.panel_only ? "smooth" : "auto" });
      this._scrolledOnce = true;
      clearTimeout(this._progT);
      this._progT = setTimeout(() => { this._prog = false; }, 700);
    }

    /* ---------- actions ---------- */
    _toast(msg) {
      this._toastMsg = msg;
      clearTimeout(this._tt);
      this._tt = setTimeout(() => (this._toastMsg = null), 2600);
    }
    _call(data) {
      const h = this._hass;
      const script = this._config?.script || DEF.script;
      return h.states[script]
        ? h.callService("script", script.split(".")[1], data)
        : h.callWS({ type: "fire_event", event_type: "cadence_command", event_data: data });
    }
    _send(data, okMsg) {
      // Cadence 0.8.1+ answers every command on last_command: show its own words (errors included)
      const m0 = this._model().m;
      const confirmable = !!m0?.templates;
      const before = m0?.last_command?.at ? Date.parse(m0.last_command.at) : 0;
      const p = this._call(data);
      this._busy = true;
      return Promise.resolve(p).then(
        () => {
          if (!confirmable) { this._busy = false; haptic("success"); if (okMsg) this._toast(okMsg); return; }
          const t0 = Date.now();
          clearInterval(this._cw);
          this._cw = setInterval(() => {
            const lc = this._model().m?.last_command;
            const at = lc?.at ? Date.parse(lc.at) : 0;
            if (lc && lc.command === data.command && at > before) {
              clearInterval(this._cw);
              this._busy = false;
              haptic(lc.ok ? "success" : "failure");
              this._toast(lc.message || (lc.ok ? okMsg || "Done" : "Cadence refused that"));
            } else if (Date.now() - t0 > 6000) {
              clearInterval(this._cw);
              this._busy = false;
              haptic("failure");
              this._toast("Cadence did not answer");
            }
          }, 200);
        },
        (err) => { this._busy = false; haptic("failure"); console.warn("[station-cadence-view]", data, err); this._toast(err?.message || "Cadence did not answer"); }
      );
    }
    get _ro() { return !!this._config?.readonly; }
    async _autoOff(e) {
      e?.stopPropagation();
      if (this._busy || this._ro) return;
      const yes = await ask({
        icon: "mdi:robot-off-outline",
        title: "Turn auto mode off for today?",
        text: "Cadence stops changing lights and music until midnight. Everything stays as it is now; the light zones open up for hand control.",
        go: "Turn off",
      }, this);
      if (yes) this._send({ command: "auto", mode: "off" }, "Auto mode off for today");
    }
    _resume(e) {
      e?.stopPropagation();
      haptic("medium");
      this._send({ command: "resume" }, "Back on the schedule");
    }
    _openSheet(tab, e) {
      e?.stopPropagation();
      if (this._ro) return;
      haptic("light");
      if (typeof window.openCadenceSheet === "function") window.openCadenceSheet({ tab, from: this });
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
    _openTemplates(e) {
      e?.stopPropagation();
      if (this._tplSheet?.isConnected || this._ro) return;
      haptic("light");
      const el = document.createElement("station-cadence-templates");
      el.card = this;
      applyTheme(el, this);
      document.body.appendChild(el);
      this._tplSheet = el;
    }
    _openAway(e) {
      e?.stopPropagation();
      if (this._awaySheet?.isConnected || this._ro) return;
      haptic("light");
      const el = document.createElement("station-cadence-away");
      el.card = this;
      applyTheme(el, this);
      document.body.appendChild(el);
      this._awaySheet = el;
    }
    async _awayEnd(e) {
      e?.stopPropagation();
      const a = awayOf(this._model().m);
      if (this._busy || !a || this._ro) return;
      if (await ask(endAwayOpts(a), this)) this._send({ command: "away", action: "end" }, "Away ended");
    }
    _awayNow(e) {
      e?.stopPropagation();
      if (this._busy || this._ro) return;
      haptic("medium");
      this._send({ command: "away", action: "now" }, "Going to the away lights");
    }
    _onTlScroll() { if (!this._prog) this._userAt = Date.now(); }

    /* ---------- render ---------- */
    render() {
      if (!this._config || !this._hass) return html``;
      const c = this._config;
      const { m, missing } = this._model();
      const st = stateOf(m);
      const auto = st !== "off";
      const zopen = !auto || !!this._zopen;
      const tiles = Array.isArray(c.actions);
      const pg = len(c.panel_gap), zg = len(c.zones_gap);
      const zgap = !/^0(px)?$/.test(zg);
      const foot = !!c.zones_footer;
      const dark = !!this._hass.themes?.darkMode;
      const cls = `wrap ${auto ? "is-auto" : "is-off"} ${zopen ? "zopen" : ""} ${zgap ? "zgap" : ""} ${foot ? "has-foot" : ""} ${dark ? "dark" : ""}`;
      const toast = this._toastMsg ? html`<div class="toast" role="status">${this._toastMsg}</div>` : "";
      if (c.panel_only) return auto ? html`<div class="wrap is-auto" style="--h:${c.height || "100%"}"><div class="slot panel-slot">${this._panel(m, st)}</div>${toast}</div>` : html``;
      return html`
        <div class=${cls} style="--h:${c.height || DEF.height};--gap-panel:${pg};--gap-zones:${zg}">
          ${tiles ? this._tiles(m, st, zopen, missing) : auto ? this._switch(m, st, zopen) : html`<div class="slot strip-slot">${this._strip(m, st, missing)}</div>`}
          ${auto ? html`<div class="slot panel-slot" ?inert=${zopen}>${this._panel(m, st)}</div>` : ""}
          <div class="slot zones" ?inert=${!zopen} aria-hidden=${zopen ? "false" : "true"} @scroll=${(e) => this._onZScroll(e)}><div class="ztop" aria-hidden="true"></div>${this._zonesEl || ""}${foot ? this._foot() : ""}</div>
          ${toast}
        </div>`;
    }

    /* Away in the panel: the banner while a period runs, one line while one is queued, else nothing (the Away
       button beside the template is the way in). Both open the Away sheet. The top row only names it: the
       Cadence tile reads "Away until …" while a period runs. */
    _awayNote(m) {
      const a = awayOf(m);
      if (!a) return "";
      const open = this._ro ? null : (e) => this._openAway(e);
      if (a.active) return awayBox(this._hass, a, { busy: this._busy, end: (e) => this._awayEnd(e), now: (e) => this._awayNow(e), open });
      const q = awayNext(a);
      if (!q) return "";
      const txt = awayFrom(this._hass, q);
      return html`
        <button class="awayq" @click=${open} aria-label=${`${txt}. Open Away mode`}>
          <ha-icon icon=${AWAY_ICON}></ha-icon><span>${txt}</span><ha-icon class="aq-go" icon="mdi:chevron-right"></ha-icon>
        </button>`;
    }
    /* the Away button as a pill: beside the template button, and in the strip while auto mode is off */
    _awayPill(m, cls) {
      const a = awayOf(m);
      if (!a) return "";
      const on = a.active || !!awayNext(a);
      return html`
        <button class="${cls} ${on ? "on" : ""}" aria-label=${`Away mode: ${awayHint(this._hass, a)}. Open`}
          @click=${(e) => this._openAway(e)} @keydown=${(e) => e.stopPropagation()}>
          <ha-icon icon=${AWAY_ICON}></ha-icon><span>Away</span>
        </button>`;
    }

    /* one-line strip above the zones while auto mode is off (or Cadence is missing) */
    _strip(m, st, missing) {
      const color = m ? STATE_COLOR[st] : "var(--cad-off)";
      const icon = m ? STATE_ICON[st] : "mdi:robot-off-outline";
      let primary, secondary;
      if (!m) {
        primary = "Cadence";
        secondary = missing ? "Status sensor not found" : "Not running";
      } else if (st === "off") {
        primary = "Cadence · Auto off";
        secondary = reasonText(this._hass, m);
      }
      const tap = () => this._openSheet("now");
      return html`
        <ha-card class="strip" role="button" tabindex="0" style="--sc:${color}"
          aria-label=${`${primary}, ${secondary}. Open Cadence`}
          @click=${tap} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } }}>
          <div class="s-icon"><ha-icon .icon=${icon}></ha-icon>${m?.dry_run ? html`<span class="badge" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : ""}</div>
          <div class="s-text">
            <span class="s-name">${primary}</span>
            <span class="s-sub">${secondary}</span>
          </div>
          ${this._awayPill(m, "awaybtn")}
          <ha-icon class="s-go" icon="mdi:chevron-right"></ha-icon>
        </ha-card>`;
    }

    _panel(m, st) {
      const h = this._hass;
      const aw = awayOf(m)?.active;
      const now = nowParts(h);
      const nowMin = now.date === m.date ? now.min : null;
      const blocks = blocksOf(m, nowMin);
      const cur = blocks.find((x) => x.cur);
      const color = STATE_COLOR[st];
      const endMin = !cur ? null : cur.end ? cur.end.min : cur.b;   // no bar while the chapter has no known end
      const frac = endMin != null && nowMin != null ? Math.max(0, Math.min(1, (nowMin - cur.a) / Math.max(1, endMin - cur.a))) : null;
      const pres = presOf(h, m);
      const mg = cur ? marginOf(h, m) : null;
      const parked = !!mg?.live && nowMin != null;
      return html`
        <ha-card class="panel ${this._ro ? "ro" : ""}" style="--sc:${color}">
          <div class="hero">
            <div class="h-top">
              <button class="h-icon ${st}" aria-label="Open Cadence" @click=${(e) => this._openSheet("now", e)}><ha-icon .icon=${STATE_ICON[st]}></ha-icon></button>
              <div class="h-text">
                <span class="h-kicker">${st === "hold" ? "Auto mode · holding" : aw ? "Auto mode · away" : "Auto mode"}${m.dry_run ? html` <span class="dry" title="Cadence logs what it would do and leaves the building alone">Dry run</span>` : ""}</span>
                <span class="h-line">
                  <span class="h-name">${m.chapter ? m.chapter.name : "Nothing scheduled now"}</span>
                  ${m.variant && m.chapter ? html`<span class="h-var"><i class="dot" style="--c:${m.chapter.color || cur?.r.color || "var(--sc)"}"></i>${m.variant.label}</span>` : ""}
                </span>
              </div>
              <button class="offbtn" ?disabled=${this._busy} @click=${(e) => this._autoOff(e)} aria-label="Turn auto mode off for today">
                <ha-icon icon="mdi:power"></ha-icon><span>Turn off auto</span>
              </button>
            </div>
            ${cur && frac != null ? html`
              <div class="prog" style="--c:${cur.r.color}" aria-label=${`${cur.r.name}: ${Math.round(frac * 100)}% through`}>
                <span class="p-t">${minLabel(h, cur.a)}</span>
                <div class="p-bar"><div class="p-fill" style="width:${frac * 100}%"></div><div class="p-dot" style="left:${frac * 100}%"></div></div>
                <span class="p-t">${cur.end ? fmtT(h, cur.end.by) : minLabel(h, cur.b % 1440)}</span>
              </div>` : ""}
            ${pres ? html`<div class="pres pr-${m.presence.state}"><ha-icon .icon=${pres[0]}></ha-icon><span>${pres[1]}</span></div>` : ""}
            ${st === "hold" ? html`
              <div class="holdbox">
                <ha-icon icon="mdi:hand-back-left-outline"></ha-icon>
                <div class="hb-text"><b>Changed by hand</b><span>${holdText(h, m)}</span></div>
                <button class="resume" ?disabled=${this._busy} @click=${(e) => this._resume(e)}><ha-icon icon="mdi:play"></ha-icon>Resume</button>
              </div>` : ""}
            ${this._awayNote(m)}
          </div>
          <div class="tl-head">
            <div class="tl-left">
              <span class="tl-title">Today</span>
              ${m.templates?.length ? html`
                <button class="tpl" @click=${(e) => this._openTemplates(e)} aria-label=${`Today's template: ${m.template || "none"}. Change template`}>
                  <ha-icon icon="mdi:calendar-sync-outline"></ha-icon><span class="tpl-name">${m.template || "No template"}</span><ha-icon class="tpl-chev" icon="mdi:chevron-down"></ha-icon>
                </button>` : m.template ? html`<span class="tl-tpl">${m.template}</span>` : ""}
              ${this._awayPill(m, "tpl awy")}
            </div>
            <button class="skip" @click=${(e) => this._openSheet("today", e)}>Skip ahead<ha-icon icon="mdi:chevron-right"></ha-icon></button>
          </div>
          <div class="tl" @scroll=${() => this._onTlScroll()} role="list" aria-label="Today's chapters">
            ${m.carry_over?.until && nowMin != null && minOf(m.carry_over.until) > nowMin ? html`
              <div class="carry">← ${m.carry_over.name} from yesterday runs until ${fmtT(h, m.carry_over.until)}</div>` : ""}
            ${blocks.length ? ((plan) => blocks.map((x, i) => [this._block(m, x, nowMin, plan[i], parked), x.cur && mg ? this._margin(mg, parked ? nowMin : null) : ""]))(musicPlan(blocks, h, nowMin)) : html`<div class="empty">No chapters today${m.template ? "" : ": no template runs"}.</div>`}
            <div class="tl-end">Midnight</div>
          </div>
        </ha-card>`;
    }

    _music(mi) {
      if (!mi) return "";
      const h = this._hass;
      const zones = (mi.fades || []).map((a) => `${zoneName(h, a.entity_id)} ${Math.round(a.volume * 100)}%`).join(" · ");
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

    /* the quiet margin (marginOf); nowMin when "now" sits in it */
    _margin(g, nowMin) {
      const at = g.state === "empty" ? 50 : Math.max(18, Math.min(82, g.done));
      return html`
        <div class="row mg ${g.live ? "live" : ""}" role="listitem" style="--done:${g.done}%">
          ${nowMin != null ? html`
            <div class="nowline" style="top:${at}%" aria-label=${`Now, ${minLabel(this._hass, nowMin)}`}>
              <span class="n-t">${minLabel(this._hass, nowMin)}</span><span class="n-dot"></span>
            </div>` : ""}
          <div class="gutter"></div>
          <div class="rail"><span class="line"></span></div>
          <div class="blk"><span class="b-meta"><ha-icon .icon=${g.icon}></ha-icon>${g.text}</span></div>
        </div>`;
    }

    _block(m, x, nowMin, mi, parked) {
      const h = this._hass;
      const { r, a, b, cur, past, from, end } = x;
      const [kIcon, kText] = KIND[r.kind] || KIND.clock;
      const isNext = !cur && !past && m.next && m.next.id === r.id;
      const height = (cur ? 86 : past ? 46 : 60) + Math.min(36, (b - a) * 0.09);
      const sr = minOf(m.sunrise), ss = minOf(m.sunset);
      const suns = [[sr, "mdi:weather-sunset-up", "Sunrise"], [ss, "mdi:weather-sunset-down", "Sunset"]].filter(([t]) => t != null && t > a && t < b);
      const nowAt = nowMin != null && nowMin >= a && nowMin < b ? ((nowMin - a) / (b - a)) * 100 : null;
      const nowIn = parked ? null : nowAt;   // parked: "now" is in the quiet margin
      const done = past || (parked && cur) ? 100 : nowAt != null ? nowAt : 0;
      const moved = from !== a;   // waiting, its earliest time gone by
      const timeLbl = r.start ? fmtT(h, r.start) : moved ? (r.latest ? `~${fmtT(h, r.latest)}` : "any time") : `${r.pending ? "~" : ""}${minLabel(h, a)}`;
      const left = dur(b - (nowMin ?? a));
      let meta;
      if (cur) meta = `since ${minLabel(h, a)}${end ? (end.by ? ` · ends by ${fmtT(h, end.by)}` : ` · until ${end.name} starts`) : left ? ` · ${left} left` : ""}`;
      else if (past) meta = `until ${minLabel(h, b % 1440)}`;
      else if (r.pending) meta = `${kText} · ${!r.latest ? `from ${minLabel(h, from)}` : moved ? `by ${fmtT(h, r.latest)}` : `${minLabel(h, a)} to ${fmtT(h, r.latest)}`}`;
      else if (r.kind === "clock") meta = `${dur(b - a)}${r.fade >= 1 ? ` · ${Math.round(r.fade)} min fade` : ""}`;
      else meta = `${kText} · ${dur(b - a)}`;
      const forced = r.forced ? r.variants.find((v) => v.key === r.forced)?.label || r.forced : null;
      const vars = r.variants.length > 1 && !past ? r.variants : cur && m.variant ? [m.variant] : [];
      return html`
        <div class="row ${cur ? "cur" : ""} ${past ? "past" : ""} ${r.pending ? "wait" : ""}" role="listitem"
          style="--c:${r.color};--done:${done}%;min-height:${height}px">
          <div class="gutter">
            <span class="t">${timeLbl}</span>
          </div>
          <div class="rail"><span class="line"></span><span class="node"></span></div>
          <div class="blk">
            <div class="b-top">
              <span class="b-name">${r.name}</span>
              ${cur ? html`<span class="tag now">Now</span>` : isNext ? html`<span class="tag">Next</span>` : r.held_by ? html`<span class="tag">Held</span>` : ""}
            </div>
            <span class="b-meta"><ha-icon .icon=${kIcon}></ha-icon>${meta}</span>
            ${!past ? suns.map(([t, ic, l]) => html`<span class="b-meta sun"><ha-icon .icon=${ic}></ha-icon>${l} ${minLabel(h, t)}</span>`) : ""}
            ${this._music(mi)}
            ${vars.length ? html`
              <div class="vars">${vars.map((v) => {
                const on = (cur && m.variant?.key === v.key) || forced === v.label;
                return html`<span class="var ${on ? "on" : ""}">${v.label}</span>`;
              })}</div>` : ""}
          </div>
          ${nowIn != null ? html`
            <div class="nowline" style="top:${nowIn}%" aria-label=${`Now, ${minLabel(h, nowMin)}`}>
              <span class="n-t">${minLabel(h, nowMin)}</span><span class="n-dot"></span>
            </div>` : ""}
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
    /* names what is hidden: Light Zones while Cadence shows, Cadence while the zones show */
    _zoneTile(m, st, zopen, missing) {
      const h = this._hass;
      const { lit, lights, n } = this._lit();
      const zTitle = this._config.zones_title || DEF.zonesTitle;
      const zSub = n ? (lit ? `${lit} of ${n} lit${lights ? ` · ${lights} lights` : ""}` : "All zones off") : "Tap to show";
      const auto = !!m && st !== "off";
      let cName, cSub;
      if (!m) { cName = "Cadence"; cSub = missing ? "Status sensor not found" : "Not running"; }
      else if (st === "off") { cName = "Cadence · Auto off"; cSub = reasonText(h, m); }
      else {
        const aw = awayOf(m)?.active ? m.away : null;
        cName = m.chapter ? `${m.chapter.name}${m.variant ? ` · ${m.variant.label}` : ""}` : "Cadence";
        cSub = st === "hold" ? "Holding · changed by hand"
          : aw ? awayUntil(h, aw, false)
          : st === "idle" ? "Auto · nothing scheduled"
          : m.next?.at && !m.next.pending ? `Auto · until ${fmtT(h, m.next.at)}` : `Auto · ${reasonText(h, m)}`;
      }
      const color = m ? STATE_COLOR[st] : "var(--cad-off)";
      const icon = m ? STATE_ICON[st] : "mdi:robot-off-outline";
      const showCad = zopen;
      const tap = () => (auto ? this._setZones(!zopen) : this._openSheet("now"));
      const label = showCad ? (auto ? `Show Cadence: ${cName}, ${cSub}` : `${cName}, ${cSub}. Open Cadence`) : `Show ${zTitle}: ${zSub}`;
      return html`
        <ha-card class="tile wide ${showCad ? "flip" : ""}" role="button" tabindex="0" style="--sc:${color}" aria-label=${label}
          @click=${tap} @keydown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } }}>
          <div class="face zon" aria-hidden=${showCad ? "true" : "false"}>
            <div class="t-icon z ${lit ? "lit" : ""}"><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon><span class="t-badge"><ha-icon icon="mdi:chevron-down"></ha-icon></span></div>
            <span class="t-name">${zTitle}</span>
            <span class="t-sub ${lit ? "on" : ""}">${zSub}</span>
          </div>
          <div class="face cad" aria-hidden=${showCad ? "false" : "true"}>
            <div class="t-icon c"><ha-icon .icon=${icon}></ha-icon>${m?.dry_run ? html`<span class="t-badge dry" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : auto ? html`<span class="t-badge"><ha-icon icon="mdi:chevron-up"></ha-icon></span>` : ""}</div>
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
      const cPrimary = m.chapter ? `${m.chapter.name}${m.variant ? ` · ${m.variant.label}` : ""}` : "Cadence";
      const aw = awayOf(m)?.active ? m.away : null;
      const pres = m.presence && m.presence.state !== "in_use" ? presOf(h, m) : null;   // empty or fading off says more than what is next
      const cSub = st === "hold" ? "Holding · changed by hand" : aw ? `${awayUntil(h, aw)} · ${awayLine(h, aw)}` : pres ? pres[1]
        : st === "idle" ? "Auto · nothing scheduled now" : `Auto · ${nextShort(h, m) || reasonText(h, m)}`;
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
            <div class="s-icon"><ha-icon .icon=${STATE_ICON[st]}></ha-icon>${m.dry_run ? html`<span class="badge" title="Dry run"><ha-icon icon="mdi:test-tube"></ha-icon></span>` : ""}</div>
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
        .zopen .strip-slot { max-height: 90px; opacity: 1; margin-bottom: 0; }
        /* auto mode: the switch card on top, then whichever body is open */
        .is-auto > .switch { order: 0; }
        .is-auto > .zones { order: 1; }
        .is-auto > .panel-slot { order: 2; }
        .is-auto.zopen > .panel-slot { margin-top: -8px; }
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
        .awaybtn { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 7px 12px 7px 9px; border: none; border-radius: 999px;
          background: var(--soft2); font-size: 12.5px; font-weight: 500; cursor: pointer; transition: transform .1s; }
        .awaybtn ha-icon { --mdc-icon-size: 17px; color: var(--secondary-text-color); }
        .awaybtn:active { transform: scale(.95); }
        .awaybtn.on, .tpl.awy.on { color: var(--cad-away-text); background: color-mix(in srgb, var(--cad-away) 14%, transparent); }
        .awaybtn.on ha-icon, .tpl.awy.on ha-icon { color: var(--cad-away); }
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
        .ro .offbtn, .ro .skip, .ro .awy, .ro .ab-btns, .ro .tpl-chev, .ro .aq-go { display: none; }
        .ro .h-icon, .ro .tpl, .ro .awayq { pointer-events: none; }
        .hero { padding: 10px 12px 10px 14px; display: flex; flex-direction: column; gap: 8px; }
        .h-top { display: flex; align-items: center; gap: 10px; }
        .h-icon { width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          color: var(--sc); background: color-mix(in srgb, var(--sc) 14%, transparent); border: none; padding: 0; cursor: pointer; transition: transform .1s; }
        .h-icon:active { transform: scale(.92); }
        .h-icon ha-icon { --mdc-icon-size: 20px; }
        .h-text { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; }
        .h-kicker { font-size: 10.5px; font-weight: 600; letter-spacing: .5px; text-transform: uppercase; color: var(--sc); line-height: 14px; white-space: nowrap; }
        .dry { display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 6px; font-size: 9.5px; font-weight: 600; letter-spacing: .3px; line-height: 15px;
          vertical-align: 1px; color: var(--secondary-text-color); background: var(--soft2); }
        .h-line { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; max-width: 100%; }
        .h-name { min-width: 0; font-size: 16px; font-weight: 600; line-height: 21px; overflow: hidden;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
        .h-var { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 0 8px 0 7px; border-radius: 999px; font-size: 11.5px; font-weight: 500;
          line-height: 19px; color: var(--secondary-text-color); background: var(--soft); }
        .h-var .dot { width: 7px; height: 7px; }
        .offbtn { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 7px 12px 7px 9px; border: none; border-radius: 999px;
          background: var(--soft2); font-size: 12.5px; font-weight: 500; cursor: pointer; transition: transform .1s, background-color .15s, color .15s; }
        .offbtn ha-icon { --mdc-icon-size: 17px; color: var(--secondary-text-color); }
        .offbtn:active { transform: scale(.95); background: color-mix(in srgb, var(--danger) 16%, transparent); color: var(--danger); }
        .offbtn:disabled, .resume:disabled { opacity: .5; }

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
        .holdbox { display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 12px; border-radius: 14px; background: var(--soft); }
        .holdbox > ha-icon { color: var(--cad-hold); --mdc-icon-size: 22px; flex-shrink: 0; }
        .hb-text { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 12.5px; line-height: 17px; }
        .hb-text b { font-size: 13.5px; font-weight: 600; }
        .hb-text span { color: var(--secondary-text-color); }
        .resume { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; padding: 7px 13px 7px 9px; border: none; border-radius: 999px;
          background: var(--cad-hold); color: #fff !important; font-size: 12.5px; font-weight: 600; cursor: pointer; }
        .resume ha-icon { --mdc-icon-size: 17px; }
        .resume:active { filter: brightness(.92); }
        /* a queued away time: one line that opens the Away sheet */
        .awayq { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 6px 8px 12px; border: none; border-radius: 12px; background: var(--soft);
          font-size: 12.5px; line-height: 18px; text-align: left; cursor: pointer; }
        .awayq > span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .awayq ha-icon { --mdc-icon-size: 18px; flex-shrink: 0; color: var(--cad-away); }
        .awayq .aq-go { color: var(--secondary-text-color); }
        .awayq:active { filter: brightness(.94); }

        .tl-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px 6px 14px;
          border-top: 1px solid var(--divider-color, rgba(120,120,120,.2)); }
        .tl-left { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; }
        .tl-title { flex-shrink: 0; font-size: 12px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--secondary-text-color); }
        .tl-tpl { min-width: 0; font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tpl { display: inline-flex; align-items: center; gap: 5px; min-width: 0; max-width: 100%; padding: 4px 6px 4px 8px; border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(120,120,120,.3)); background: var(--bg); font-size: 12.5px; font-weight: 500; line-height: 16px;
          color: var(--primary-text-color); cursor: pointer; transition: background-color .15s, transform .1s; }
        .tpl:active { transform: scale(.97); background: var(--soft); }
        .tpl ha-icon { --mdc-icon-size: 15px; flex-shrink: 0; color: var(--secondary-text-color); }
        .tpl .tpl-chev { --mdc-icon-size: 16px; }
        .tpl-name { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        /* gives way to the template name: when both do not fit, its label wraps out of sight and the icon stays */
        .tpl.awy { flex: 0 1000 auto; min-width: 29px; height: 26px; padding: 4px 6px; flex-wrap: wrap; justify-content: center; align-content: flex-start; row-gap: 8px; overflow: hidden; }
        .tpl.awy.on { border-color: transparent; }
        .skip { display: inline-flex; align-items: center; gap: 0; flex-shrink: 0; padding: 6px 4px 6px 10px; border: none; border-radius: 999px; background: transparent;
          font-size: 12.5px; font-weight: 500; color: var(--secondary-text-color); cursor: pointer; }
        .skip ha-icon { --mdc-icon-size: 18px; }
        .skip:active { background: var(--soft2); }

        /* vertical timeline: thin rail, chapter dots, neutral rows */
        .tl { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 4px 12px 14px 0;
          -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 16px), transparent 100%); }
        .tl::-webkit-scrollbar { display: none; }
        .row { position: relative; display: grid; grid-template-columns: 60px 18px 1fr; }
        .gutter { position: relative; }
        .t { display: block; padding: 10px 4px 0 0; text-align: right; font-size: 11.5px; font-weight: 500; line-height: 14px;
          color: var(--secondary-text-color); font-variant-numeric: tabular-nums; white-space: nowrap; }
        .wait .t { font-style: italic; }
        .b-meta.sun ha-icon { color: var(--amber-color, #ffc107); opacity: 1; }
        .rail { position: relative; }
        .line { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; margin-left: -1px;
          background: linear-gradient(to bottom, var(--rail-done) 0 var(--done), var(--rail) var(--done) 100%); }
        .row:first-child .line { top: 15px; }
        .row:last-of-type .line { bottom: 0; }
        .node { position: absolute; left: 50%; top: 11px; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%;
          background: var(--c); box-shadow: 0 0 0 3px var(--bg); }
        .past .node { opacity: .45; }
        .wait .node { background: var(--bg); box-shadow: 0 0 0 3px var(--bg), inset 0 0 0 1.5px var(--c); }
        .cur .node { top: 10px; width: 11px; height: 11px; margin-left: -5.5px; }
        .blk { min-width: 0; display: flex; flex-direction: column; gap: 2px; margin: 2px 0 6px 4px; padding: 6px 10px 8px; border-radius: 14px; }
        .cur .blk { background: var(--soft); }
        .past .blk { opacity: .55; }
        .b-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .b-name { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 500; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .cur .b-name { font-weight: 600; }
        .tag { flex-shrink: 0; padding: 0 7px; border-radius: 999px; font-size: 10px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; line-height: 17px;
          color: var(--secondary-text-color); background: var(--soft2); }
        .tag.now { color: var(--sc); background: color-mix(in srgb, var(--sc) 14%, transparent); }
        .b-meta { display: flex; align-items: center; gap: 5px; font-size: 12px; line-height: 16px; color: var(--secondary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .b-meta ha-icon { --mdc-icon-size: 13px; flex-shrink: 0; opacity: .8; }
        .mus { display: flex; align-items: center; gap: 7px; min-width: 0; margin-top: 3px; font-size: 12.5px; line-height: 18px; }
        .mus .cover { width: 20px; height: 20px; flex-shrink: 0; border-radius: 4px; object-fit: cover; box-shadow: 0 0 0 1px var(--divider-color, rgba(120,120,120,.2)); }
        .mus .m-ic { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
        .m-text { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
        .m-text b { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .m-shuf { --mdc-icon-size: 14px; flex-shrink: 0; color: var(--secondary-text-color); }
        .b-meta.m-zones { white-space: normal; }
        .b-meta.m-on { font-style: italic; }
        .b-meta.m-fail { color: var(--error-color, #db4437); font-weight: 500; }
        .b-meta.m-fail ha-icon { opacity: 1; }
        .m-err { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; overflow-wrap: anywhere;
          font-size: 11.5px; line-height: 15px; color: var(--secondary-text-color); }
        .vars { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
        .var { padding: 0 8px; border-radius: 999px; font-size: 11px; line-height: 19px; color: var(--secondary-text-color);
          box-shadow: inset 0 0 0 1px var(--divider-color, rgba(120,120,120,.25)); }
        .var.on { color: var(--primary-text-color); font-weight: 500; background: var(--bg); box-shadow: inset 0 0 0 1px var(--divider-color, rgba(120,120,120,.25)), 0 1px 2px rgba(0,0,0,.06); }
        .nowline { position: absolute; left: 0; width: 78px; height: 0; pointer-events: none; z-index: 1; }
        .n-t { position: absolute; right: 22px; top: 0; transform: translateY(-50%); padding: 0 5px; border-radius: 5px;
          font-size: 10.5px; font-weight: 600; line-height: 16px; color: #fff; background: var(--sc); font-variant-numeric: tabular-nums; }
        .n-dot { position: absolute; left: 69px; top: 0; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%;
          background: var(--sc); box-shadow: 0 0 0 2.5px var(--bg); }
        /* the quiet margin */
        .row.mg { min-height: 26px; }
        .row.mg.live { min-height: 46px; }
        .mg .line { background: repeating-linear-gradient(to bottom, var(--rail) 0 3px, transparent 3px 7px); }
        .mg.live .line { background: linear-gradient(to bottom, var(--rail-done) 0 var(--done), transparent var(--done) 100%),
          repeating-linear-gradient(to bottom, var(--rail) 0 3px, transparent 3px 7px); }
        .mg .blk { justify-content: center; margin: 0 0 6px 4px; padding: 2px 10px; border-radius: 12px; }
        .mg.live .blk { box-shadow: inset 0 0 0 1px var(--rail); }
        .mg.live .b-meta { color: var(--primary-text-color); font-weight: 500; }
        .carry, .empty { padding: 6px 0 8px 82px; font-size: 12px; color: var(--secondary-text-color); }
        .tl-end { padding: 2px 0 0 82px; font-size: 11px; color: var(--secondary-text-color); opacity: .7; }

        .toast { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 3; max-width: calc(100% - 32px);
          padding: 10px 16px; border-radius: 12px; background: rgba(30,30,30,.92); color: #fff; font-size: 13px; white-space: nowrap;
          overflow: hidden; text-overflow: ellipsis; animation: fade-in .2s ease; pointer-events: none; }
      `];
    }
  }
  CadenceView.panelOnly = true;   // station-cadence-tablet asks before it borrows the panel
  if (!customElements.get("station-cadence-view")) customElements.define("station-cadence-view", CadenceView);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((x) => x.type === "station-cadence-view")) {
    window.customCards.push({ type: "station-cadence-view", name: "Cadence view + light zones", description: "Phone layout: Cadence auto mode timeline, folds the zone rows away while auto mode runs." });
  }

  console.info(`%c STATION-CADENCE-VIEW %c ${VERSION} `,
    "background:#43a047;color:#fff;border-radius:4px 0 0 4px;padding:2px 6px",
    "background:#555;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");
})();
