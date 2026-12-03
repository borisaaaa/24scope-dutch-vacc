// ==UserScript==
// @name         24Scope – Dutch vACC / TopSky style
// @namespace    https://24scope.zedruc.net/
// @version      0.34.28
// @description  Makes 24Scope look and behave like the Dutch vACC EuroScope profile: Dutch tag layout on top of 24Scope's own tag items, EuroScope-style hover and selection box, CLAM warning, observer preview, Dutch colour theme, dashed sector lines and EuroScope-style list windows.
// @author       boris020
// @homepageURL  https://github.com/borisaaaa/24scope-dutch-vacc
// @supportURL   https://github.com/borisaaaa/24scope-dutch-vacc/issues
// @updateURL    https://raw.githubusercontent.com/borisaaaa/24scope-dutch-vacc/main/24scope-topsky-tags.user.js
// @downloadURL  https://raw.githubusercontent.com/borisaaaa/24scope-dutch-vacc/main/24scope-topsky-tags.user.js
// @match        https://24scope.zedruc.net/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

// ---------- Changelog ----------
// The release notes and the "Latest changes" part of the README are taken from this block.
// Newest version first; one "// - ..." line per change.
//
// 0.34.28
// - After using the VATUK NODE script, the Dutch vACC theme is selected again (the radar no longer stays grey)
// 0.34.27
// - Runway choice after CA / VA: only the active arrival runways of the destination (station configuration, else ATIS)
// 0.34.26
// - CFL list: CA and VA are always there, not only for aircraft 24Scope considers to be on the approach
// 0.34.25
// - CFL / ASP / AHDG / ARC / XFL lists as in EuroScope: narrow, callsign with the list name under it, CA and VA instead of ILS (the tag shows CA / VA)
// 0.34.24
// - Own font: airborne tags get softer edges than ground tags (customFontCrispAir 0.2, customFontCrisp 0.5 for the ground)
// 0.34.23
// - Own font on the radar: narrower by taking space out between the letters instead of squeezing them, so they keep their shape (customFontWidth 0.85)
// 0.34.22
// - Own font on the radar: edges in between soft and hard by default (customFontCrisp 0.5, 1 = hard pixels)
// 0.34.21
// - Own font on the radar: hard pixel edges like EuroScope (setting customFontCrisp)
// 0.34.20
// - Own font on the radar: drawn narrower (customFontWidth 0.8) and on whole pixels, closer to EuroScope
// 0.34.19
// - Ground tag text 1.15 times the tag font size (was 1.25)
// 0.34.18
// - Observer: a left-click on a callsign no longer switches the preview; use the aircraft menu (right-click, Assume / Release) or the A / Tab key
// 0.34.17
// - Bigger text for tags on the ground (setting groundTagFontScale, 1.25 times the tag font size)
// 0.34.16
// - Own font: drag a .ttf / .otf file onto the 24Scope page to use it for the tags, lists and menus (kept in your browser only)
// 0.34.15
// - Departure List: the STATUS drop-down no longer offers ALU, and its empty choice is named NSTS
// 0.34.14
// - The README (version, settings table and latest changes) is now updated automatically with every release
// 0.34.13
// - The ground status list shows NSTS, STUP, PUSH, TAXI and DEPA; ALU is left out
// 0.34.12
// - First public release
// ---------- End changelog ----------

(function () {
  'use strict';

  // Which script this is. The same source builds two scripts: 'dutch' (Dutch vACC) and 'vatuk' (VATSIM UK NODE).
  const EDITION = 'dutch';
  const LOG = EDITION === 'vatuk' ? '[VATUK NODE]' : '[Dutch tags]';
  // Only one of the two scripts may run (both rebuild the page); the first one wins.
  if (window.__24scopeStyleScript) { console.warn(LOG + ' not started: the ' + window.__24scopeStyleScript + ' script already runs. Turn one of them off in Tampermonkey.'); return; }
  window.__24scopeStyleScript = EDITION === 'vatuk' ? 'VATUK NODE' : 'Dutch vACC';

  // ---------- Settings ----------
  const SETTINGS = {
    tagStyle: EDITION,            // the tag layout: 'dutch' (Dutch vACC EuroScope), 'vatuk' (VATSIM UK NODE) or null (24Scope's own layout)
    // VATUK NODE style (tagStyle 'vatuk'): colours of the tags, the radar symbol, the history trail and the vSMR-style ground tags.
    vatuk: {
      assumed: '#8CE0B1',         // tags you have assumed
      inAirspace: '#D2C6A8',      // tags inside your airspace that you have not assumed
      other: '#9A9A9A',           // tags outside your airspace
      level: '#E5A060',           // cleared level (or the requested level while none is cleared)
      hoverBox: '#00007D',        // dark blue box behind the tag under the cursor
      blipAssumed: '#8CE0B1',     // filled position symbol of an aircraft you have assumed
      blip: '#FFFFFF',            // filled position symbol of the other aircraft
      trail: '#E8A300',           // history trail (short diagonal strokes)
      speedInTens: true,          // ground speed as G25 (tens of knots) instead of G250
      groundDepBg: '#2832C8',     // vSMR: departures on the ground, white text on blue
      groundArrBg: '#AA3232',     // vSMR: arrivals on the ground, white text on red
      groundText: '#FFFFFF',
      groundIcon: '#FFF249',      // vSMR: yellow aircraft icons on the ground (turn on 'aircraft icons' in 24Scope's radar settings)
      sectorLines: '#5A5A5A',     // dashed sector lines
    },
    assumedColor: '#ACE8C0',      // tags you have assumed (inside your FIR); null keeps the 24Scope colour
    unassumedInFirColor: '#FFFFFF', // tags inside your FIR that you have not assumed; outside your FIR keeps the 24Scope green
    sectorItemColor: '#E8E8E8',   // white next-sector / frequency item on line 1
    selectedBox: true,            // EuroScope style: a thin box (in the tag colour) around the tag of the SELECTED aircraft; a hovered tag gets no box and no grey background
    hoverBlipColor: '#FFFFFF',    // the position symbol and history dots of the tag under the cursor light up in this colour; null = no change
    hoverLingerMs: 600,           // the hovered (detailed) tag stays this long after the cursor leaves it
    sectorLines: { color: '#4D6948', dash: [6, 5] }, // dashed sector lines; null keeps the 24Scope white lines
    transitionAltFt: 3000,        // a cleared level below this shows as an altitude (A015) instead of a flight level (015)
    clam: false,                  // CLAM (cleared-level) warning in the tag; set true to turn it on
    clamColor: '#F2E04A',         // yellow CLAM warning
    clamThresholdFt: 300,         // CLAM when this far from the cleared level and not moving towards it
    customFont: true,             // drag a font file (.ttf / .otf) onto the 24Scope page to use it for the tags, lists and menus; it is kept in this browser only. Drag another one to replace it; false = 24Scope's own font
    customFontWidth: 0.85,        // radar text in your own font takes this much of its normal width, closer to EuroScope (1 = as the font is). The letters keep their shape; only the space between them shrinks
    customFontSharp: true,        // radar text in your own font is put on whole pixels, which makes it sharper
    customFontCrisp: 0.5,         // edges of GROUND tag text in your own font: 0 = soft (browser), 1 = hard pixels like EuroScope, in between = sharper but smooth
    customFontCrispAir: 0.2,      // the same for AIRBORNE tags and other radar text (smaller text looks blocky sooner, so softer by default)
    customFontCrispLevel: 0.42,   // the middle of the edge: how much of a pixel the letter must cover to count as letter (lower = bolder letters)
    installTheme: true,           // add this script's colour theme ("Dutch vACC" or "VATUK NODE") to 24Scope's theme list
    selectThemeOnce: true,        // switch to that theme the first time (you can change it again in 24Scope)
    euroscopeWindows: true,       // EuroScope-style list windows, and the tag lists / menus in the TopSky colours
    callsignMenuRightClickOnly: true, // the aircraft menu opens with a RIGHT click on the callsign only; a left-click does nothing, so double-clicking a ground callsign just expands the tag
    callsignMenuMore: true,       // aircraft menu (right-click the callsign) as in EuroScope: the main actions, then a "More" row that opens the rest when you hover it
    // Items of the aircraft menu that go under "More" (24Scope's own labels); everything else stays on top.
    callsignMenuMoreItems: ['STAR', 'XFL', 'ARC', 'Status', 'Stand', 'Runway', 'SID', 'Scratchpad', 'Flight plan'],
    // Shorter EuroScope names for some items (24Scope label -> shown label).
    callsignMenuLabels: { 'Scratchpad': 'RMK', 'Flight plan': 'FPL', 'Mark': 'Highlight', 'Unmark': 'Highlight' },
    remarkDot: true,              // show a remark with a leading dot (.B35) instead of 24Scope's slash (/B35), in the tags and in the lists
    tagPlaceholders: false,       // false: the empty XFL / ARC / STAR / RMK items are NOT shown in the hovered tag (set them from the aircraft menu, under More); true: show them in the tag as 24Scope does
    euroscopeValueLists: true,    // CFL / ASP / AHDG / ARC / XFL lists as in EuroScope: narrow, callsign and list name on top, CA / VA instead of ILS at the bottom
    valueListWidth: 80,           // width of those lists in pixels (24Scope: 130)
    popupRows: 15,                // rows in 24Scope's tag lists and menus before they scroll (24Scope: 9)
    groundTagFontScale: 1.15,     // text of tags on the ground this many times the 24Scope tag font size (Interface > tag font size); 1 = the same size as in the air
    groundTags: true,             // EuroScope EHAM-style ground tags: callsign only, double-click the callsign to expand (see buildGround)
    groundDepColor: '#51A8FF',    // departures on the ground: blue callsign
    groundArrColor: '#F2D35E',    // arrivals on the ground: yellow callsign
    groundTextColor: '#FFFFFF',   // rest of a ground tag
    // Names shown for 24Scope's ground statuses (the value sent to other controllers stays 24Scope's own).
    groundStatusLabels: { SU: 'STUP', PB: 'PUSH', TX: 'TAXI', DEP: 'DEPA' },
    groundStatusNone: 'NSTS',     // name of the "no status" choice in the STS list (24Scope: Clear)
    groundStatusHidden: ['ALU'],  // 24Scope statuses left out of the lists (still shown when an aircraft already has one)
    groundIconColor: '#FFFFFF',   // aircraft icons on the ground (turn on 'aircraft icons' in 24Scope's radar settings)
    ctlColor: '#35D07F',          // green CTL (cleared to land) in the tag
    lndColor: '#8A968F',          // grey LND item in the hovered tag; click it to clear the aircraft to land
    // Heading line (double-click on a blip) in color, QDM / measuring line (double-click on the map) in qdmColor.
    // Crosshair = TopSky-style black plus with a thin white rim and slightly rounded tips.
    headingTool: {
      color: '#FFFFFF', qdmColor: '#FFFF00',
      crossArm: 11,             // half-length of each arm
      crossWidth: 2.5,          // thickness of the black plus
      crossBorder: 1.5,        // white rim on each side
      crossColor: '#000000', crossBorderColor: '#FFFFFF',
    },
    headingHold: true,            // hold the left mouse button on the AHDG field: on a heading the extended heading line, otherwise 24Scope's own route display (the one Ctrl shows)
    headingHoldColor: null,       // colour of that line; null = the same green as the radar track lines
    headingHoldAssignedWidth: 1.5, // thickness of the solid assigned-heading (AHDG) line
    headingHoldTolerance: 5,      // degrees: hide the dashed flown-heading line once it is this close to the assigned heading
    valueListRightClickOnly: true, // the CFL / ASP / AHD / ARC / XFL lists open with the RIGHT mouse button only; a left-click on those items does nothing (dragging the heading for a vector still works)
    previewAssume: true,          // observer-only VISUAL preview: right-click the callsign and pick Assume (or hover the tag and press A / Tab) to show its tag as assumed, and Release to undo. Sends nothing to the server.
    observerMenus: true,          // show the right-click aircraft menu (assume / vector / direct-to ...) even as observer; its Assume drives the preview, nothing is sent to the server.
    keybinds: true,               // keyboard shortcuts while the cursor is over a tag
    keyAssume: ['a', 'tab'],      // hover a tag + press to toggle preview-assume (mint / white)
    keyFlightplan: ['f'],         // hover a tag + press to open its flightplan window (experimental)
  };

  const VATUK = SETTINGS.tagStyle === 'vatuk';
  const V = SETTINGS.vatuk || {};
  if (VATUK) {
    SETTINGS.groundIconColor = V.groundIcon || SETTINGS.groundIconColor;
    if (SETTINGS.sectorLines && V.sectorLines) SETTINGS.sectorLines = { ...SETTINGS.sectorLines, color: V.sectorLines };
  }

  // Local-only set of playernames shown as "assumed" for the preview. Never leaves the browser.
  window.__previewAssume = SETTINGS.previewAssume;
  window.__demoAssumed = window.__demoAssumed || new Set();
  const isPreviewAssumed = (a) => window.__previewAssume && window.__demoAssumed.has(a.playername);

  // The aircraft whose AHDG field is being held, when it is NOT on an assigned heading: 24Scope then draws its route.
  window.__hdgRoute = () => { const a = window.__hdgHold; return a && !(a.controllerData && a.controllerData.assignedHeading > 0) ? a : null; };
  window.__stsLabels = SETTINGS.groundStatusLabels || {};
  // True for an aircraft the observer has preview-assumed. Never true for a station that can really assume.
  window.__pv = (ac) => !!(window.__previewAssume && ac && ac.tag && !(ac.tag.canAssume && ac.tag.canAssume()) && window.__demoAssumed.has(ac.playername));

  const DUTCH_THEME_NAME = 'Dutch vACC';
  const DUTCH_THEME = {
    radar: {
      backgroundColor: '#071010',
      primaryColor: '#7DCB7D',
      secondaryColor: '#2C5A36',
      departureTagColor: '#51A8FF',
      arrivalTagColor: '#F2D35E',
      islandFillColor: '#0C1715',
    },
    ui: {
      primaryColor: '#0B4136',
      secondaryColor: '#0A1615',
      textPrimary: '#D8DDD8',
      textSecondary: '#8A968F',
    },
  };

  const VATUK_THEME_NAME = 'VATUK NODE';
  const VATUK_THEME = {
    radar: {
      backgroundColor: '#1C1C1C',
      primaryColor: '#9A9A9A',
      secondaryColor: '#3A3A3A',
      departureTagColor: '#FFFFFF',
      arrivalTagColor: '#FFFFFF',
      islandFillColor: '#242424',
    },
    ui: {
      primaryColor: '#495055',
      secondaryColor: '#2B2F33',
      textPrimary: '#E6E6E6',
      textSecondary: '#9AA0A6',
    },
  };

  // VATUK NODE: the value lists and menus in the NODE grey with the blue selection bar.
  const VATUK_CSS = `
    .window { border-color: #7A8288 !important; }
    .window .title-bar, .toolbar-wrapper { background: #495055 !important; }
    .window .title-bar .title { color: #E6E6E6 !important; }
    .window .content { background: #1C1C1C !important; }
    .tag-popup { background: #495055 !important; border: 1px solid #7A8288 !important; color: #E6E6E6 !important; }
    .tag-popup .title { background: #495055 !important; color: ${V.assumed || '#8CE0B1'} !important; }
    .tag-popup .item, .tag-popup .arrow, .tag-popup .empty { background: #495055 !important; color: #E6E6E6 !important;
      border-top: 1px solid #5E666C !important; }
    .tag-popup .item.current, .tag-popup .item[data-es-on],
    .tag-popup .item:hover, .tag-popup .item.active, .tag-popup .arrow:hover { background: #3D7994 !important; color: #FFFFFF !important; }
    .tag-popup[data-es-values] > .es-vlabel { color: #E6E6E6; border-top-color: #5E666C; }
    .tag-popup input { background: #2B2F33 !important; border: 1px solid #7A8288 !important; }
  `;

  const EUROSCOPE_CSS = `
    .window { border: 1px solid #0B4136 !important; border-radius: 0 !important; box-shadow: none !important; }
    .window .title-bar { min-height: 0 !important; height: 14px !important; padding: 0 3px !important;
      background: #0B4136 !important; border-radius: 0 !important; }
    .window .title-bar .title { font-size: 9px !important; line-height: 14px !important; text-align: center !important;
      flex: 1 1 auto !important; color: #CFE3DD !important; font-weight: normal !important; }
    .window .window-button-row { transform: scale(0.75); transform-origin: right center; }
    .window .content { background: #071010 !important; }
    .window .content table th, .window .content table thead td {
      color: #B8C2BD !important; font-weight: normal !important; background: transparent !important; }
    .toolbar-wrapper { background: #0B4136 !important; }

    /* Own font (see setupFont): lists, windows, menus and the toolbar. */
    html[data-es-font] .window, html[data-es-font] .window *, html[data-es-font] .tag-popup, html[data-es-font] .tag-popup *,
    html[data-es-font] .toolbar-wrapper, html[data-es-font] .toolbar-wrapper * {
      font-family: "DutchVaccFont", "JetBrains Mono", monospace !important; }

    /* A remark in a list: the leading slash is pushed out of sight and a dot is painted in its place. */
    input[data-es-rmkdot] { text-indent: -1ch !important; padding-left: calc(1ch + 2px) !important;
      background-image: radial-gradient(circle at calc(0.5ch + 2px) calc(50% + 0.32em), currentColor 0.09em, transparent 0.12em) !important;
      background-repeat: no-repeat !important; }

    /* 24Scope's own tag lists and menus (CFL / ASP / AHD / ARC / XFL / aircraft menu) in the TopSky colours:
       grey panel, green callsign title, centred items with a thin line between them, light bar on the item
       under the cursor and on the current value. */
    .tag-popup { background: #4A5157 !important; border: 1px solid #9AA1A7 !important; color: #DADDE0 !important;
      box-shadow: none !important; padding: 1px !important; }
    .tag-popup .title { background: #4A5157 !important; color: #3FA73F !important; justify-content: center !important;
      padding: 0 !important; border-bottom: 0 !important; }
    .tag-popup .title .close { display: none !important; }
    .tag-popup .item, .tag-popup .arrow, .tag-popup .empty { background: #4A5157 !important; color: #DADDE0 !important;
      border: 0 !important; border-top: 1px solid #848C92 !important; justify-content: center !important;
      text-align: center !important; gap: 6px; }
    .tag-popup .item.current, .tag-popup .item[data-es-on] { background: #C9CDD0 !important; color: #1B1E20 !important; }
    .tag-popup .item:hover, .tag-popup .item.active, .tag-popup .arrow:hover { background: #C9CDD0 !important; color: #1B1E20 !important; }
    .tag-popup .item[data-es-hide], [data-es-hide] { display: none !important; }
    .tag-popup input { background: #2E3337 !important; border: 1px solid #848C92 !important; color: #FFF !important; }

    /* Value lists as in EuroScope: callsign, list name, ▲, values, ▼, then CA / VA / Clear, then the input. */
    .tag-popup[data-es-values] > .title { order: 0; }
    .tag-popup[data-es-values] > .es-vlabel { order: 1; flex: 0 0 auto; height: 18px; line-height: 16px; text-align: center;
      color: #DADDE0; border-top: 1px solid #848C92; }
    .tag-popup[data-es-values] > .arrow[data-es-up] { order: 2; }
    .tag-popup[data-es-values] > .item:not(.pinned) { order: 3; }
    .tag-popup[data-es-values] > .arrow[data-es-down] { order: 4; }
    .tag-popup[data-es-values] > .pinned { order: 5; }
    .tag-popup[data-es-values] > input { order: 6; }
    .tag-popup[data-es-values] .item { padding: 0 2px !important; }

    /* Aircraft menu: the main actions, then a "More" row; the rest appears when you hover (or click) More. */
    .tag-popup[data-es-menu] .item { order: 1; }
    .tag-popup[data-es-menu] .es-more { order: 2; cursor: pointer; position: relative; flex: 0 0 auto; height: 18px;
      line-height: 16px; padding: 0 4px; display: flex; font-family: inherit; font-size: 12px; }
    .tag-popup[data-es-menu] .es-more .es-more-arrow { position: absolute; left: 5px; top: 0; font-size: 8px; }
    .tag-popup[data-es-menu] .item[data-es-more] { order: 3; display: none !important; }
    .tag-popup[data-es-menu][data-es-open] .item[data-es-more] { display: flex !important; }
  `;

  // ---------- Shared helpers ----------
  const pad = (n, len) => String(Math.max(0, Math.round(n))).padStart(len, '0');

  // Level as shown in the Dutch tags: an altitude (A015) below the transition level, a flight level (065) above.
  function levelText(feet) {
    return (feet < SETTINGS.transitionAltFt ? 'A' : '') + pad(feet / 100, 3);
  }

  function clam(a) {
    const cfl = a.controllerData && a.controllerData.assignedAltitude;
    if (!(cfl > 0)) return false;
    if (a.controllerData.clearedToLand) return false;   // cleared to land: descending below the CFL is expected
    const diff = cfl - a.altitude;
    if (Math.abs(diff) <= SETTINGS.clamThresholdFt) return false;
    const vs = a.verticalSpeed || 0;
    return vs === 0 || Math.sign(vs) !== Math.sign(diff);
  }

  // 24Scope builds its own tag as { indicators: [field], rows: [[field]] }. The Dutch layouts below
  // re-arrange those SAME field objects (same ids), so every 24Scope click / scroll / drag action and
  // every new field keeps working; only the place, the text format and the colours change.
  function nativeMap(native) {
    const map = new Map();
    for (const row of native.rows || []) for (const f of row) if (f && f.id && !map.has(f.id)) map.set(f.id, f);
    return map;
  }
  const shown = (f) => !!(f && f.text !== '' && f.text != null);
  // 24Scope starts every remark with a slash; the tags show a dot instead, as in EuroScope (.B35).
  // Display only: the remark itself, and what other controllers see, is unchanged.
  const dotRemark = (f) => (f && SETTINGS.remarkDot && /^[\/\\]/.test(String(f.text))) ? { ...f, text: '.' + String(f.text).slice(1) } : f;
  const callsignOf = (a) => (a.flightplan && a.flightplan.callsign) || a.ingameCallsign || '[' + a.playername + ']';
  const typeOf = (a, h) => (h && h.types && h.types.get(a.aircraftType)) || a.aircraftType || '';

  // ---------- Dutch vACC tag layout ----------
  //  The tag always has the same four lines, so it does not jump when you hover it (as in EuroScope):
  //    KLM52L                callsign
  //    058↓ 340              level + trend, cleared level (CFL when none, ILS when cleared for the approach)
  //    B738 H290             type, assigned heading / direct-to fix / destination (AHDG when none)
  //    302                   ground speed
  //  Hovering only ADDS items, to the right of those lines and one line of indicators above:
  //    SQ1234 CA                         24Scope indicators (squawk, warnings)
  //    KLM52L 119.230                    + next sector / frequency
  //    B738 H290 EHAM                    + destination, future 24Scope items
  //    302 ASP LND                       + assigned speed, cleared to land
  //  Items that are filled in (S250, X240, R15, CTL, a handoff sector, a STAR, a remark) stay visible.
  //  The empty XFL / ARC / STAR / RMK items are not in the tag: set them from the aircraft menu (More).
  const lastHover = new Map();   // playername -> time the tag was last hovered (for hoverLingerMs)

  function buildAir(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {}, fp = a.flightplan;
    const f = nativeMap(native);
    const used = new Set();
    const take = (id) => { used.add(id); return f.get(id); };
    const expanded = !!tag.expanded;
    const mine = !!(tag.isAssumedByMe && tag.isAssumedByMe());
    // Detailed = under the cursor, or left less than hoverLingerMs ago.
    const now = Date.now();
    if (expanded) lastHover.set(a.playername, now);
    const detail = expanded || now - (lastHover.get(a.playername) || 0) < (SETTINGS.hoverLingerMs || 0);

    const indicators = (native.indicators || []).filter((x) => x.id !== 'cleared_to_land');
    // CLAM only for aircraft you have assumed (other controllers' cleared levels are not your business).
    if (SETTINGS.clam && mine && clam(a)) indicators.push({ id: 'warnings', text: 'CLAM', color: SETTINGS.clamColor });

    // Line 1: callsign; the next sector (short) or the frequency while a handoff is blinking.
    const row1 = [take('callsign') || { id: 'callsign', text: callsignOf(a) }];
    const sec = take('next_sector_indicator');
    if (shown(sec)) {
      if (sec.dim) { if (detail) row1.push(sec); }
      else if (detail || mine || sec.color || sec.blink) {
        const parts = String(sec.text).trim().split(/\s+/);
        row1.push({ ...sec, text: sec.blink && parts[1] ? parts[1] : parts[0], color: sec.color || SETTINGS.sectorItemColor });
      }
    }

    // Line 2: level + trend, cleared level, then exit level and rate.
    const vs = a.verticalSpeed || 0;
    used.add('vertical_speed');   // shown as the arrow behind the level
    const row2 = [{ ...(take('altitude') || { id: 'altitude' }), text: levelText(a.altitude) + (vs > 0 ? '↑' : vs < 0 ? '↓' : ' ') }];
    const cfl = take('cleared_altitude');
    if (cd.clearedForIls && shown(cfl) && !cfl.dim) {
      // Cleared for the approach: CA, or VA when it was given with the VA button (24Scope itself says ILS + runway).
      const mark = (window.__caVa && window.__caVa.get(callsignOf(a))) || 'CA';
      row2.push({ ...cfl, text: SETTINGS.euroscopeValueLists ? mark : cfl.text, color: SETTINGS.euroscopeValueLists ? undefined : cfl.color });
    }
    else row2.push({ id: 'cleared_altitude', text: cd.assignedAltitude > 0 ? levelText(cd.assignedAltitude) : 'CFL' });
    // A filled-in item always; 24Scope's empty placeholders (XFL, ARC, STAR, RMK) only with tagPlaceholders on,
    // because they are set from the aircraft menu (More) instead.
    const ph = detail && !!SETTINGS.tagPlaceholders;
    const optional = (fld, row) => { if (shown(fld) && (!fld.dim || ph)) row.push(fld); };
    optional(take('exit_altitude'), row2);
    let arc = take('assigned_rate');
    if (!shown(arc) && cd.assignedRate > 0) arc = { id: 'assigned_rate', text: 'R' + Math.round(cd.assignedRate / 100) };
    optional(arc, row2);

    // Line 3: type, assigned heading / direct-to fix; the destination while nothing is assigned.
    const row3 = [take('aircraft_type') || { id: 'aircraft_type', text: typeOf(a, h) }];
    used.add('wake_turbulence_category');   // not shown in the Dutch tag
    used.add('heading');                    // 24Scope's current (true) heading: not shown either
    const destText = (fp && fp.arriving) || '';
    let hdg = take('assigned_heading');
    if (!shown(hdg) || hdg.dim) {
      hdg = { id: 'assigned_heading', text: cd.assignedHeading > 0 ? 'H' + pad(cd.assignedHeading, 3) : (cd.assignedDirect || destText || 'AHDG') };
    }
    row3.push(hdg);
    if (hdg.text === destText) used.add('destination_aerodrome');

    // Line 4: ground speed, assigned speed, cleared to land (LND while hovered = click to clear to land).
    const row4 = [take('ground_speed') || { id: 'ground_speed', text: pad(a.speed, 3) }];
    const asp = take('assigned_speed');
    if (cd.assignedSpeed > 0) row4.push({ ...(asp || { id: 'assigned_speed' }), text: 'S' + pad(cd.assignedSpeed, 3), dim: false });
    else if (detail) row4.push({ id: 'assigned_speed', text: 'ASP' });
    if (cd.clearedToLand) row4.push({ id: 'cleared_to_land', text: 'CTL', color: SETTINGS.ctlColor });
    else if (detail && mine) row4.push({ id: 'cleared_to_land', text: 'LND', color: SETTINGS.lndColor });

    const rows = [row1, row2, row3, row4];
    const rmk = dotRemark(take('remark'));
    // Detailed: everything else 24Scope puts in its tag (destination, a STAR, future items), behind line 3.
    if (detail) for (const [id, fld] of f) if (!used.has(id) && shown(fld) && (!fld.dim || ph)) row3.push(fld);
    // Scratchpad: its own line once it has text (or while you type it), RMK behind line 4 while it is empty.
    if (shown(rmk)) { if (rmk.dim) { if (ph) row4.push(rmk); } else rows.push([rmk]); }
    return { indicators, rows };
  }

  // ---------- Ground tag layout (EuroScope EHAM style) ----------
  //  Normal: only the callsign (blue = departure, yellow = arrival), plus the scratchpad once it has text.
  //  Double-click the callsign to expand the tag (and again to fold it):
  //    KLM65C B738         callsign + type
  //    09 KUDAD2N          departure: runway + SID (the destination while no SID is assigned)
  //    06                  arrival: assigned landing runway
  //  Hovering an expanded tag adds the empty scratchpad item (RMK) behind line 2; a filled-in scratchpad
  //  is always shown there. Stand, status and the other ground items are set from the aircraft menu.
  window.__gndExpanded = window.__gndExpanded || new Set();

  function buildGround(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {};
    const f = nativeMap(native);
    const dep = a.isDeparting && a.isDeparting();
    const arr = a.isArriving && a.isArriving();
    const W = SETTINGS.groundTextColor;
    const callsign = { ...(f.get('callsign') || { id: 'callsign', text: callsignOf(a) }),
      color: dep ? SETTINGS.groundDepColor : arr ? SETTINGS.groundArrColor : W };
    const rmk = dotRemark(f.get('remark'));
    const rmkSet = shown(rmk) && !rmk.dim;                 // has text, or is being typed
    const indicators = native.indicators || [];

    if (!window.__gndExpanded.has(a.playername)) {
      return { indicators, rows: rmkSet ? [[callsign], [{ ...rmk, color: W }]] : [[callsign]] };
    }

    const type = { ...(f.get('aircraft_type') || { id: 'aircraft_type', text: typeOf(a, h) }), color: W };
    const row2 = [];
    if (dep) {
      const dl = cd.departureListData || {};
      const rwy = f.get('rwy'), sid = f.get('sid');
      if (dl.rwy) row2.push({ ...(rwy || { id: 'rwy' }), text: String(dl.rwy), dim: false, color: W });
      else if (tag.expanded && shown(rwy)) row2.push(rwy);          // empty: 24Scope's RWY placeholder while hovered
      // SID, or the destination while none is assigned (still the SID item, so a click opens the SID list).
      const dest = (a.flightplan && a.flightplan.arriving) || '';
      if (dl.sid) row2.push({ ...(sid || { id: 'sid' }), text: String(dl.sid), dim: false, color: W });
      else if (dest) row2.push({ id: 'sid', text: dest, color: W });
    } else if (arr) {
      const rwy = cd.arrivalListData && cd.arrivalListData.rwy;
      if (rwy) row2.push({ id: 'arrival_rwy', text: String(rwy), color: W });
    }
    if (rmkSet) row2.push({ ...rmk, color: W });
    else if (tag.expanded) row2.push(shown(rmk) ? rmk : { id: 'remark', text: 'RMK', dim: true });
    return { indicators, rows: [[callsign, type], row2] };
  }

  // ---------- VATUK NODE tag layout ----------
  //    BAW1913               callsign (+ next sector while hovered or handing off)
  //    ↓120 070              trend + level, cleared level in orange (the requested level while none is cleared)
  //    LL G25                last two letters of the destination, ground speed
  //    CA H270 22            CA / VA when cleared for the approach, heading / direct-to fix (AHDG when none), assigned speed in tens
  //  The colour says who has it: green = you, beige = in your airspace, grey = outside. The tag under the
  //  cursor gets a dark blue box.
  function buildVatukAir(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {}, fp = a.flightplan || {};
    const f = nativeMap(native);
    const used = new Set();
    const take = (id) => { used.add(id); return f.get(id); };
    const expanded = !!tag.expanded;
    const mine = !!(tag.isAssumedByMe && tag.isAssumedByMe());
    const now = Date.now();
    if (expanded) lastHover.set(a.playername, now);
    const detail = expanded || now - (lastHover.get(a.playername) || 0) < (SETTINGS.hoverLingerMs || 0);
    const indicators = (native.indicators || []).filter((x) => x.id !== 'cleared_to_land');

    const row1 = [take('callsign') || { id: 'callsign', text: callsignOf(a) }];
    const sec = take('next_sector_indicator');
    if (shown(sec) && !sec.dim && (detail || mine || sec.color || sec.blink)) {
      const parts = String(sec.text).trim().split(/\s+/);
      row1.push({ ...sec, text: sec.blink && parts[1] ? parts[1] : parts[0] });
    }

    const vs = a.verticalSpeed || 0;
    used.add('vertical_speed');
    const row2 = [{ ...(take('altitude') || { id: 'altitude' }), text: (vs > 0 ? '↑' : vs < 0 ? '↓' : ' ') + levelText(a.altitude) }];
    take('cleared_altitude');
    const rfl = Number(fp.flightlevel || fp.flightLevel || fp.cruisingLevel || fp.cruiseLevel || 0);
    const rflFt = rfl > 0 ? (rfl < 1000 ? rfl * 100 : rfl) : 0;
    let lvl = cd.assignedAltitude > 0 ? levelText(cd.assignedAltitude) : rflFt ? levelText(rflFt) : (detail ? 'CFL' : '');
    row2.push({ id: 'cleared_altitude', text: lvl, color: V.level });
    const ph = detail && !!SETTINGS.tagPlaceholders;
    const optional = (fld, row) => { if (shown(fld) && (!fld.dim || ph)) row.push(fld); };
    optional(take('exit_altitude'), row2);
    let arc = take('assigned_rate');
    if (!shown(arc) && cd.assignedRate > 0) arc = { id: 'assigned_rate', text: 'R' + Math.round(cd.assignedRate / 100) };
    optional(arc, row2);

    const dest = String(fp.arriving || '');
    used.add('destination_aerodrome');
    const gs = a.speed || 0;
    const row3 = [{ ...(take('destination_aerodrome') || { id: 'destination_aerodrome' }), text: dest.slice(-2), dim: false },
      { ...(take('ground_speed') || { id: 'ground_speed' }), text: 'G' + (V.speedInTens ? pad(gs / 10, 2) : pad(gs, 3)) }];
    used.add('aircraft_type'); used.add('wake_turbulence_category'); used.add('heading');

    const row4 = [];
    if (cd.clearedForIls) row4.push({ id: 'cleared_altitude', text: (window.__caVa && window.__caVa.get(callsignOf(a))) || 'CA' });
    let hdg = take('assigned_heading');
    if (!shown(hdg) || hdg.dim) {
      const t = cd.assignedHeading > 0 ? 'H' + pad(cd.assignedHeading, 3) : (cd.assignedDirect || (detail ? 'AHDG' : ''));
      hdg = { id: 'assigned_heading', text: t };
    } else if (cd.assignedHeading > 0) hdg = { ...hdg, text: 'H' + pad(cd.assignedHeading, 3) };
    if (hdg.text) row4.push(hdg);
    const asp = take('assigned_speed');
    if (cd.assignedSpeed > 0) row4.push({ ...(asp || { id: 'assigned_speed' }), text: pad(cd.assignedSpeed / 10, 2), dim: false });
    else if (detail) row4.push({ id: 'assigned_speed', text: 'ASP' });
    if (cd.clearedToLand) row4.push({ id: 'cleared_to_land', text: 'CTL', color: SETTINGS.ctlColor });
    else if (detail && mine) row4.push({ id: 'cleared_to_land', text: 'LND', color: SETTINGS.lndColor });

    const rows = [row1, row2, row3];
    if (row4.length) rows.push(row4);
    if (detail) {
      row3.push({ id: 'aircraft_type', text: typeOf(a, h) });
      for (const [id, fld] of f) if (!used.has(id) && shown(fld) && (!fld.dim || ph)) row3.push(fld);
    }
    const rmk = dotRemark(take('remark'));
    if (shown(rmk) && !rmk.dim) rows.push([rmk]);
    return { indicators, rows };
  }

  // vSMR-style ground tag (VATUK default profile): white text on a coloured box.
  //    departure (blue): callsign / type, SID, wake        arrival (red): callsign / stand, type
  function buildVatukGround(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {};
    const f = nativeMap(native);
    const dep = a.isDeparting && a.isDeparting();
    const arr = a.isArriving && a.isArriving();
    const W = V.groundText || '#FFFFFF';
    const w = (fld, id, text) => fld || text ? { ...(fld || { id }), ...(text != null ? { text: String(text) } : {}), dim: false, color: W } : null;
    const callsign = w(f.get('callsign'), 'callsign', (f.get('callsign') || {}).text || callsignOf(a));
    const type = w(f.get('aircraft_type'), 'aircraft_type', (f.get('aircraft_type') || {}).text || typeOf(a, h));
    const row2 = [];
    if (dep) {
      const dl = cd.departureListData || {};
      row2.push(type);
      if (dl.sid) row2.push(w(f.get('sid'), 'sid', dl.sid));
      else if (tag.expanded && shown(f.get('sid'))) row2.push(f.get('sid'));
      const wake = f.get('wake_turbulence_category');
      if (shown(wake)) row2.push(w(wake, 'wake_turbulence_category'));
    } else {
      const st = f.get('stand');
      const stand = (cd.arrivalListData && cd.arrivalListData.stand) || (shown(st) && !st.dim ? st.text : '');
      if (stand) row2.push(w(st, 'stand', stand));
      else if (tag.expanded && shown(st)) row2.push(st);
      row2.push(type);
    }
    const rows = [[callsign], row2.filter(Boolean)];
    const rmk = dotRemark(f.get('remark'));
    if (shown(rmk) && !rmk.dim) rows.push([{ ...rmk, color: W }]);
    return { indicators: native.indicators || [], rows };
  }
  // Box colour behind a ground tag (called from the patched tag drawing); null = no box.
  window.__vatukGndBg = (tag) => {
    if (!VATUK || !tag || !tag.aircraft || !tag.aircraft.isOnGround) return null;
    const a = tag.aircraft;
    return a.isDeparting && a.isDeparting() ? V.groundDepBg : a.isArriving && a.isArriving() ? V.groundArrBg : null;
  };

  // Called from 24Scope's own "rows" getter with the tag it built itself. Returns null to keep that tag.
  const builder = function (tag, native, h) {
    // Remember the tag under the cursor so keyboard shortcuts know which aircraft they act on.
    if (tag.hovered) window.__hoveredAircraft = { ac: tag.aircraft, t: Date.now() };
    if (!native || !native.rows) return null;
    if (VATUK) return tag.aircraft.isOnGround ? buildVatukGround(tag, native, h) : buildVatukAir(tag, native, h);
    if (tag.aircraft.isOnGround) return SETTINGS.groundTags ? buildGround(tag, native, h) : null;
    return SETTINGS.tagStyle === 'dutch' ? buildAir(tag, native, h) : null;
  };

  // ---------- Patches ----------
  // The 24Scope bundle is obfuscated, so variable names change on every release.
  // Every patch therefore matches on stable string literals and captures the variable names.
  function patchBundle(src) {
    const report = [];
    const apply = (name, re, fn) => {
      const before = src;
      src = src.replace(re, fn);
      report.push(`${before === src ? 'FAILED ' : 'ok     '}${name}`);
    };
    const find = (re, group = 1) => { const m = src.match(re); return m ? m[group] : null; };
    const PV = (ac) => `(window.__pv&&window.__pv(${ac}))`;
    // Tag items that open a list of assigned values.
    const VALUE_ITEMS = '/^(altitude|cleared_altitude|ground_speed|assigned_speed|heading|assigned_heading|assigned_rate|vertical_speed|exit_altitude)$/';
    const rightOnly = !!SETTINGS.valueListRightClickOnly;
    const TOGGLE = (ac) => `(window.__demoAssumed.has(${ac}['playername'])?window.__demoAssumed['delete'](${ac}['playername']):window.__demoAssumed['add'](${ac}['playername']))`;

    // For the F keybind: the selected-aircraft ref and the flightplan window (taken from the tag menu's "Flight plan" item).
    const fplM = src.match(/'label':'Flight\\x20plan','run':\(\)=>\{([\w$]+)\['value'\]=[\w$]+,([\w$]+)\['value'\]\['shown'\]=!0x0;\}/);
    const selVar = fplM && fplM[1];
    const fplWin = fplM && fplM[2];
    const fplHook = (SETTINGS.keybinds && selVar && fplWin)
      ? `window.__openFPL=window.__openFPL||function(__ac){try{if(__ac)${selVar}['value']=__ac;${fplWin}['value']['shown']=!0x0;}catch(__e){}};`
      : '';
    report.push(`info   flightplan keybind sel=${selVar} window=${fplWin} ${fplHook ? 'wired' : 'OFF'}`);

    // For the heading-hold line: the world->screen transform.
    const vVar = find(/'mapStartPos':[\w$]+,'mapEndPos':[\w$]+,'startPos':([\w$]+)\(/);
    report.push(`info   heading-hold helpers screen=${vVar}`);

    // Name of the variable that holds the tag colour in the tag drawing function.
    const tagColorVar = find(/,([\w$]+)=[\w$]+\['markedSpecial'\]\?[\w$]+\([\w$]+\)\['brighten'\]/);

    // 1) Tag layout. 24Scope builds its tag in the "rows" getter; that getter is kept as "__nativeRows"
    //    and the new "rows" hands its result to the Dutch builder, which re-arranges the same fields.
    {
      const types = find(/\{'id':'aircraft_type','text':([\w$]+)\['get'\]\([\w$]+\['aircraftType'\]\)\|\|/);
      report.push(`info   helpers types=${types} tagColor=${tagColorVar}`);
      apply('tag layout (' + SETTINGS.tagStyle + (SETTINGS.groundTags ? ' + ground' : '') + ')',
        /get\['rows'\]\(\)\{/,
        () => `get['rows'](){let __n=this['__nativeRows'];try{if(window.__topskyBuild){` +
          `let __r=window.__topskyBuild(this,__n,{'types':${types || 'null'}});if(__r)return __r;}}catch(__e){}return __n;}` +
          `get['__nativeRows'](){${fplHook}`);
    }

    // 2) Observer: 24Scope ignores every click on a tag while you observe. With the preview on (observer
    //    only; Tower / Ground / Delivery keep 24Scope's normal clicks):
    //    the preview is switched from the aircraft menu or the A / Tab key, not by a left-click; on a preview-assumed tag the
    //    level / speed / heading / rate items open their lists (right-click). Nothing of this is sent to the server.
    //    For everyone: click CTL / LND in the tag = toggle cleared to land.
    apply('left-click: observer preview + CTL',
      /let ([\w$]+)=([\w$]+)\(([\w$]+)\['value'\]\?\?''\);([\w$]+)\(([\w$]+),0x0,\(([\w$]+),([\w$]+)\)=>\{\1\|\|([\w$]+)\(\6,\7,\5\);\}\);/,
      (m, obs, isObs, station, du, ev, ac, fld, hl) =>
        `let ${obs}=${isObs}(${station}['value']??'');${du}(${ev},0x0,(${ac},${fld})=>{` +
        (SETTINGS.previewAssume
          ? `if(window.__previewAssume&&${obs}){if(${ac}['isOnGround'])return;` +
            `let __id=${fld}?.['id']||'';if(__id==='callsign')return;` +
            (rightOnly ? '' : `if(${PV(ac)}&&${VALUE_ITEMS}.test(__id)&&__id!=='exit_altitude')${hl}(${ac},${fld},${ev});`) +
            `return;}`
          : '') +
        `if(${fld}?.['id']==='cleared_to_land'){${obs}||${ac}['tag']['isAssumedByMe']()&&${ac}['tag']['toggleClearedToLand']();return;}` +
        (rightOnly ? `if(${VALUE_ITEMS}.test(${fld}?.['id']||''))return;` : '') +
        (SETTINGS.callsignMenuRightClickOnly ? `if(${fld}?.['id']==='callsign')return;` : '') +
        `${obs}||${hl}(${ac},${fld},${ev});});`);
    // The same for a click (without dragging) on the heading of an aircraft you have assumed.
    if (rightOnly) {
      apply('value lists: right mouse button only',
        /(\([\w$]+\([\w$]+\['value'\]\?\?''\)\|\|[\w$]+\(([\w$]+),0x0,\(([\w$]+),([\w$]+)\)=>)([\w$]+)\(\3,\4,\2\)\)\)/,
        (m, head, ev, ac, fld, hl) => `${head}{if(${VALUE_ITEMS}.test(${fld}?.['id']||''))return;${hl}(${ac},${fld},${ev});}))`);
    }

    // 2b) Show the right-click aircraft menu for observers (24Scope normally blocks it).
    if (SETTINGS.observerMenus) {
      apply('observer right-click menu',
        /('contextmenu',([\w$]+)=>\{\2\['preventDefault'\]\(\),![\w$]+\(\)&&\()[\w$]+\([\w$]+\['value'\]\?\?''\)\|\|/,
        (m, head) => `${head}false||`);
    }
    if (SETTINGS.previewAssume) {
      // Observer menu: Assume / Release drive the local preview.
      apply('menu assume -> preview',
        /(function [\w$]+\(([\w$]+)\)\{let ([\w$]+)=\2\['tag'\];)(return \2\['isOnGround'\]\|\|!\3\['canAssume'\]\(\)\?\[\]:)/,
        (m, head, ac, tag, rest) =>
          `${head}if(window.__previewAssume&&!${ac}['isOnGround']&&!${tag}['canAssume']()){let __on=window.__demoAssumed.has(${ac}['playername']);` +
          `return[{'label':__on?'Release':'Assume','run':()=>{${TOGGLE(ac)};}}];}${rest}`);
      // Let the CFL / ASP / AHD and ARC lists open for a preview-assumed aircraft too.
      apply('preview value lists',
        /(return!([\w$]+)\['isOnGround'\]&&\()\2\['tag'\]\['isAssumedByMe'\]\(\)\?/,
        (m, head, ac) => `${head}(${ac}['tag']['isAssumedByMe']()||${PV(ac)})?`);
      apply('preview rate list',
        /(case'vertical_speed':return ([\w$]+)\['isOnGround'\]\|\|)!\2\['tag'\]\['isAssumedByMe'\]\(\)\?/,
        (m, head, ac) => `${head}!(${ac}['tag']['isAssumedByMe']()||${PV(ac)})?`);
      // Scroll over a preview-assumed tag = change the level (hold the right button: the speed).
      apply('preview scroll',
        /([\w$]+\([\w$]+\['value'\]\?\?''\))\|\|!([\w$]+)\['tag'\]\['isAssumedByMe'\]\(\)\)return!0x1;/,
        (m, obs, ac) => `!(!${obs}&&${ac}['tag']['isAssumedByMe']()||${PV(ac)}))return!0x1;`);
      // For a preview-assumed aircraft (observer only), apply the picked value LOCALLY and return before any
      // server request. For a real controller this branch never runs, so their changes are sent normally.
      apply('preview value apply (local only)',
        /(\['sendAssignedPatch'\]\(([\w$]+)\)\{)(if\(!this\['isAssumedByMe'\]\(\)\)\{)/,
        (m, head, arg, guard) =>
          `${head}if(${PV("this['aircraft']")}){Object['assign'](this['aircraft']['controllerData'],${arg});return;}${guard}`);
    }

    // 3) EuroScope style: no grey background and no box on the hovered tag; a thin box in the tag colour
    //    around the tag of the selected aircraft instead (the box around the item under the cursor stays).
    {
      const selExpr = (tag) => (SETTINGS.selectedBox && selVar) ? `${selVar}['value']===${tag}['aircraft']` : 'false';
      // VATUK: a dark blue box behind the hovered tag, and the vSMR blue / red box behind ground tags.
      const gnd = (tag) => `(window.__vatukGndBg&&window.__vatukGndBg(${tag}))`;
      apply('tag box: ' + (VATUK ? 'VATUK boxes' : 'selected aircraft, none on hover'),
        /if\(([\w$]+)\['layout'\]=([\w$]+),\1\['expanded'\]\)\{(let \{[^{}]*\}=\2\['bounds'\];)([\w$]+)\['fillStyle'\]=[\w$]+,\4\['fillRect'\]\(([^()]*)\),\4\['lineWidth'\]=0x1,\4\['strokeStyle'\]=[\w$]+,(\4\['strokeRect'\]\([^()]*\));/,
        (m, tag, lay, bounds, ctx, rect, stroke) =>
          `if(${tag}['layout']=${lay},(${tag}['expanded']||${selExpr(tag)}${VATUK ? '||' + gnd(tag) : ''})){${bounds}` +
          (VATUK
            ? `let __gb=${gnd(tag)};if(__gb){${ctx}['fillStyle']=__gb,${ctx}['fillRect'](${rect});}` +
              `else if(${tag}['expanded']){${ctx}['fillStyle']=${JSON.stringify(V.hoverBox || '#00007D')},${ctx}['fillRect'](${rect});}` +
              `if(!${tag}['expanded']&&!__gb&&${selExpr(tag)}){${ctx}['lineWidth']=0x1,${ctx}['strokeStyle']=${tagColorVar || "'#FFFFFF'"},${stroke};}`
            : `if(!${tag}['expanded']){${ctx}['lineWidth']=0x1,${ctx}['strokeStyle']=${tagColorVar || "'#7DCB7D'"},${stroke};}`));
    }
    // 3a) The position symbol and history dots of the hovered aircraft light up.
    if (SETTINGS.hoverBlipColor || VATUK) {
      apply(VATUK ? 'VATUK: position symbol and trail colour' : 'hover: bright position symbol',
        /(function [\w$]+\(([\w$]+)\)\{)(return \2\['isOnGround'\]\?\2\['isDeparting'\]\(\)\?[\w$]+\['value'\]\['radar'\]\['departureTagColor'\])/,
        (m, head, ac, rest) => VATUK
          // A marker colour (one step off the real one); setupVatukDrawing() turns that symbol into a filled
          // square and the history dots into the NODE trail.
          ? `${head}if(!${ac}['isOnGround']&&window.__vatukBlip)return window.__vatukBlip(${ac});${rest}`
          : `${head}if(!${ac}['isOnGround']&&${ac}['tag']&&${ac}['tag']['hovered'])return ${JSON.stringify(SETTINGS.hoverBlipColor)};${rest}`);
    }

    // 3c) Aircraft menu: XFL (exit level) and ARC (rate) items that open 24Scope's own lists, for an
    //     airborne aircraft you have assumed (or preview-assumed). They sit under "More" with STAR / RMK / FPL.
    if (SETTINGS.callsignMenuMore) {
      apply('aircraft menu: XFL / ARC items',
        /(\{'label':'Scratchpad','run':\(\)=>[\w$]+\(([\w$]+)\)\})/,
        (m, item, ac) => `...(!${ac}['isOnGround']&&(${ac}['tag']['isAssumedByMe']()||${PV(ac)})?[{'label':'XFL','submenu':'exit'},{'label':'ARC','submenu':'rate'}]:[]),${item}`);
    }
    // 3e) Ground status list (STS): show the EuroScope names; the value that is set stays 24Scope's own.
    if (SETTINGS.groundStatusLabels) {
      apply('ground status names',
        /(case'status':return [\w$]+\('STS',)([\w$]+\([\w$]+,[\w$]+\['departureListData'\]\['groundStatus'\],[\w$]+=>[\w$]+\([\w$]+,[\w$]+\)\))/,
        (m, head, list) => `${head}${list}['map'](__i=>({...__i,'label':(window.__stsLabels&&window.__stsLabels[__i['label']])||__i['label']}))`);
    }
    // 3f) Font: a font file the user dropped on the page goes first in 24Scope's font stack (tags on the radar).
    if (SETTINGS.customFont) {
      apply('own font in the radar',
        /('ScopeCustomFont',[\w$]+=)'[^']*JetBrains[^']*'/,
        (m, head) => `${head}'"DutchVaccFont", "JetBrains Mono", monospace'`);
    }
    // 3g) Bigger text for tags on the ground. The size is worked out where 24Scope lays a tag out (so clicks
    //     still hit the right item) and passed on to where it draws the text, together with whether the tag is on
    //     the ground (the own font uses that to choose its edge sharpness).
    {
      const k = JSON.stringify(SETTINGS.groundTagFontScale || 1);
      apply('ground tags: font size (layout)',
        /(\{\s*indicators:[\w$]+,\s*rows:[\w$]+\s*\}=([\w$]+)\['rows'\],([\w$]+)=)([\w$]+\['get'\]\('Interface','tagFontSize'\))/,
        (m, head, tag, size, get) => `${head}(window.__tagOnGround=!!${tag}['aircraft']['isOnGround'],window.__tagFontPx=Math.round(${get}*(window.__tagOnGround?${k}:1)))`);
      apply('ground tags: font size (text)',
        /([\w$]+\['font'\]=)([\w$]+\['get'\]\('Interface','tagFontSize'\))(\+'px(?:\\x20| )'\+[\w$]+\(\);for\(let [\w$]+ of [\w$]+\['segments'\]\))/,
        (m, head, get, rest) => `${head}(window.__tagFontPx||${get})${rest}`);
    }
    // 3d) More rows in the tag lists and menus before they scroll.
    if (SETTINGS.popupRows) {
      apply('tag lists: rows',
        /([\w$]+)=0x9,([\w$]+=0x82,[\w$]+=0xb4,[\w$]+=0x12)/,
        (m, v, rest) => `${v}=${JSON.stringify(SETTINGS.popupRows)},${rest}`);
    }

    // 3h) Narrow value lists (CFL / ASP / AHDG / ARC / XFL / ILS runway), as in EuroScope.
    if (SETTINGS.euroscopeValueLists && SETTINGS.valueListWidth) {
      apply('value lists: width',
        /(([\w$]+)\['kind'\]==='sector'\?[\w$]+:)([\w$]+)(,)/,
        (m, head, k, normal, comma) =>
          `${head}(['altitude','speed','heading','rate','exit','ils','coordination']['includes'](${k}['kind'])?${JSON.stringify(SETTINGS.valueListWidth)}:${normal})${comma}`);
    }

    // 3i) The CFL list always has the approach clearance (shown as CA / VA), as in EuroScope.
    //     24Scope only offers it ("ILS") for aircraft it considers to be on the approach.
    if (SETTINGS.euroscopeValueLists) {
      apply('value lists: CA / VA always',
        /(function [\w$]+\(([\w$]+)\)\{let \{\s*clearedForIls:([\w$]+),\s*arrivalListData:[\w$]+\s*\}=\2\['controllerData'\];)if\(!\3&&![\w$]+\(\2\)\)return\[\];/,
        (m, head) => head);
    }

    // 3j) Runway choice after CA (24Scope's ILS list): only the active arrival runways of the destination.
    //     Active = the arrival runways set in the station configuration; when none are set there, the arrival
    //     runways of the ATIS; when that gives none either, all runways (as 24Scope does).
    if (SETTINGS.euroscopeValueLists) {
      const cfg = find(/\[''\s*,\s*\.\.\.([\w$]+)\['getDepartureRunways'\]\(/);
      const atis = src.match(/([\w$]+)=([\w$]+)\['get'\]\(([\w$]+)\['arriving'\]\),[\w$]+=\(\1\?([\w$]+)\(\3\['arriving'\],\1\['content'\]\)\?\.\['arr'\]:null\)\?\?\[\]/);
      const atisMap = atis && atis[2], atisParse = atis && atis[4];
      report.push(`info   arrival runways config=${cfg} atis=${atisMap}/${atisParse}`);
      apply('CA runway list: active arrival runways only',
        /function ([\w$]+)\(([\w$]+)\)\{return\(([\w$]+)\[\2\['flightplan'\]\?\.\['arriving'\]\?\?''\]\?\?\[\]\)\['map'\]\(([\w$]+)=>\4\['runway'\]\)\['sort'\]\(\);\}/,
        (m, fn, ac, table, r) =>
          `function ${fn}(${ac}){let __apt=${ac}['flightplan']?.['arriving']??'',` +
          `__all=(${table}[__apt]??[])['map'](${r}=>${r}['runway'])['sort'](),__act=[];` +
          `try{${cfg ? `if(typeof ${cfg}['getArrivalRunways']==='function')__act=${cfg}['getArrivalRunways'](__apt)||[];` : ''}` +
          `${atisMap && atisParse ? `if(!__act['length']){let __a=${atisMap}['get'](__apt);__act=(__a?${atisParse}(__apt,__a['content'])?.['arr']:null)??[];}` : ''}` +
          `}catch(__e){__act=[];}` +
          `let __f=__all['filter'](__x=>__act['includes'](__x));return __f['length']?__f:__all;}`);
    }

    // 3b) Ground: aircraft icons in groundIconColor (the tag items carry their own colours).
    if (SETTINGS.groundTags && SETTINGS.groundIconColor) {
      apply('ground icon colour',
        /([\w$]+)\(([\w$]+)\['aircraftType'\],([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]\):null/,
        (m, fn, ac) => `${fn}(${ac}['aircraftType'],${JSON.stringify(SETTINGS.groundIconColor)}):null`);
    }

    // 4) Tag colours for airborne traffic:
    //    assumed by you -> assumedColor, not assumed but inside your FIR -> unassumedInFirColor,
    //    outside your FIR -> 24Scope colour (green / dimmed).
    if (SETTINGS.assumedColor || SETTINGS.unassumedInFirColor || VATUK) {
      const c = VATUK ? JSON.stringify(V.assumed) : SETTINGS.assumedColor ? JSON.stringify(SETTINGS.assumedColor) : null;
      const w = VATUK ? JSON.stringify(V.inAirspace) : SETTINGS.unassumedInFirColor ? JSON.stringify(SETTINGS.unassumedInFirColor) : null;
      const o = VATUK && V.other ? JSON.stringify(V.other) : null;
      apply('tag colours (assumed / in FIR)',
        /(\w+)=(\w+)\['markedSpecial'\]\?(\w+)\((\w+)\)\['brighten'\]\(0x1e\)\['toRgbString'\]\(\):\4;/,
        (m, out, tag, lib, col) => {
          const air = `!${tag}['aircraft']['isOnGround']`;
          const assumed = `(${tag}['isAssumedByMe']()||${PV(tag + "['aircraft']")})`;
          const pick = [
            c ? `(${air}&&${assumed})?${c}:` : '',
            w ? `(${air}&&${tag}['aircraft']['isInMyAirspace']())?${w}:` : '',
            o ? `${air}?${o}:` : '',
          ].join('');
          return `${out}=(${col}=${pick}${col},` +
            `${tag}['markedSpecial']?${lib}(${col})['brighten'](0x1e)['toRgbString']():${col});`;
        });
    }

    // 5) Dashed sector lines.
    if (SETTINGS.sectorLines) {
      const c = JSON.stringify(SETTINGS.sectorLines.color);
      const d = JSON.stringify(SETTINGS.sectorLines.dash);
      apply('dashed sector lines',
        /(\w+)\['strokeStyle'\]='white';(for\(let (\w+) of \w+\)\{for\(let (\w+)=0x0;\4<\3\['length'\];\4\+\+\)\{[^}]*\}\1\['stroke'\]\(\);\})\}\}/,
        (m, ctx, loop) =>
          `${ctx}['save'](),${ctx}['strokeStyle']=${c},${ctx}['lineWidth']=0x1,${ctx}['setLineDash'](${d});${loop}${ctx}['restore']();}}`);
    }

    // 7) EuroScope-style heading tool (double-click on a blip) and measuring line (double-click on the map):
    //    white line, crosshair at the cursor end of a heading line, heading shown next to the crosshair.
    if (SETTINGS.headingTool) {
      const c = JSON.stringify(SETTINGS.headingTool.color);
      const q = JSON.stringify(SETTINGS.headingTool.qdmColor || SETTINGS.headingTool.color);
      const arm = SETTINGS.headingTool.crossArm;
      const cw = SETTINGS.headingTool.crossWidth;
      const border = SETTINGS.headingTool.crossBorder;
      const crossCol = JSON.stringify(SETTINGS.headingTool.crossColor);
      const crossBorderCol = JSON.stringify(SETTINGS.headingTool.crossBorderColor);
      const free = (v) => `(!${v}['startAircraftPlayername']&&!${v}['endAircraftPlayername'])`;
      const qdmArg = (src.match(/function \w+\(\w+,(\w+)\)\{let \{mapStartPos:/) || [])[1];
      apply('heading tool line',
        /function ([\w$]+)\((\w+),(\w+)\)\{let \{startPos:(\w+),endPos:(\w+)\}=([\w$]+)\(\3\),(\w+)=([\w$]+)\(\3\);\2\['strokeStyle'\]=!\3\['startAircraftPlayername'\]&&!\3\['endAircraftPlayername'\]\?([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]:[\w$]+\(\9\['value'\]\['radar'\]\['primaryColor'\]\)\['darken'\]\(0x32\)\['toHexString'\]\(\),\2\['beginPath'\]\(\),(\7\?.*?\['stroke'\]\(\));\}/,
        (m, fn, ctx, v, s, e, get, pts, ptsFn, u, path) =>
          `function ${fn}(${ctx},${v}){let {startPos:${s},endPos:${e}}=${get}(${v}),${pts}=${ptsFn}(${v});` +
          `${ctx}['save'](),${ctx}['strokeStyle']=${free(v)}?${q}:${c},${ctx}['lineWidth']=0x1,${ctx}['setLineDash']([]),` +
          `${ctx}['beginPath'](),${path};` +
          // TopSky-style crosshair: solid black plus with a thin white rim, drawn as a white underlay
          // then a black plus on top; round line caps give the tips a slight rounding.
          `if(${v}['assignsHeading']){${ctx}['lineCap']='round',${ctx}['lineJoin']='round';` +
          `${ctx}['strokeStyle']=${crossBorderCol},${ctx}['lineWidth']=${cw + 2 * border},${ctx}['beginPath'](),` +
          `${ctx}['moveTo'](${e}['x']-${arm},${e}['y']),${ctx}['lineTo'](${e}['x']+${arm},${e}['y']),` +
          `${ctx}['moveTo'](${e}['x'],${e}['y']-${arm}),${ctx}['lineTo'](${e}['x'],${e}['y']+${arm}),${ctx}['stroke']();` +
          `${ctx}['strokeStyle']=${crossCol},${ctx}['lineWidth']=${cw},${ctx}['beginPath'](),` +
          `${ctx}['moveTo'](${e}['x']-${arm},${e}['y']),${ctx}['lineTo'](${e}['x']+${arm},${e}['y']),` +
          `${ctx}['moveTo'](${e}['x'],${e}['y']-${arm}),${ctx}['lineTo'](${e}['x'],${e}['y']+${arm}),${ctx}['stroke']();}` +
          `${ctx}['restore']();}`);
      apply('heading tool label position',
        /([\w$]+)=([\w$]+)\['x'\]\+0xc,([\w$]+)=\2\['y'\]-0xc;/,
        (m, lx, e, ly) => `${lx}=${e}['x']+${arm * 3 + 6},${ly}=${e}['y']-${arm + 6};`);
      apply('vector tool label colour',
        /([\w$]+)\['fillStyle'\]=[\w$]+\['value'\]\['radar'\]\['primaryColor'\],\1\['fillText'\]\(([\w$]+),([\w$]+),([\w$]+)\),\1\['restore'\]\(\);return;\}/,
        (m, ctx, t, x, y) => `${ctx}['fillStyle']=${c},${ctx}['fillText'](${t},${x},${y}),${ctx}['restore']();return;}`);
      apply('heading tool end labels colour',
        /(\w+)\['fillStyle'\]=(\w+)\['value'\]\['radar'\]\['primaryColor'\],\1\['font'\]=(\w+)\['get'\]\('Interface','qdmFontSize'\)/,
        (m, ctx, u, h) => `${ctx}['fillStyle']=${q},${ctx}['font']=${h}['get']('Interface','qdmFontSize')`);
      apply('QDM end headings colour',
        /(\w+)\['fillStyle'\]=(\w+)\['value'\]\['radar'\]\['primaryColor'\],\1\['fillText'\]\((\w+),(\w+),0x0\)/,
        (m, ctx, u, txt, x) => `${ctx}['fillStyle']=${q},${ctx}['fillText'](${txt},${x},0x0)`);
      apply('heading tool label colour',
        /(\w+)\['fillStyle'\]=(\w+)\['value'\]\['radar'\]\['primaryColor'\],\1\['fillText'\]\((\w+),(\w+)\['x'\],\4\['y'\]\),\1\['restore'\]\(\);\}/,
        (m, ctx, u, lbl, pos) => `${ctx}['fillStyle']=${qdmArg ? free(qdmArg) + '?' + q + ':' + c : c},${ctx}['fillText'](${lbl},${pos}['x'],${pos}['y']),${ctx}['restore']();}`);
    }

    // 9) Hold the left mouse button on the AHDG field:
    //    - on an assigned heading: the assigned heading as a solid line and the heading actually flown as a
    //      dashed line (left out once the aircraft is within headingHoldTolerance degrees). Drawn here.
    //    - not on a heading (flight plan route or direct to a fix): 24Scope's own route display, the one it
    //      shows while Ctrl is held. It now shows for Ctrl as well as for holding the AHDG field.
    //    Keep holding and move to draw a vector as usual. The press is detected by setupHold().
    if (SETTINGS.headingHold) {
      const uVar = find(/([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]/);
      // Line colour: the setting if given, otherwise the radar's own line colour (green), so it matches the track lines.
      const colExpr = SETTINGS.headingHoldColor ? JSON.stringify(SETTINGS.headingHoldColor)
        : (uVar ? `${uVar}['value']['radar']['primaryColor']` : "'#FFFFFF'");
      if (vVar) {
        apply('heading-hold: draw heading lines',
          /(function [\w$]+\(([\w$]+)\)\{let \{ctx:([\w$]+)\}=[\w$]+;if\(\3===null\)return;if\([\w$]+\(\2\['aircraft'\]\)\|\|[\w$]+\(\2\['aircraft'\]\)\)\{\2\['layout'\]=null;return;\})/,
          (m, whole, tag, ctx) => `${whole}` +
            `if(window.__hdgHold&&window.__hdgHold['playername']===${tag}['aircraft']['playername']&&${tag}['aircraft']['controllerData']['assignedHeading']>0){try{` +
            `let __a=${tag}['aircraft'],__p=${vVar}(__a['position']),__ap=__a['controllerData']['assignedHeading'],__hd=__a['heading'];` +
            `${ctx}['save'](),${ctx}['strokeStyle']=${colExpr};` +
            `let __ln=function(__h,__dash,__w){${ctx}['beginPath'](),${ctx}['setLineDash'](__dash),${ctx}['lineWidth']=__w;` +
            `let __r=(__h-0x5a)*Math.PI/0xb4,__len=0x1388;${ctx}['moveTo'](__p['x'],__p['y']),${ctx}['lineTo'](__p['x']+Math.cos(__r)*__len,__p['y']+Math.sin(__r)*__len),${ctx}['stroke']();};` +
            `__ln(__ap,[],${JSON.stringify(SETTINGS.headingHoldAssignedWidth || 1.5)});` +
            `if(Math.abs((((__hd-__ap)%0x168)+0x21c)%0x168-0xb4)>${JSON.stringify(SETTINGS.headingHoldTolerance == null ? 5 : SETTINGS.headingHoldTolerance)})__ln(__hd,[0x6,0x4],0x1);` +
            `${ctx}['restore']();}catch(__e){}}`);
      } else {
        report.push('FAILED heading-hold draw (screen helper not found)');
      }
      apply('heading-hold: 24Scope route (same as Ctrl)',
        /,!([\w$]+)\)return;let ([\w$]+)=([\w$]+)\?\?([\w$]+)\['value'\];\2&&\2!==([\w$]+)&&([\w$]+)\(\2\);\}/,
        (m, ctrl, ac, hovered, sel, own, draw) =>
          `,!(${ctrl}||window.__hdgRoute&&window.__hdgRoute()))return;` +
          `let ${ac}=(window.__hdgRoute&&window.__hdgRoute())||(${hovered}??${sel}['value']);${ac}&&${ac}!==${own}&&${draw}(${ac});}`);
    }

    return { src, report };
  }

  // ---------- Theme ----------
  function installTheme() {
    if (!SETTINGS.installTheme) return;
    try {
      const themes = JSON.parse(localStorage.getItem('custom-themes') || '{}') || {};
      if (VATUK) themes[VATUK_THEME_NAME] = VATUK_THEME;  // only adds or refreshes our own theme
      else themes[DUTCH_THEME_NAME] = DUTCH_THEME;
      localStorage.setItem('custom-themes', JSON.stringify(themes));
      // Pick the matching theme the first time, and again after switching between the Dutch and the VATUK script (you can change it in 24Scope after that).
      const style = VATUK ? 'vatuk' : 'dutch';
      if (localStorage.getItem('topsky:themeSelected') === '1') localStorage.setItem('topsky:themeSelected', 'dutch');
      if (SETTINGS.selectThemeOnce && localStorage.getItem('topsky:themeSelected') !== style) {
        localStorage.setItem('app_settings:Interface:theme', JSON.stringify(VATUK ? VATUK_THEME_NAME : DUTCH_THEME_NAME));
        localStorage.setItem('topsky:themeSelected', style);
      }
    } catch (e) {
      console.warn(LOG + ' could not install theme', e);
    }
  }

  function addCss() {
    if (!SETTINGS.euroscopeWindows) return;
    const style = document.createElement('style');
    style.id = 'dutch-euroscope-css';
    style.textContent = EUROSCOPE_CSS + (VATUK ? VATUK_CSS : '');
    (document.head || document.documentElement).appendChild(style);
  }

  // ---------- VATUK NODE: position symbol and history trail ----------
  // 24Scope draws the position symbol as a small open square and the history as small dots, both in one
  // colour per aircraft. For VATUK that colour is a marker (one step off the real colour, so it can never
  // be mistaken), and the canvas calls are changed only when they carry that marker:
  //   small square -> filled square (green when you have it, white otherwise)
  //   history dots -> short diagonal strokes in the trail colour
  const nudge = (hex) => {
    const n = parseInt(String(hex).replace('#', ''), 16);
    const b = n & 255;
    return '#' + ((n & 0xFFFF00) | (b > 0 ? b - 1 : 1)).toString(16).padStart(6, '0');
  };
  const BLIP_MARK = new Map();
  if (VATUK) {
    BLIP_MARK.set(nudge(V.blipAssumed || '#8CE0B1'), V.blipAssumed || '#8CE0B1');
    BLIP_MARK.set(nudge(V.blip || '#FFFFFF'), V.blip || '#FFFFFF');
  }
  const [MARK_MINE, MARK_OTHER] = [...BLIP_MARK.keys()];
  window.__vatukBlip = (ac) => (ac.tag && ((ac.tag.isAssumedByMe && ac.tag.isAssumedByMe()) || window.__pv(ac))) ? MARK_MINE : MARK_OTHER;

  function setupVatukDrawing() {
    if (!VATUK || window.__vatukDraw) return;
    window.__vatukDraw = true;
    const P = CanvasRenderingContext2D.prototype;
    const begin = P.beginPath, arc = P.arc, fill = P.fill, stroke = P.stroke, strokeRect = P.strokeRect, fillRect = P.fillRect;
    const trail = V.trail || '#E8A300';
    const marked = (c) => BLIP_MARK.has(String(c).toLowerCase());
    const drawTrail = (ctx, dots) => {
      ctx.save();
      ctx.strokeStyle = trail; ctx.lineWidth = 1; ctx.setLineDash([]);
      begin.call(ctx);
      for (const [x, y] of dots) { ctx.moveTo(x - 2, y + 2); ctx.lineTo(x + 2, y - 2); }
      stroke.call(ctx);
      ctx.restore();
      begin.call(ctx);
    };
    P.beginPath = function () { this.__vDots = null; return begin.apply(this, arguments); };
    P.arc = function (x, y, r) {
      if (r > 0 && r <= 1.6) (this.__vDots || (this.__vDots = [])).push([x, y]);
      return arc.apply(this, arguments);
    };
    P.fill = function (a) {
      if (this.__vDots && (a == null || typeof a === 'string') && marked(this.fillStyle)) {
        const d = this.__vDots; this.__vDots = null; return drawTrail(this, d);
      }
      return fill.apply(this, arguments);
    };
    P.stroke = function (a) {
      if (this.__vDots && a == null && marked(this.strokeStyle)) {
        const d = this.__vDots; this.__vDots = null; return drawTrail(this, d);
      }
      return stroke.apply(this, arguments);
    };
    P.strokeRect = function (x, y, w, h) {
      if (w === h && w > 0 && w <= 12 && marked(this.strokeStyle)) {
        const old = this.fillStyle;
        this.fillStyle = BLIP_MARK.get(String(this.strokeStyle).toLowerCase());
        fillRect.call(this, x, y, w, h);
        this.fillStyle = old;
        return;
      }
      return strokeRect.apply(this, arguments);
    };
  }

  // ---------- Keyboard shortcuts ----------
  // While the cursor is over a tag: a key assumes/unassumes (preview), another opens the flightplan.
  function setupKeys() {
    if (!SETTINGS.keybinds || window.__dutchKeys) return;
    window.__dutchKeys = true;
    const assume = (SETTINGS.keyAssume || []).map((k) => k.toLowerCase());
    const fpl = (SETTINGS.keyFlightplan || []).map((k) => k.toLowerCase());
    window.addEventListener('keydown', (e) => {
      const el = e.target;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const h = window.__hoveredAircraft;
      if (!h || Date.now() - h.t > 400) return;   // only while a tag is actually under the cursor
      const k = (e.key || '').toLowerCase();
      if (assume.includes(k)) {
        e.preventDefault();
        if (window.__previewAssume) {
          const n = h.ac.playername;
          window.__demoAssumed.has(n) ? window.__demoAssumed.delete(n) : window.__demoAssumed.add(n);
        }
      } else if (fpl.includes(k)) {
        e.preventDefault();
        if (window.__openFPL) window.__openFPL(h.ac);
      }
    }, true);
  }

  // ---------- AHDG press-and-hold ----------
  // Press (and hold) the AHDG field of the tag under the cursor to show the heading / direct-to line.
  // Uses the hovered aircraft (reliable) and its own tag-segment layout; nothing is sent anywhere.
  function setupHold() {
    if (!SETTINGS.headingHold || window.__dutchHold) return;
    window.__dutchHold = true;
    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const h = window.__hoveredAircraft;
      if (!h || Date.now() - h.t > 600) return;
      const ac = h.ac, lay = ac && ac.tag && ac.tag.layout, segs = lay && lay.segments;
      if (!segs) return;
      const c = document.querySelector('canvas');
      if (!c) return;
      const rect = c.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (c.width / rect.width);
      const py = (e.clientY - rect.top) * (c.height / rect.height);
      for (const s of segs) {
        if (s.field && s.field.id === 'assigned_heading' &&
            px >= s.x && px <= s.x + s.width && py >= s.y && py <= s.y + s.height) {
          window.__hdgHold = ac;
          break;
        }
      }
    }, true);
    const clear = () => { window.__hdgHold = null; };
    window.addEventListener('pointerup', clear, true);
    window.addEventListener('pointercancel', clear, true);
    window.addEventListener('blur', clear);
  }

  // ---------- Ground tags: double-click the callsign to expand / fold ----------
  function setupGroundExpand() {
    if (!SETTINGS.groundTags || window.__dutchGndExpand) return;
    window.__dutchGndExpand = true;
    window.addEventListener('dblclick', (e) => {
      const c = document.querySelector('canvas');
      if (!c || e.target !== c) return;
      const hov = window.__hoveredAircraft;
      if (!hov || Date.now() - hov.t > 600) return;
      const ac = hov.ac, segs = ac && ac.isOnGround && ac.tag && ac.tag.layout && ac.tag.layout.segments;
      if (!segs) return;
      const rect = c.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (c.width / rect.width);
      const py = (e.clientY - rect.top) * (c.height / rect.height);
      const hit = segs.some((s) => s.field && s.field.id === 'callsign' &&
        px >= s.x - 1 && px <= s.x + s.width + 1 && py >= s.y - 1 && py <= s.y + s.height + 1);
      if (!hit) return;
      const set = window.__gndExpanded, pn = ac.playername;
      if (set.has(pn)) set.delete(pn); else set.add(pn);
    }, true);
  }

  // ---------- Departure list: EuroScope names in the STATUS drop-down ----------
  // The names are set as the "label" of each <option>; its text and value (what is sent) stay 24Scope's own.
  function setupStatusNames() {
    const map = SETTINGS.groundStatusLabels;
    if (!map || window.__dutchStatusNames) return;
    window.__dutchStatusNames = true;
    const keys = Object.keys(map);
    const fixSelect = (sel) => {
      const opts = [...sel.options];
      const texts = opts.map((o) => (o.textContent || '').trim());
      if (keys.filter((k) => texts.includes(k)).length < 2) return;      // not a ground status drop-down
      const hide = SETTINGS.groundStatusHidden || [];
      opts.forEach((o, i) => {
        const want = map[texts[i]];
        if (want && o.getAttribute('label') !== want) o.setAttribute('label', want);
        const off = hide.includes(texts[i]) && !o.selected;      // a status left out of the list, unless it is the current one
        if (o.hidden !== off) o.hidden = off;
      });
    };
    // In case 24Scope uses its own drop-down instead of a <select>: the shown text of its entries.
    const fixDropdown = (dd) => {
      const nodes = [];
      const w = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n);
      const texts = nodes.map((n) => n.nodeValue.trim());
      const done = Object.values(map);
      if (keys.filter((k) => texts.includes(k)).length + done.filter((v) => texts.includes(v)).length < 2) return;
      nodes.forEach((n, i) => { const want = map[texts[i]]; if (want) n.nodeValue = n.nodeValue.replace(texts[i], want); });
      // The list of choices = the element whose children are the entries (at least three of them are statuses).
      // In it: the empty entry is named (NSTS) and the statuses that are left out (ALU) are hidden.
      const hide = SETTINGS.groundStatusHidden || [];
      const none = SETTINGS.groundStatusNone;
      const lists = new Set();
      for (const n of nodes) {
        const entry = n.parentElement, list = entry && entry.parentElement;
        if (!list || !dd.contains(list) || lists.has(list)) continue;
        const kids = [...list.children];
        if (kids.filter((k) => done.includes((k.textContent || '').trim())).length >= 3) lists.add(list);
      }
      for (const list of lists) {
        for (const k of list.children) {
          const t = (k.textContent || '').trim();
          if (none && t === '' && !k.children.length) k.textContent = none;
          const off = hide.includes(t);
          if (k.hasAttribute('data-es-hide') !== off) { if (off) k.setAttribute('data-es-hide', ''); else k.removeAttribute('data-es-hide'); }
        }
      }
    };
    const DD = '.dropdown-wrapper';
    const fix = (root) => {
      if (!root || root.nodeType !== 1) return;
      if (root.tagName === 'SELECT') fixSelect(root);
      else if (root.tagName === 'OPTION' && root.parentElement && root.parentElement.tagName === 'SELECT') fixSelect(root.parentElement);
      else if (root.querySelectorAll) root.querySelectorAll('select').forEach(fixSelect);
      const own = root.closest && root.closest(DD);
      if (own) fixDropdown(own);
      else if (root.querySelectorAll) root.querySelectorAll(DD).forEach(fixDropdown);
    };
    try {
      new MutationObserver((muts) => {
        for (const mu of muts) {
          if (mu.type === 'characterData') fix(mu.target.parentElement);
          else { fix(mu.target); for (const n of mu.addedNodes) fix(n); }
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
      fix(document.body);
    } catch (e) { /* body not ready */ }
  }

  // ---------- Lists: remarks with a leading dot (display only) ----------
  // An editable remark is an <input>; its value must stay 24Scope's own (with the slash), so the slash is
  // only pushed out of sight and a dot is painted in its place. While you edit the field you see the real text.
  function setupRemarkDot() {
    if (!SETTINGS.remarkDot || window.__dutchRemarkDot) return;
    window.__dutchRemarkDot = true;
    const LISTS = '[data-tutorial~="departure-list"], [data-tutorial~="arrival-list"], .window';
    const tick = () => {
      try {
        const active = document.activeElement;
        for (const inp of document.querySelectorAll('input')) {
          const type = (inp.getAttribute('type') || 'text').toLowerCase();
          if (type !== 'text' || !inp.closest(LISTS)) continue;
          const on = /^[\/\\]/.test(inp.value) && inp !== active;
          if (on !== inp.hasAttribute('data-es-rmkdot')) { if (on) inp.setAttribute('data-es-rmkdot', ''); else inp.removeAttribute('data-es-rmkdot'); }
        }
        // A remark shown as plain text (not editable).
        for (const list of document.querySelectorAll('[data-tutorial~="departure-list"], [data-tutorial~="arrival-list"]')) {
          const w = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            if (/^\s*[\/\\]\S/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\/\\]/, '.');
          }
        }
      } catch (e) {}
    };
    setInterval(tick, 400);
  }

  // ---------- Own font (drag a .ttf / .otf onto the page) ----------
  // The font is stored in this browser (IndexedDB) and loaded on every visit. It is never uploaded anywhere.
  const FONT_DB = 'dutch-vacc-24scope', FONT_STORE = 'files', FONT_KEY = 'font', FONT_FAMILY = 'DutchVaccFont';
  function fontDb() {
    return new Promise((ok, fail) => {
      const req = indexedDB.open(FONT_DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(FONT_STORE);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error);
    });
  }
  async function fontStored(value) {
    const db = await fontDb();
    return new Promise((ok, fail) => {
      const tx = db.transaction(FONT_STORE, value === undefined ? 'readonly' : 'readwrite');
      const st = tx.objectStore(FONT_STORE);
      const req = value === undefined ? st.get(FONT_KEY) : st.put(value, FONT_KEY);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error);
    });
  }
  let fontFace = null, fontOn = false;
  // Radar text in the own font: narrower (customFontWidth) and on whole pixels (customFontSharp).
  // measureText is scaled the same way, so 24Scope lays tags out and hit-tests them on the narrower text.
  function setupFontDrawing() {
    const sx = Number(SETTINGS.customFontWidth) || 1, snap = !!SETTINGS.customFontSharp;
    if ((sx === 1 && !snap && !SETTINGS.customFontCrisp) || window.__dutchFontDraw) return;
    window.__dutchFontDraw = true;
    const P = CanvasRenderingContext2D.prototype, measure = P.measureText, fill = P.fillText;
    const ours = (c) => fontOn && String(c.font).indexOf(FONT_FAMILY) >= 0;
    const pxOf = (c) => parseFloat((String(c.font).match(/([\d.]+)px/) || [])[1]) || 12;
    // Narrower text = less space between the letters (the letters themselves keep their full shape and strokes).
    // The font is monospaced (0.6 em per letter), so a width factor sx takes (1 - sx) * 0.6 em off every letter.
    const hasSpacing = 'letterSpacing' in P;
    const spacing = (c) => (sx === 1 ? 0 : -(1 - sx) * 0.6 * pxOf(c));
    const withSpacing = (c, fn) => {
      if (!hasSpacing || sx === 1) return fn();
      const old = c.letterSpacing;
      c.letterSpacing = spacing(c).toFixed(2) + 'px';
      try { return fn(); } finally { c.letterSpacing = old; }
    };
    P.measureText = function (text) {
      if (!ours(this)) return measure.call(this, text);
      const m = withSpacing(this, () => measure.call(this, text));
      if (hasSpacing || sx === 1) return m;
      const o = {};                                          // no letterSpacing in this browser: scale the width instead
      for (const k in m) o[k] = m[k];
      for (const k of ['width', 'actualBoundingBoxLeft', 'actualBoundingBoxRight']) o[k] = m[k] * sx;
      return o;
    };
    // Crisp text: each text is drawn once on a small canvas, its soft edges are made steeper (or fully hard),
    // and that picture is reused for as long as the text, font and colour stay the same.
    const level = (v) => Math.max(0, Math.min(1, v === true ? 1 : Number(v) || 0));
    const mid = Number(SETTINGS.customFontCrispLevel) || 0.42;
    const makeCurve = (strength) => {
      const lo = 255 * mid * strength, hi = 255 * (mid + (1 - mid) * (1 - strength));
      const curve = new Uint8ClampedArray(256);
      for (let a = 0; a < 256; a++) curve[a] = hi <= lo ? (a >= lo ? 255 : 0) : Math.round(Math.max(0, Math.min(1, (a - lo) / (hi - lo))) * 255);
      return curve;
    };
    const groundLevel = level(SETTINGS.customFontCrisp);
    const airLevel = SETTINGS.customFontCrispAir == null ? groundLevel : level(SETTINGS.customFontCrispAir);
    const curves = { g: makeCurve(groundLevel), a: makeCurve(airLevel) };
    // Ground tags set window.__tagOnGround while 24Scope draws them; all other radar text counts as airborne.
    const kindNow = (c) => (window.__tagOnGround && pxOf(c) === window.__tagFontPx ? 'g' : 'a');
    const crispFor = (kind) => (kind === 'g' ? groundLevel : airLevel) > 0;
    const cache = new Map();
    const drawPlain = (c, text, x, y, rest) => {
      if (hasSpacing || sx === 1) return withSpacing(c, () => fill.call(c, text, x, y, ...rest));
      c.save(); c.translate(x, y); c.scale(sx, 1); fill.call(c, text, 0, 0, ...rest); c.restore();
    };
    const crispImage = (ctx, text, kind) => {
      const key = kind + '|' + ctx.font + '|' + ctx.fillStyle + '|' + ctx.textAlign + '|' + ctx.textBaseline + '|' + text;
      let hit = cache.get(key);
      if (hit) return hit;
      const px = pxOf(ctx);
      const pad = 2, w = Math.ceil(P.measureText.call(ctx, text).width) + pad * 2 + 2, h = Math.ceil(px * 1.9) + pad * 2;
      const al = ctx.textAlign, bl = ctx.textBaseline;
      const ax = al === 'center' ? Math.round(w / 2) : (al === 'right' || al === 'end') ? w - pad : pad;
      const ay = (bl === 'top' || bl === 'hanging') ? pad : bl === 'middle' ? Math.round(h / 2) : pad + Math.ceil(px * 1.3);
      const c = document.createElement('canvas');
      c.width = Math.max(1, w); c.height = Math.max(1, h);
      const g = c.getContext('2d');
      g.font = ctx.font; g.textAlign = al; g.textBaseline = bl; g.fillStyle = ctx.fillStyle;
      drawPlain(g, text, ax, ay, []);
      const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
      const curve = curves[kind];
      for (let i = 3; i < d.length; i += 4) d[i] = curve[d[i]];
      g.putImageData(img, 0, 0);
      hit = { c, ax, ay };
      if (cache.size > 4000) cache.clear();
      cache.set(key, hit);
      return hit;
    };
    P.fillText = function (text, x, y, maxWidth) {
      if (!ours(this)) return fill.apply(this, arguments);
      const kind = kindNow(this), crisp = crispFor(kind);
      if (snap || crisp) { x = Math.round(x); y = Math.round(y); }
      if (crisp && maxWidth === undefined) {
        const im = crispImage(this, String(text), kind);
        return this.drawImage(im.c, x - im.ax, y - im.ay);
      }
      return drawPlain(this, text, x, y, maxWidth === undefined ? [] : [maxWidth]);
    };
  }
  async function applyFont(data) {
    const face = new FontFace(FONT_FAMILY, data);
    await face.load();                                   // throws when the file is not a usable font
    if (fontFace) document.fonts.delete(fontFace);
    document.fonts.add(face);
    fontFace = face;
    fontOn = true;
    document.documentElement.setAttribute('data-es-font', '');
  }
  function toast(text) {
    try {
      const t = document.createElement('div');
      t.textContent = text;
      t.style.cssText = 'position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:99999;padding:6px 12px;' +
        'background:#0B4136;color:#E6F0EC;border:1px solid #8A8F8E;font:12px monospace;white-space:nowrap;pointer-events:none';
      (document.body || document.documentElement).appendChild(t);
      setTimeout(() => t.remove(), 3500);
    } catch (e) {}
  }
  function setupFont() {
    if (!SETTINGS.customFont || window.__dutchFont) return;
    window.__dutchFont = true;
    setupFontDrawing();
    fontStored().then((v) => { if (v && v.data) return applyFont(v.data); })
      .catch((e) => console.warn(LOG + ' stored font could not be loaded', e));
    const fontFile = (f) => f && /\.(ttf|otf|woff2?)$/i.test(f.name || '');
    const maybeFont = (dt) => dt && [...(dt.items || [])].some((i) => i.kind === 'file' && (!i.type || /font|ttf|otf|woff|octet/.test(i.type)));
    window.addEventListener('dragover', (e) => { if (maybeFont(e.dataTransfer)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }, true);
    window.addEventListener('drop', async (e) => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (!files || !files.length || !maybeFont(e.dataTransfer)) return;
      e.preventDefault();
      e.stopPropagation();
      const f = [...files].find(fontFile);
      if (!f) { toast('Not a font file (.ttf, .otf or .woff)'); return; }
      try {
        const data = await f.arrayBuffer();
        await applyFont(data);
        await fontStored({ name: f.name, data });
        toast('Font ' + f.name + ' is now used for 24Scope');
      } catch (err) {
        console.warn(LOG + ' font not loaded', err);
        toast('Could not use ' + f.name + ' as a font');
      }
    }, true);
  }

  // ---------- Value lists (CFL / ASP / AHDG / ARC / XFL) as in EuroScope ----------
  // 24Scope draws the list and handles every click; this only re-arranges what is shown:
  // callsign on top with the list name under it, the values, then CA / VA (and Clear) at the bottom.
  // CA is 24Scope's own ILS clearance renamed; VA gives the same clearance and remembers it as VA, so the tag
  // shows VA. Other controllers see 24Scope's ILS clearance either way.
  window.__caVa = window.__caVa || new Map();
  const VALUE_KIND = /^(.*\S)\s+(CFL|ASP|AHD|ARC|XFL)$/;
  const VALUE_LABEL = { CFL: 'CFL', ASP: 'ASP', AHD: 'AHDG', ARC: 'ARC', XFL: 'XFL' };
  const isValue = (t) => /^(A\d{2,3}|\d{2,3}|FL\d{2,3}|R\d{1,2})$/.test(t);
  function valueList(popup, info) {
    const flag = (el, name, on) => { if (el.hasAttribute(name) !== on) { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); } };
    const span = popup.querySelector(':scope > .title span');
    const listItems = info.filter((i) => !i.b.classList.contains('pinned'));
    const on = listItems.filter((i) => isValue(i.text)).length >= 3;
    let label = popup.querySelector(':scope > .es-vlabel');
    let va = popup.querySelector(':scope > .es-va');
    if (!on) {
      flag(popup, 'data-es-values', false);
      if (label) label.remove();
      if (va) va.remove();
      return;
    }
    flag(popup, 'data-es-values', true);
    // Title: callsign on top, the list name on its own line under it.
    const m = span && VALUE_KIND.exec((span.textContent || '').trim());
    if (m) {
      span.textContent = m[1];
      popup.__esCallsign = m[1];
      if (!label) { label = document.createElement('div'); label.className = 'es-vlabel'; popup.appendChild(label); }
      label.textContent = VALUE_LABEL[m[2]] || m[2];
    }
    const callsign = popup.__esCallsign || (span ? span.textContent.trim() : '');
    // Scroll arrows: the one before the first value goes above the values, the other one below.
    const first = listItems[0] && listItems[0].b;
    for (const ar of popup.querySelectorAll(':scope > .arrow')) {
      const up = !!first && !!(ar.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
      flag(ar, 'data-es-up', up); flag(ar, 'data-es-down', !up);
    }
    // CA instead of ILS (still 24Scope's own button and click), VA next to it.
    let ca = null;
    for (const i of info) {
      if (!i.b.classList.contains('pinned')) continue;
      const orig = i.b.__esLabel || i.text;
      if (/^ILS\b/.test(orig)) {
        if (!i.b.__esLabel) i.b.__esLabel = orig;
        if (i.text !== 'CA') i.span.textContent = 'CA';
        ca = i.b;
        if (!i.b.__esCaHook) {
          i.b.__esCaHook = true;
          i.b.addEventListener('click', () => { if (!popup.__esVa) window.__caVa.set(callsign, 'CA'); popup.__esVa = false; }, true);
        }
      } else if (orig === 'Clear' && !i.b.__esClearHook) {
        i.b.__esClearHook = true;
        i.b.addEventListener('click', () => window.__caVa.delete(popup.__esCallsign || ''), true);
      }
    }
    if (!ca) { if (va) va.remove(); return; }
    if (!va) {
      va = document.createElement('button');
      va.type = 'button';
      va.className = 'item pinned es-va';
      va.innerHTML = '<span>VA</span>';
      va.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = popup.querySelector(':scope > button.pinned:not(.es-va)[data-es-ca]') || ca;
        window.__caVa.set(popup.__esCallsign || callsign, 'VA');
        popup.__esVa = true;
        target.click();
      });
      va.addEventListener('pointerdown', (e) => e.stopPropagation());
    }
    ca.setAttribute('data-es-ca', '');
    if (ca.nextElementSibling !== va) ca.insertAdjacentElement('afterend', va);
  }

  // ---------- Aircraft menu with a "More" row (EuroScope style) ----------
  // 24Scope draws the menu itself (and keeps handling the clicks); this only re-arranges what is shown:
  // the items listed in callsignMenuMoreItems are tucked away under a "More" row.
  function setupTagMenu() {
    if (!SETTINGS.callsignMenuMore || window.__dutchTagMenu) return;
    window.__dutchTagMenu = true;
    const more = new Set(SETTINGS.callsignMenuMoreItems || []);
    const labels = SETTINGS.callsignMenuLabels || {};
    const process = (popup) => {
      const items = [...popup.querySelectorAll('button.item')];
      const info = items.map((b) => {
        const span = b.querySelector('span') || b;
        const text = (span.textContent || '').trim();
        const original = b.__esLabel || text;
        return { b, span, text, original };
      });
      if (SETTINGS.euroscopeValueLists) valueList(popup, info);
      // Ground status list (title "... STS"): EuroScope names. Only the shown text changes.
      const title = ((popup.querySelector('.title span') || {}).textContent || '').trim();
      if (/ STS$/.test(title) && window.__stsLabels) {
        const hide = SETTINGS.groundStatusHidden || [];
        for (const i of info) {
          let want = window.__stsLabels[i.text];
          if (!want && i.text === 'Clear' && SETTINGS.groundStatusNone) want = SETTINGS.groundStatusNone;
          if (want && i.text !== want) i.span.textContent = want;
          const off = hide.includes(i.text) && !i.b.classList.contains('current');
          if (i.b.hasAttribute('data-es-hide') !== off) { if (off) i.b.setAttribute('data-es-hide', ''); else i.b.removeAttribute('data-es-hide'); }
        }
      }
      // The aircraft menu is the only list with Scratchpad / Flight plan in it.
      const isMenu = info.some((i) => i.original === 'Scratchpad' || i.original === 'Flight plan');
      let moreRow = popup.querySelector(':scope > .es-more');
      // State is kept in data attributes: Vue rewrites an item's class list whenever its hover state changes.
      const flag = (el, name, on) => { if (el.hasAttribute(name) !== on) { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); } };
      if (!isMenu) {
        if (moreRow) moreRow.remove();
        flag(popup, 'data-es-menu', false); flag(popup, 'data-es-open', false);
        for (const i of info) { flag(i.b, 'data-es-more', false); flag(i.b, 'data-es-on', false); }
        return;
      }
      let hidden = 0;
      for (const i of info) {
        if (!i.b.__esLabel) i.b.__esLabel = i.text;
        const orig = i.b.__esLabel;
        const want = labels[orig] || orig;
        if (i.text !== want) i.span.textContent = want;
        const tuck = more.has(orig);
        if (tuck) hidden++;
        flag(i.b, 'data-es-more', tuck);
        flag(i.b, 'data-es-on', orig === 'Unmark');   // a highlighted (marked) aircraft: light bar, as in EuroScope
      }
      flag(popup, 'data-es-menu', true);
      if (!hidden) { if (moreRow) moreRow.remove(); flag(popup, 'data-es-open', false); return; }
      if (!moreRow) {
        moreRow = document.createElement('div');
        moreRow.className = 'item es-more';
        moreRow.innerHTML = '<span class="es-more-arrow">\u25B2</span><span>More</span>';
        const arrow = moreRow.firstChild;
        const set = (open) => { flag(popup, 'data-es-open', open); arrow.textContent = open ? '\u25BC' : '\u25B2'; };
        moreRow.addEventListener('mouseenter', () => set(true));
        moreRow.addEventListener('click', (e) => { e.stopPropagation(); set(!popup.hasAttribute('data-es-open')); });
        moreRow.addEventListener('pointerdown', (e) => e.stopPropagation());
        popup.appendChild(moreRow);
      }
    };
    const start = () => {
      try {
        new MutationObserver((muts) => {
          const seen = new Set();
          for (const mu of muts) {
            const t = mu.target && mu.target.nodeType === 1 ? mu.target : mu.target && mu.target.parentElement;
            const p = t && t.closest ? t.closest('.tag-popup') : null;
            if (p) seen.add(p);
            for (const n of mu.addedNodes) {
              if (n.nodeType !== 1) continue;
              if (n.classList && n.classList.contains('tag-popup')) seen.add(n);
              else if (n.querySelectorAll) n.querySelectorAll('.tag-popup').forEach((x) => seen.add(x));
            }
          }
          seen.forEach((p) => { if (p.isConnected) process(p); });
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
      } catch (e) { /* body not ready */ }
    };
    start();
  }

  window.__topskyBuild = builder;
  window.__topskyPatchBundle = patchBundle;
  if (window.__topskyTestMode) window.__topskyTest = { addCss, setupTagMenu, setupStatusNames, setupRemarkDot, setupFont, setupVatukDrawing, VATUK };

  // ---------- Loader ----------
  // Works no matter when Tampermonkey injects this script (before, during or after page parsing):
  //  1. window.stop() cancels the original bundle if it is still loading.
  //  2. The page HTML is fetched again and the DOM is rebuilt by hand (NOT with document.write, which
  //     the browser silently ignores after window.stop() aborted the parser -> the old white screen).
  //  3. A possibly already-running original app is unmounted and its container replaced, so the
  //     patched bundle never mounts on top of it (-> the black screen in 0.31.0).
  //  4. If patching fails the original bundle is loaded; if nothing renders at all, the normal site
  //     is loaded once without the script.
  const BUNDLE_RE = /\/assets\/index-[\w-]+\.js(?:[?#]|$)/;

  async function run() {
    window.stop();
    installTheme();
    setupFont();
    setupVatukDrawing();
    const html = await fetch(location.href, { cache: 'no-store' }).then((r) => r.text());
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const tag = [...doc.querySelectorAll('script[src]')].find((s) => BUNDLE_RE.test(s.getAttribute('src') || ''));
    if (!tag) throw new Error('main bundle not found in page HTML');
    const bundleUrl = new URL(tag.getAttribute('src'), location.href).href;
    tag.remove();

    let moduleUrl = bundleUrl;
    let report = null;
    try {
      const original = await fetch(bundleUrl).then((r) => r.text());
      const patched = patchBundle(original);
      report = patched.report;
      const base = new URL('./', bundleUrl).href;
      // Sibling chunks import relatively; make them absolute so the blob: module can resolve them.
      const fixed = patched.src.replace(/(from\s*|import\s*\(\s*)(['"])\.\//g, `$1$2${base}`);
      moduleUrl = URL.createObjectURL(new Blob([fixed], { type: 'text/javascript' }));
    } catch (e) {
      console.error(LOG + ' patch failed, loading the original bundle instead', e);
    }

    // Shut down an original app that already started (late injection).
    try {
      document.querySelectorAll('[data-v-app]').forEach((el) => { if (el.__vue_app__) el.__vue_app__.unmount(); });
    } catch (e) { /* a broken app cannot unmount; its container is replaced below anyway */ }

    // Rebuild the document from the fetched HTML. innerHTML creates fresh elements (no stale Vue state).
    let root = document.documentElement;
    if (!root) { root = document.createElement('html'); document.appendChild(root); }
    if (!document.head) root.insertBefore(document.createElement('head'), root.firstChild);
    if (!document.body) root.appendChild(document.createElement('body'));
    for (const a of doc.documentElement.attributes) root.setAttribute(a.name, a.value);
    for (const a of doc.body.attributes) document.body.setAttribute(a.name, a.value);
    document.head.innerHTML = doc.head.innerHTML;
    document.body.innerHTML = doc.body.innerHTML;
    // Scripts created through innerHTML never run: re-create the executable ones (data blocks stay as they are).
    document.querySelectorAll('script').forEach((old) => {
      const type = (old.getAttribute('type') || '').toLowerCase();
      if (type && type !== 'module' && type !== 'text/javascript') return;
      const fresh = document.createElement('script');
      for (const a of old.attributes) fresh.setAttribute(a.name, a.value);
      fresh.textContent = old.textContent;
      old.replaceWith(fresh);
    });

    const s = document.createElement('script');
    s.type = 'module';
    s.src = moduleUrl;
    document.head.appendChild(s);

    window.__topskyBuild = builder;
    addCss();
    setupKeys();
    setupHold();
    setupTagMenu();
    setupGroundExpand();
    setupStatusNames();
    setupRemarkDot();
    if (report) console.info(LOG + ' patch report:\n' + report.join('\n'));

    // Watchdog: if the app still has not rendered anything, load the normal site once.
    setTimeout(() => {
      const app = document.querySelector('[data-v-app]');
      if (app && app.children.length) return;
      console.error(LOG + ' app did not render, reloading without the script');
      try { sessionStorage.setItem('topskySkip', '1'); } catch (e) {}
      location.reload();
    }, 15000);
  }

  if (window.__topskyTestMode) return;

  // Set by the fallbacks below/above: load the normal site once instead of a blank page.
  let skip = false;
  try { skip = sessionStorage.getItem('topskySkip') === '1'; sessionStorage.removeItem('topskySkip'); } catch (e) {}
  if (skip) return;

  run().catch((e) => {
    console.error(LOG + ' failed, reloading without patch', e);
    try { sessionStorage.setItem('topskySkip', '1'); } catch (e2) {}
    location.reload();
  });
})();
