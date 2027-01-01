// ==UserScript==
// @name         24Scope – Dutch vACC / TopSky style
// @namespace    https://24scope.zedruc.net/
// @version      0.34.38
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
// 0.34.38
// - Works again with the new 24Scope build: the site is now split into several files, and every one of them is patched
// - Tag box, ground tags, sector lines, heading tool and heading lines fitted to the changed drawing code of 24Scope
// 0.34.37
// - Heading lines (hold the AHDG field): the assigned heading is a solid cyan line and the heading actually flown a cyan dashed line, as on the radar picture
// 0.34.36
// - Own font: no longer squeezed too narrow. The extra narrowing is off by default (customFontWidth 1.0), so a real EuroScope font keeps its own width. Lower customFontWidth to narrow a wide font again
// 0.34.35
// - Sector indicator next to the callsign shows the short station code (IBCC_CTR -> BCC), or the next station while you have the track, with its frequency during a handoff
// 0.34.34
// - Stand: as observer 24Scope is asked to save only once, not for every aircraft, so there is no longer a stack of "Observers cannot make changes" messages
// 0.34.33
// - Departure list: the stand of a departure standing still on the ground is filled in from 24Scope's airport map (shown grey as observer, saved as controller)
// 0.34.32
// - Aircraft menu: Free is the first item under More
// 0.34.31
// - Aircraft menu: a "Free" item under More, which does the same as Release
// - Fix: the page could freeze when a status name was rewritten to the same text
// 0.34.30
// - Tag lists and menus show 11 rows before they scroll (was 15), so they are smaller
// - Dutch vACC theme selected again when the VATUK NODE theme was still active
// 0.34.29
// - Tag lists and menus near the bottom of the screen move up so they stay above the Windows taskbar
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
  const LOG = EDITION === 'vatuk' ? '[VATUK NODE]' : EDITION === 'vatger' ? '[VATGER Langen]' : '[Dutch tags]';
  // Only one of the two scripts may run (both rebuild the page); the first one wins.
  if (window.__24scopeStyleScript) { console.warn(LOG + ' not started: the ' + window.__24scopeStyleScript + ' script already runs. Turn one of them off in Tampermonkey.'); return; }
  window.__24scopeStyleScript = EDITION === 'vatuk' ? 'VATUK NODE' : EDITION === 'vatger' ? 'VATGER Langen' : 'Dutch vACC';

  // ---------- Settings ----------
  const SETTINGS = {
    tagStyle: EDITION,            // the tag layout: 'dutch' (Dutch vACC EuroScope), 'vatuk' (VATSIM UK NODE) or null (24Scope's own layout)
    // VATUK NODE style (tagStyle 'vatuk'): colours of the tags, the radar symbol, the history trail and the vSMR-style ground tags.
    vatuk: {
      assumed: '#8CE0B1',         // tags you have assumed
      inAirspace: '#D2C6A8',      // tags inside your airspace that you have not assumed
      other: '#9A9A9A',           // tags outside your airspace
      level: '#E5A060',           // requested level (RFL, the cruise level from the flight plan) on line 2
      transitionAlt: 3000,        // TA: a climbing aircraft above this shows a flight level
      transitionLevel: 40,        // TL (FL040): below it levels show as an altitude (A35), from it as a flight level (040); also in the CFL / XFL list
      hoverBox: '#00007D',        // dark blue box behind the tag under the cursor
      blipAssumed: '#8CE0B1',     // filled position symbol of an aircraft you have assumed
      blipInAirspace: '#F0E830',  // filled position symbol of an aircraft in your airspace that you have not assumed
      blip: '#FFFFFF',            // filled position symbol of the other aircraft, and of any aircraft whose tag is under the cursor
      trail: '#E8A300',           // history trail (short diagonal strokes)
      trailStrokeLength: 4,       // length of each trail stroke in pixels; shorter = more space between them
      headingLineColor: '#B8E6C8', // hold the AHDG field: the assigned heading as a solid light green line
      headingFlownColor: '#E6E6E6', // ... and the heading actually flown as a light grey line with long dashes
      headingFlownDash: [11, 6],
      speedInTens: false,         // ground speed as G253 (NODE); true = G25 (tens of knots)
      groundDepBg: '#2832C8',     // vSMR: departures on the ground, white text on blue
      groundArrBg: '#5A3420',     // vSMR: arrivals on the ground, white text on orange-brown
      groundText: '#FFFFFF',
      groundIcon: '#FFF249',      // vSMR: yellow aircraft icons on the ground (turn on 'aircraft icons' in 24Scope's radar settings)
      sectorLines: '#5A5A5A',     // dashed sector lines
      popupRows: 11,              // rows in the menus and value lists before they scroll (the Dutch style uses popupRows)
      groundTagFontScale: 1.0,    // text of ground tags this many times the tag font size (the Dutch style uses groundTagFontScale)
      keepOwnTags: true,          // tags 24Scope hides stay visible for aircraft that are yours or in a handoff
      headingList360: true,       // AHDG list: 360 at the top as well as at the bottom
      speedPlusMinus: true,       // "-" and "+" behind the speeds in the ASP list: 22- = 220 or less, 22+ = 220 or more (shown on your screen only)
      tagScroll: false,           // false: scrolling over a tag does not change the cleared level (or the speed); the mouse wheel zooms the map as usual
      toolColor: '#A0A0A0',       // heading / QDM tool: the same tool as in the Dutch style, but a grey dashed line and grey labels
      toolDash: [3, 4],
      qdmHold: true,              // QDM as in EuroScope: double-click on the map and keep the button down on the second click, drag, let go = gone
      qdmKeepKey: 'altKey',       // hold this key while double-clicking for a QDM line that stays: 'altKey' (Alt), 'ctrlKey' or 'shiftKey' (24Scope's own; Shift is often push-to-talk)
      // Departure / arrival list in the VATUK SMR colours (Startup List / Sector Inbound List): black, white header,
      // each column in its own colour. Columns are found by their header text.
      lists: true,
      listBg: '#000000', listRowHover: '#505050', listTitleBg: '#0B4136', listTitleText: '#CFE3DD', listHeader: '#E6F2EF',
      listColumns: {
        callsign: '#FFFFFF',      // C/S
        type: '#5DBE4A',          // A/C
        stand: '#5DBE4A',         // stand
        // Squawk (SSR / ASSR) as in EuroScope: green when the pilot has set the assigned code, red when not.
        // When that cannot be checked the squawk keeps 24Scope's own colour.
        squawkOk: '#5DBE4A',
        squawkBad: '#E03C3C',
        status: '#E8873A',        // STS (PUSH, TAXI ...)
        remark: '#E8873A',        // scratchpad
        route: '#E8873A',         // SID / STAR / RWY / initial altitude / CFL
        airport: '#DCE6F0',       // ADEP / ADES / RFL / flight rules
        other: '#C8C8C8',
      },
    },
    // VATGER Langen Radar style (tagStyle 'vatger', TopSky COOPANS): light grey radar, tags coloured by state.
    vatger: {
      assumed: '#000000',         // tags you have assumed (and transfer initiated)
      notified: '#0F78C8',        // tags in your airspace that you have not assumed (notified / coordinated)
      unconcerned: '#C87DAA',     // tags outside your airspace
      optional: '#8C8C8C',        // grey items: climb rate, values not set yet, items shown only while hovered
      sectorIndicator: '#0F78C8', // SI: next sector / unit (short code like BCC)
      runway: '#008C00',          // confirmed arrival runway
      warning: '#FAA200',         // L / H / J wake category, warnings
      sqi: '#9B9B00',             // squawk indicator line
      groundDep: '#2840B0',       // departure ground tags (blue)
      groundArr: '#6B6B3A',       // arrival ground tags (olive)
      // Ground status names (24Scope's own value is still what is sent). STBY = no status; DEICE has no 24Scope status.
      groundStatusLabels: { SU: 'SUG', PB: 'PBG', TX: 'TXG', ALU: 'ALU', DEP: 'DEP' },
      groundStatusNone: 'STBY',
      // Departure / arrival lists: light TopSky window, black text, the route items in green.
      listColumns: { callsign: '#000000', type: '#000000', stand: '#000000', squawkOk: '#505050', squawkBad: '#D99A00',
        status: '#000000', remark: '#000000', route: '#2E8B2E', airport: '#000000', other: '#000000' },
      groundIcon: '#000000',
      sectorLines: '#9A9A9A',
      qdmColor: '#3C7A3C',        // QDM / measuring line and its label (TopSky: 275°/8.7/3')
      headingColor: '#3C7A3C',    // heading tool and heading line
      // Airport ground map as at Frankfurt: grass #E3E3E3, taxiways and aprons #D1D1D1, runways #B4B4B4, buildings #C2C2C2.
      // 24Scope colour (as the console lists it, see below) -> Frankfurt colour. Fill this in from the console line
      // "[VATGER Langen] ground map colours" (zoom in on an airport, wait 30 seconds, press F12).
      groundColorMap: { '#353535': '#D1D1D1', '#0e0e0e': '#C2C2C2', '#4e4e4e': '#B4B4B4' },
      groundIconAlpha: 0.35,
      autoStand: true,            // fill in the stand of a departure standing still on the ground, from the stand numbers on the airport map
      standLocalTest: false,      // TEST only: show the found stand as a real (black) value in your own departure list, without sending anything to the server. For checking that the stand finder works while you are observing. Leave false in normal use
      standMaxDistance: 8,        // how far (in airport map units) an aircraft may be from the stand number
      groundImageFilter: 'invert(1) hue-rotate(180deg)',   // makes 24Scope's dark airport pictures light (null = leave them dark)      // aircraft icons on the ground: faint, in the colour of the tag
      // Until that is filled in: dark grey fills (24Scope's dark ground map) are made light automatically, the darkest
      // as taxiway / apron, the middle ones as buildings, the lightest as runway. false = leave 24Scope's colours.
      autoGroundColours: true,
      speedDigits: 2,             // ground speed in the tag as 26 (= 260 kt); 3 = 260
      transitionLevel: 70,        // below FL070 levels show as an altitude (A48)
      popupRows: 11,
      groundTagFontScale: 1.0,    // ground tag text the same size as the airborne tags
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
    customFontWidth: 1.0,         // radar text in your own font takes this much of its normal width (1 = the font's own width, best for a real EuroScope font). Below 1 narrows a wide font by taking space out between the letters, so they keep their shape
    customFontSharp: true,        // radar text in your own font is put on whole pixels, which makes it sharper
    customFontCrisp: 0.5,         // edges of GROUND tag text in your own font: 0 = soft (browser), 1 = hard pixels like EuroScope, in between = sharper but smooth
    customFontCrispAir: 0.2,      // the same for AIRBORNE tags and other radar text (smaller text looks blocky sooner, so softer by default)
    customFontCrispLevel: 0.42,   // the middle of the edge: how much of a pixel the letter must cover to count as letter (lower = bolder letters)
    installTheme: true,           // add this script's colour theme ("Dutch vACC" or "VATUK NODE") to 24Scope's theme list
    selectThemeOnce: true,        // switch to that theme the first time (you can change it again in 24Scope)
    euroscopeWindows: true,       // EuroScope-style list windows, and the tag lists / menus in the TopSky colours
    callsignMenuRightClickOnly: true, // the aircraft menu opens with a RIGHT click on the callsign only; a left-click does nothing, so double-clicking a ground callsign just expands the tag
    callsignMenuMore: true,
    menuFree: true,               // a "Free" item under More in the aircraft menu: does the same as Release
    // Stand (departure list): fill in the stand of a departure standing still on the ground, read from the stand
    // numbers on 24Scope's airport map. Works in every style. As ground / delivery it is saved and shared; as
    // observer it is only shown in grey on your own screen.
    autoStand: true,
    standMaxDistance: 8,          // how far (in airport map units) an aircraft may be from a stand number
    standLocalTest: false,        // TEST only: show the found stand as a value in your own list, nothing sent to the server (for checking while observing). Leave false in normal use
    siStationCode: true,          // sector indicator: show the short code of the station that has the track (IBCC_CTR -> BCC), or the next station while you have it
    siFrequency: true,            // show the next frequency next to that code during a handoff (BCC 128.600)
    // Items of the aircraft menu that go under "More" (24Scope's own labels); everything else stays on top.
    callsignMenuMoreItems: ['STAR', 'XFL', 'ARC', 'Status', 'Stand', 'Runway', 'SID', 'Scratchpad', 'Flight plan'],
    // Shorter EuroScope names for some items (24Scope label -> shown label).
    callsignMenuLabels: { 'Scratchpad': 'RMK', 'Flight plan': 'FPL', 'Mark': 'Highlight', 'Unmark': 'Highlight' },
    remarkDot: true,              // show a remark with a leading dot (.B35) instead of 24Scope's slash (/B35), in the tags and in the lists
    tagPlaceholders: false,       // false: the empty XFL / ARC / STAR / RMK items are NOT shown in the hovered tag (set them from the aircraft menu, under More); true: show them in the tag as 24Scope does
    euroscopeValueLists: true,    // CFL / ASP / AHDG / ARC / XFL lists as in EuroScope: narrow, callsign and list name on top, CA / VA instead of ILS at the bottom
    valueListWidth: 80,           // width of those lists in pixels (24Scope: 130)
    popupKeepOnScreen: true,      // tag lists and menus are moved up / left so they stay above the Windows taskbar and inside the screen
    popupRows: 11,                // rows in 24Scope's tag lists and menus before they scroll (24Scope: 9)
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
    headingAssignedColor: '#19E6E6', // Dutch vACC: colour of the solid assigned-heading (AHDG) line (cyan, as on the radar picture). VATUK and VATGER keep their own assigned colour
    headingFlownColor: '#19E6E6', // the heading actually flown: colour of its dashed line, used in every edition (cyan)
    headingFlownDash: [14, 7],    // dash pattern of that flown-heading line: long dashes with a short gap
    headingFlownWidth: 1.5,       // thickness of the flown-heading dashed line
    valueListRightClickOnly: true, // the CFL / ASP / AHD / ARC / XFL lists open with the RIGHT mouse button only; a left-click on those items does nothing (dragging the heading for a vector still works)
    previewAssume: true,          // observer-only VISUAL preview: right-click the callsign and pick Assume (or hover the tag and press A / Tab) to show its tag as assumed, and Release to undo. Sends nothing to the server.
    observerMenus: true,          // show the right-click aircraft menu (assume / vector / direct-to ...) even as observer; its Assume drives the preview, nothing is sent to the server.
    keybinds: true,               // keyboard shortcuts while the cursor is over a tag
    keyAssume: ['a', 'tab'],      // hover a tag + press to toggle preview-assume (mint / white)
    keyFlightplan: ['f'],         // hover a tag + press to open its flightplan window (experimental)
  };

  const VATUK = SETTINGS.tagStyle === 'vatuk';
  const V = SETTINGS.vatuk || {};
  const VATGER = SETTINGS.tagStyle === 'vatger';
  const G = SETTINGS.vatger || {};
  const STAND = {
    on: (VATGER && G.autoStand !== undefined ? G.autoStand : SETTINGS.autoStand) !== false,
    maxDistance: (VATGER && G.standMaxDistance) || SETTINGS.standMaxDistance || 8,
    localTest: (VATGER && G.standLocalTest !== undefined ? G.standLocalTest : SETTINGS.standLocalTest) === true,
  };
  if (VATGER) {
    SETTINGS.groundIconColor = G.groundIcon || SETTINGS.groundIconColor;
    SETTINGS.groundDepColor = G.groundDep; SETTINGS.groundArrColor = G.groundArr; SETTINGS.groundTextColor = '#000000';
    SETTINGS.hoverBlipColor = null;
    if (G.popupRows) SETTINGS.popupRows = G.popupRows;
    if (G.groundTagFontScale) SETTINGS.groundTagFontScale = G.groundTagFontScale;
    // TopSky crosshair: a plain black plus, no white rim.
    if (SETTINGS.headingTool) SETTINGS.headingTool = { ...SETTINGS.headingTool, color: G.headingColor, qdmColor: G.qdmColor, crossBorder: 0, crossWidth: 2.5, crossArm: 10 };
    if (SETTINGS.sectorLines) SETTINGS.sectorLines = { color: G.sectorLines, dash: [] };
    SETTINGS.headingHoldColor = G.headingColor;
    SETTINGS.groundStatusLabels = G.groundStatusLabels; SETTINGS.groundStatusNone = G.groundStatusNone; SETTINGS.groundStatusHidden = [];
    Object.assign(V, { lists: true, listBg: '#C3C3B9', listRowHover: '#DCDCD6', listTitleBg: '#0B4136', listTitleText: '#CFE3DD',
      listHeader: '#000000', listColumns: G.listColumns });
  }
  if (VATUK) {
    SETTINGS.groundIconColor = V.groundIcon || SETTINGS.groundIconColor;
    if (V.popupRows) SETTINGS.popupRows = V.popupRows;
    if (V.groundTagFontScale) SETTINGS.groundTagFontScale = V.groundTagFontScale;
    if (SETTINGS.headingTool && V.toolColor) SETTINGS.headingTool = { ...SETTINGS.headingTool, color: V.toolColor, qdmColor: V.toolColor };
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

  const VATGER_THEME_NAME = 'VATGER Langen';
  const VATGER_THEME = {
    radar: {
      backgroundColor: '#E5E5E5',
      primaryColor: '#8C8C8C',
      secondaryColor: '#C8C8C8',
      departureTagColor: '#2840B0',   // also the ground position symbol of departures
      arrivalTagColor: '#6B6B3A',
      islandFillColor: '#E5E5E5',
    },
    ui: {
      primaryColor: '#0B4136',
      secondaryColor: '#C3C3B9',
      textPrimary: '#000000',
      textSecondary: '#3C3C3C',
    },
  };
  // VATGER (TopSky COOPANS): light grey windows, lists and menus with black text.
  const VATGER_CSS = `
    /* The green toolbar and window title bars keep white text (the light theme would make it black). */
    .toolbar-wrapper, .toolbar-wrapper *:not(option), .window .title-bar, .window .title-bar * { color: #FFFFFF !important; }
    .toolbar-wrapper option { color: #000 !important; }
    /* Departure list, C column (clearance received): a small black box as in EuroScope, filled in once cleared. */
    td.cleared input[type="checkbox"] { -webkit-appearance: none !important; appearance: none !important; width: 9px !important; height: 9px !important;
      margin: 0 auto !important; padding: 0 !important; border: 1px solid #000 !important; border-radius: 0 !important; background: transparent !important;
      box-shadow: none !important; outline: none !important; cursor: pointer; display: block; }
    td.cleared input[type="checkbox"]:checked { background: #000 !important; }
    td.cleared input[type="checkbox"]::before, td.cleared input[type="checkbox"]::after { display: none !important; content: none !important; }
    .window .content { background: #C3C3B9 !important; color: #000 !important; }
    .window .content table th, .window .content table thead td { color: #000 !important; }
    .window .content, .window .content * { color: #000; }
    .tag-popup { background: #C3C3B9 !important; border: 1px solid #000 !important; color: #000 !important; }
    .tag-popup .title { background: #C3C3B9 !important; color: #000 !important; }
    .tag-popup .item, .tag-popup .arrow, .tag-popup .empty, .tag-popup[data-es-menu] .es-more { background: #C3C3B9 !important; color: #000 !important;
      border-top: 1px solid #9A9A90 !important; }
    .tag-popup .item.current, .tag-popup .item[data-es-on] { background: #DCDCD6 !important; color: #000 !important; }
    .tag-popup .item:hover, .tag-popup .item.active, .tag-popup .arrow:hover, .tag-popup[data-es-menu] .es-more:hover {
      background: #000 !important; color: #FFF !important; }
    .tag-popup[data-es-values] > .es-vlabel { color: #000; border-top-color: #9A9A90; }
    .tag-popup input { background: #E5E5E5 !important; border: 1px solid #000 !important; color: #000 !important; }
  `;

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
      primaryColor: '#0B4136',
      secondaryColor: '#1C1C1C',
      textPrimary: '#E6E6E6',
      textSecondary: '#9AA0A6',
    },
  };

  // VATUK NODE: the aircraft menu and the value lists as the NODE TopSky menus: dark grey panel with a light
  // grey rim, green callsign on top, light text, a white bar with black text on the item under the cursor.
  const VATUK_CSS = `
    /* Window borders, title bars and the toolbar keep the standard EuroScope green of EUROSCOPE_CSS. */
    .window .content { background: #1C1C1C !important; }
    .tag-popup { background: #252525 !important; border: 1px solid #8F8F8F !important; color: #F0F0F0 !important; }
    .tag-popup .title { background: #252525 !important; color: #9CD0B8 !important; }
    .tag-popup .item, .tag-popup .arrow, .tag-popup .empty, .tag-popup[data-es-menu] .es-more { background: #252525 !important; color: #F0F0F0 !important;
      border-top: 1px solid #4A4A4A !important; }
    .tag-popup .item.current, .tag-popup .item[data-es-on] { background: #5C5C5C !important; color: #FFFFFF !important; }
    .tag-popup .item:hover, .tag-popup .item.active, .tag-popup .arrow:hover, .tag-popup[data-es-menu] .es-more:hover {
      background: #FFFFFF !important; color: #000000 !important; }
    .tag-popup[data-es-values] > .es-vlabel { color: #F0F0F0; border-top-color: #4A4A4A; }
    .tag-popup input { background: #1C1C1C !important; border: 1px solid #787878 !important; color: #FFFFFF !important; }
    /* ASP list: "- 220 +", the minus at the left edge and the plus at the right edge of each row. */
    .tag-popup[data-es-asp] .item { position: relative !important; }
    .tag-popup .es-pm-btn { position: absolute; top: 0; bottom: 0; width: 14px; display: flex; align-items: center;
      justify-content: center; font-style: normal; cursor: pointer; }
    .tag-popup .es-pm-btn[data-pm="-"] { left: 1px; }
    .tag-popup .es-pm-btn[data-pm="+"] { right: 1px; }
    .tag-popup .es-pm-btn:hover { background: #3D7994; color: #FFFFFF; }
  `;

  const EUROSCOPE_CSS = `
    input[data-es-standtest] { color: #777 !important; }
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
    .tag-popup[data-es-menu] .item[data-es-more] { order: 4; display: none !important; }
    .tag-popup[data-es-menu] .item.es-free[data-es-more] { order: 3; }   /* Free first under More */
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
    const si1 = siField(a, mine, take('next_sector_indicator'), detail, SETTINGS.sectorItemColor);
    if (si1) row1.push(si1);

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
    // Sector indicator: the short code of the controlling / next station, with its frequency during a handoff.
    const siU = siField(a, mine, take('next_sector_indicator'), detail, null);
    if (siU) row1.push(siU);

    const vs = a.verticalSpeed || 0;
    used.add('vertical_speed');
    const ukLevel = (ft) => ft < vatukTL() ? 'A' + Math.round(ft / 100) : pad(ft / 100, 3);
    // Present level: a climbing aircraft is on standard pressure from the TA, any other one from the TL.
    const alt = a.altitude || 0;
    const onStd = alt >= vatukTL() || (vs > 0 && alt >= (V.transitionAlt || 3000));
    const row2 = [{ ...(take('altitude') || { id: 'altitude' }), text: (vs > 0 ? '↑' : vs < 0 ? '↓' : ' ') + ' ' + (onStd ? pad(alt / 100, 3) : 'A' + Math.round(alt / 100)) }];
    // Requested level (RFL): the cruise level of the flight plan, in orange.
    const rfl = Number(fp.flightlevel || fp.flightLevel || fp.cruisingLevel || 0);
    const rflFt = rfl > 0 ? (rfl < 1000 ? rfl * 100 : rfl) : 0;
    if (rflFt) row2.push({ id: 'requested_level', text: ukLevel(rflFt), color: V.level });
    const ph = detail && !!SETTINGS.tagPlaceholders;
    const optional = (fld, row) => { if (shown(fld) && (!fld.dim || ph)) row.push(fld); };
    optional(take('exit_altitude'), row2);
    let arc = take('assigned_rate');
    if (!shown(arc) && cd.assignedRate > 0) arc = { id: 'assigned_rate', text: 'R' + Math.round(cd.assignedRate / 100) };
    optional(arc, row2);

    const dest = String(fp.arriving || '');
    used.add('destination_aerodrome');
    const gs = a.speed || 0;   // the aircraft's speed as 24Scope gets it (IAS), not the ground speed
    const row3 = [{ ...(take('destination_aerodrome') || { id: 'destination_aerodrome' }), text: dest.slice(-2), dim: false },
      { ...(take('ground_speed') || { id: 'ground_speed' }), text: 'G' + (V.speedInTens ? pad(gs / 10, 2) : pad(gs, 3)) }];
    used.add('aircraft_type'); used.add('wake_turbulence_category'); used.add('heading');

    // Line 4: cleared level (CFL; CA / VA once cleared for the approach), heading, speed.
    const row4 = [];
    const cfl = take('cleared_altitude');
    if (cd.clearedForIls) row4.push({ ...(cfl || { id: 'cleared_altitude' }), text: (window.__caVa && window.__caVa.get(callsignOf(a))) || 'CA', color: undefined, dim: false });
    else if (cd.assignedAltitude > 0) row4.push({ ...(cfl || { id: 'cleared_altitude' }), text: ukLevel(cd.assignedAltitude), color: undefined, dim: false });
    else if (detail) row4.push({ id: 'cleared_altitude', text: 'CFL' });
    // Heading / direct-to: 24Scope's own item text is the one to trust (hovered or not), so the tag never
    // switches between two different fixes. While 24Scope leaves that item empty, the last fix it showed
    // for this aircraft is used, then the assigned direct, then AHDG while hovered.
    let hdg = take('assigned_heading');
    const nativeText = shown(hdg) ? String(hdg.text).trim() : '';
    const placeholder = !nativeText || /^A?HDG$/i.test(nativeText) || (hdg && hdg.dim && !/^[A-Z]{2,5}\d?[A-Z]?$/.test(nativeText));
    if (cd.assignedHeading > 0) hdg = { ...(hdg || { id: 'assigned_heading' }), text: 'H' + pad(cd.assignedHeading, 3), dim: false };
    else if (!placeholder) {
      lastDirect.set(a.playername, { text: nativeText, cd: cd.assignedDirect || '' });
      hdg = { ...hdg, text: nativeText, dim: false };
    } else {
      const last = lastDirect.get(a.playername);
      const t = (last && last.cd === (cd.assignedDirect || '') ? last.text : '') || cd.assignedDirect || (detail ? 'AHDG' : '');
      hdg = { ...(hdg || { id: 'assigned_heading' }), id: 'assigned_heading', text: t, dim: false };
    }
    if (hdg.text) row4.push(hdg);
    const asp = take('assigned_speed');
    if (cd.assignedSpeed > 0) {
      const sm = window.__spdMark.get(callsignOf(a));
      const mark = sm && sm.v === cd.assignedSpeed ? sm.m : '';
      row4.push({ ...(asp || { id: 'assigned_speed' }), text: pad(cd.assignedSpeed / 10, 2) + mark, dim: false });
    }
    else if (detail) row4.push({ id: 'assigned_speed', text: 'ASP' });
    if (cd.clearedToLand) row4.push({ id: 'cleared_to_land', text: 'CTL', color: SETTINGS.ctlColor });
    else if (detail && mine) row4.push({ id: 'cleared_to_land', text: 'LND', color: SETTINGS.lndColor });

    const rows = [row1, row2, row3];
    if (row4.length) rows.push(row4);
    const rawRmk = take('remark');
    const rmk = dotRemark(rawRmk);   // taken first, so it is not added to line 3 as well
    // 24Scope can carry the scratchpad in more than one item; none of them goes on line 3.
    const rmkText = shown(rawRmk) ? String(rawRmk.text).replace(/^[\/\\.]/, '') : null;
    const isRemark = (id, fld) => /remark|scratch/i.test(id) || (rmkText && String(fld.text).replace(/^[\/\\.]/, '') === rmkText);
    if (detail) {
      row3.push({ id: 'aircraft_type', text: typeOf(a, h) });
      for (const [id, fld] of f) if (!used.has(id) && shown(fld) && (!fld.dim || ph) && !isRemark(id, fld)) row3.push(fld);
    }
    if (shown(rmk) && !rmk.dim) rows.push([rmk]);
    return { indicators, rows };
  }

  const lastDirect = new Map();   // playername -> last direct-to fix 24Scope showed in its own tag item
  function vatukTL() { return (V.transitionLevel || 40) * 100; }

  // vSMR-style ground tag: white text on a coloured box.
  //    departure (blue): callsign / type        arrival (orange-brown): callsign / stand (STD while none), type
  function buildVatukGround(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {};
    const f = nativeMap(native);
    const dep = a.isDeparting && a.isDeparting();
    const arr = a.isArriving && a.isArriving();
    const W = V.groundText || '#FFFFFF';
    const w = (fld, id, text) => fld || text ? { ...(fld || { id }), ...(text != null ? { text: String(text) } : {}), dim: false, color: W } : null;
    const callsign = w(f.get('callsign'), 'callsign', (f.get('callsign') || {}).text || callsignOf(a));
    const type = w(f.get('aircraft_type'), 'aircraft_type', (f.get('aircraft_type') || {}).text || typeOf(a, h));
    // Departures: callsign / type. Arrivals: callsign / stand (STD while none is set) and type.
    const row2 = [];
    if (!dep) {
      const st = f.get('stand');
      const stand = (cd.arrivalListData && cd.arrivalListData.stand) || (shown(st) && !st.dim ? st.text : '');
      row2.push(w(st, 'stand', stand || 'STD'));
    }
    row2.push(type);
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

  // ---------- VATGER Langen Radar tag layout (TopSky COOPANS) ----------
  //  Not hovered (tagged; outside your airspace only the first three lines):
  //    SQI WARNINGS                 squawk indicator (7000 = V, 7700 = EMRG ...) and 24Scope's warnings
  //    CFG2TF DFTW H 26             callsign, sector indicator (blue), wake L/H/J (orange), ground speed /10
  //    A48↓03 A40 25L               level, climb/descent rate (grey), CFL when unequal to the level, arrival runway (green)
  //    N221 22 H030 XFL             IAS, assigned speed, assigned heading / direct, exit level (yours only)
  //  Hovered (detailed): + type, wake and "+", the empty items as grey placeholders, and a line with the heading
  //  flown and the SID / STAR.
  const SQI = { '7000': 'V', '2000': 'NDSSR', '1200': 'NDSSR', '2200': 'NDSSR', '0000': 'NDSSR', '7700': 'EMRG', '7600': 'RCF', '7500': 'HIJ' };
  function squawkOf(native, a) {
    const cd = a.controllerData || {};
    const own = cd.squawk || cd.assignedSquawk || a.squawk || a.transponder;
    if (own && /^\d{4}$/.test(String(own))) return String(own);
    for (const x of native.indicators || []) { const m = /(?:^|\D)(\d{4})(?:\D|$)/.exec(String(x.text || '')); if (m) return m[1]; }
    return '';
  }
  // Wake category from 24Scope's aircraft table (by the in-game type name, or the ICAO code).
  const wakeCache = new Map();
  function wakeOf(a) {
    const key = String(a.aircraftType || '');
    if (wakeCache.has(key)) return wakeCache.get(key);
    let w = '';
    try {
      const t = window.__acTable;
      const e = Array.isArray(t) && (t.find((x) => x && x.name === key) || t.find((x) => x && x.icao === key));
      if (e && /^[LMHJ]$/.test(e.w)) w = e.w;
    } catch (e) {}
    if (window.__acTable) wakeCache.set(key, w);
    return w;
  }
  // Short identifier of an ATC24 station: IBCC_CTR -> BCC, IRFD_TWR -> RFD, a frequency or short code stays as it is.
  const stationId = (name) => {
    const s = String(name || '').trim();
    if (!s || /^\d/.test(s)) return s;
    const base = s.split('_')[0];
    return base.length >= 4 && /^I/.test(base) ? base.slice(1) : base;
  };
  // The station shown on the sector-indicator line:
  //   you have the track   -> the next sector / the station you are handing off to
  //   someone else has it  -> the station that has it
  function sectorStation(a, mine) {
    const cd = a.controllerData || {};
    if (mine) {
      let next = cd.handoffTo;
      try { next = next || (a.tag && a.tag.getNextSectorStation && a.tag.getNextSectorStation()); } catch (e) {}
      return next || '';
    }
    return cd.assumedBy || cd.handoffFrom || '';
  }
  const stationFreq = (name) => { try { return (window.__stationFreq && window.__stationFreq[name]) || ''; } catch (e) { return ''; } };
  // The sector-indicator field for any tag style: the short station code (+ frequency during a handoff), or the
  // station 24Scope itself put there, shortened. Langen SI: when you have the track it shows the next station /
  // frequency, otherwise the unit that has it. Returns null when there is nothing to show.
  function siField(a, mine, sec, detail, color) {
    if (SETTINGS.siStationCode !== false) {
      const stn = sectorStation(a, mine);
      if (stn) {
        const cd = a.controllerData || {};
        const handing = cd.handoffTo === stn || cd.handoffFrom === stn;
        let text = stationId(stn);
        if (SETTINGS.siFrequency !== false && handing) { const f = stationFreq(stn); if (f) text += ' ' + f; }
        return { ...(sec || { id: 'next_sector_indicator' }), text, dim: false, color: color || (sec && sec.color) };
      }
    }
    if (shown(sec) && !sec.dim && (detail || mine || sec.color || sec.blink)) {
      const parts = String(sec.text).trim().split(/\s+/);
      const raw = sec.blink && parts[1] ? parts[1] : parts[0];
      return { ...sec, text: SETTINGS.siStationCode !== false ? stationId(raw) : raw, color: color || sec.color };
    }
    return null;
  }

  function buildVatgerAir(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {}, fp = a.flightplan || {};
    const f = nativeMap(native);
    const used = new Set();
    const take = (id) => { used.add(id); return f.get(id); };
    const expanded = !!tag.expanded;
    const mine = !!(tag.isAssumedByMe && tag.isAssumedByMe()) || window.__pv(a);
    const inAir = a.isInMyAirspace && a.isInMyAirspace();
    const now = Date.now();
    if (expanded) lastHover.set(a.playername, now);
    const detail = expanded || now - (lastHover.get(a.playername) || 0) < (SETTINGS.hoverLingerMs || 0);
    const grey = G.optional, tl = (G.transitionLevel || 70) * 100;
    const lvl = (ft) => ft < tl ? 'A' + pad(ft / 100, 2) : pad(ft / 100, 3);
    const ph = (id, text) => ({ id, text, color: grey });

    // Line 0: squawk indicator and warnings.
    const row0 = [];
    const sq = squawkOf(native, a), sqi = SQI[sq];
    if (sqi) row0.push({ id: 'squawk_indicator', text: sqi, color: sqi === 'EMRG' || sqi === 'HIJ' || sqi === 'RCF' ? '#FF0000' : G.sqi });
    for (const x of native.indicators || []) if (x.id !== 'cleared_to_land' && !/^SQ?\s?\d{4}$/.test(String(x.text || '').trim())) row0.push({ ...x, color: x.color || G.warning });

    // Line 1: callsign, SI, (type), wake, ground speed.
    const row1 = [take('callsign') || { id: 'callsign', text: callsignOf(a) }];
    const siG = siField(a, mine, take('next_sector_indicator'), detail, G.sectorIndicator);
    if (siG) row1.push(siG);
    if (detail) row1.push({ ...(take('aircraft_type') || { id: 'aircraft_type' }), text: typeOf(a, h), dim: false });
    const wtc = take('wake_turbulence_category');
    let w = shown(wtc) && !wtc.dim ? String(wtc.text).trim().toUpperCase() : '';
    if (!/^[LMHJ]$/.test(w)) w = wakeOf(a);
    if (w && (detail || /^[LHJ]$/.test(w))) row1.push({ ...(wtc || { id: 'wake_turbulence_category' }), text: w, color: /^[LHJ]$/.test(w) ? G.warning : undefined, dim: false });
    const gsv = a.groundSpeed != null ? a.groundSpeed : (a.speed || 0);
    row1.push({ ...(take('ground_speed') || { id: 'ground_speed' }), text: (G.speedDigits || 2) === 2 ? pad(gsv / 10, 2) : pad(gsv, 3), dim: false });
    if (detail) row1.push({ id: 'flightplan_extra', text: '+' });

    // Line 2: level, rate, ARC, CFL, arrival runway.
    const vs = a.verticalSpeed || 0;
    used.add('vertical_speed');
    const row2 = [{ ...(take('altitude') || { id: 'altitude' }), text: lvl(a.altitude || 0) }];
    if (vs) row2.push({ id: 'vertical_speed', text: (vs > 0 ? '↑' : '↓') + pad(Math.min(99, Math.abs(vs) / 100), 2), color: grey });
    let arc = take('assigned_rate');
    if (cd.assignedRate > 0) row2.push({ ...(arc || { id: 'assigned_rate' }), text: 'R' + Math.round(cd.assignedRate / 100), dim: false });
    const cflF = take('cleared_altitude');
    if (cd.clearedForIls) row2.push({ ...(cflF || { id: 'cleared_altitude' }), text: (window.__caVa && window.__caVa.get(callsignOf(a))) || 'CA', dim: false, color: undefined });
    else if (cd.assignedAltitude > 0 && Math.abs(cd.assignedAltitude - (a.altitude || 0)) >= 100) row2.push({ ...(cflF || { id: 'cleared_altitude' }), text: lvl(cd.assignedAltitude), dim: false, color: undefined });
    else if (detail) row2.push(ph('cleared_altitude', 'CFL'));
    const arwy = cd.arrivalListData && cd.arrivalListData.rwy;
    if (arwy) row2.push({ id: 'arrival_rwy', text: String(arwy), color: G.runway });

    // Line 3: IAS, ASP, AHDG / direct, XFL, ADES.
    const row3 = [{ id: 'indicated_airspeed', text: 'N' + pad(a.speed || 0, 3) }];
    const asp = take('assigned_speed');
    if (cd.assignedSpeed > 0) row3.push({ ...(asp || { id: 'assigned_speed' }), text: pad(cd.assignedSpeed / 10, 2), dim: false });
    else if (detail) row3.push(ph('assigned_speed', 'ASP'));
    const hdgF = take('assigned_heading');
    if (cd.assignedHeading > 0) row3.push({ ...(hdgF || { id: 'assigned_heading' }), text: 'H' + pad(cd.assignedHeading, 3), dim: false });
    else if (cd.assignedDirect) row3.push({ ...(hdgF || { id: 'assigned_heading' }), text: String(cd.assignedDirect), dim: false });
    else if (detail) row3.push(ph('assigned_heading', 'AHDG'));
    const xfl = take('exit_altitude');
    if (mine && shown(xfl) && !xfl.dim) row3.push(xfl);
    else if (detail && mine) row3.push({ ...(xfl || { id: 'exit_altitude' }), text: 'XFL', color: grey, dim: false });
    used.add('destination_aerodrome');
    if (detail) row3.push({ ...(f.get('destination_aerodrome') || { id: 'destination_aerodrome' }), text: String(fp.arriving || 'ADES'), dim: false });

    used.add('heading'); used.add('aircraft_type'); used.add('wake_turbulence_category');
    const rows = [];
    if (row0.length) rows.push(row0);
    rows.push(row1, row2);
    if (mine || inAir || detail) rows.push(row3);
    const rmkRaw = take('remark');
    const rmk = dotRemark(rmkRaw);
    const rmkText = shown(rmkRaw) ? String(rmkRaw.text).replace(/^[\/\\.]/, '') : null;
    if (detail) {
      // Line 4: heading flown (Mode S readout), SID or STAR.
      const row4 = [{ id: 'heading', text: 'H' + pad(a.heading || 0, 3), color: grey }];
      const dl = cd.departureListData || {};
      const proc = (a.isDeparting && a.isDeparting() && dl.sid) || (cd.arrivalListData && cd.arrivalListData.star);
      if (proc) row4.push({ id: dl.sid ? 'sid' : 'star', text: String(proc) });
      for (const [id, fld] of f) if (!used.has(id) && shown(fld) && !fld.dim && !/remark|scratch/i.test(id) && !(rmkText && String(fld.text).replace(/^[\/\\.]/, '') === rmkText)) row4.push(fld);
      rows.push(row4);
    }
    if (shown(rmk) && !rmk.dim) rows.push([rmk]);
    if (cd.clearedToLand) row2.push({ id: 'cleared_to_land', text: 'CTL', color: G.runway });
    return { indicators: [], rows };
  }
  // VATGER ground tags (TWR PHX): dark blue departures, olive arrivals.
  //   not hovered:  DLH9PL 18 / A20N              (arrival: DLH1165 V143 / A20N)
  //   hovered:      BAW911 18 / A21N M / SOBRA3S RMK
  function buildVatgerGround(tag, native, h) {
    const a = tag.aircraft, cd = a.controllerData || {};
    const f = nativeMap(native);
    const dep = !!(a.isDeparting && a.isDeparting());
    const col = dep ? G.groundDep : G.groundArr;
    const detail = !!tag.expanded;
    const c = (fld, id, text, extra) => ({ ...(fld || { id }), ...(text != null ? { text: String(text) } : {}), dim: false, color: col, ...(extra || {}) });
    const row1 = [c(f.get('callsign'), 'callsign', (f.get('callsign') || {}).text || callsignOf(a))];
    if (dep) {
      const rwy = (cd.departureListData || {}).rwy;
      if (rwy) row1.push(c(f.get('rwy'), 'rwy', rwy));
      else if (detail) row1.push(c(f.get('rwy'), 'rwy', 'RWY', { color: G.optional }));
    } else {
      const st = f.get('stand');
      const stand = (cd.arrivalListData && cd.arrivalListData.stand) || (shown(st) && !st.dim ? st.text : '');
      if (stand) row1.push(c(st, 'stand', stand));
      else if (detail) row1.push(c(st, 'stand', 'STD', { color: G.optional }));
    }
    const row2 = [c(f.get('aircraft_type'), 'aircraft_type', (f.get('aircraft_type') || {}).text || typeOf(a, h))];
    const rows = [row1, row2];
    const rmkRaw = f.get('remark'), rmk = dotRemark(rmkRaw);
    const rmkSet = shown(rmk) && !rmk.dim;
    if (detail) {
      const wtc = f.get('wake_turbulence_category');
      if (shown(wtc)) row2.push(c(wtc, 'wake_turbulence_category'));
      const row3 = [];
      const sid = (cd.departureListData || {}).sid;
      if (dep) row3.push(sid ? c(f.get('sid'), 'sid', sid) : c(f.get('sid'), 'sid', 'SID', { color: G.optional }));
      row3.push(rmkSet ? c(rmk, 'remark') : { ...(rmkRaw || { id: 'remark' }), text: 'RMK', dim: false, color: G.optional });
      rows.push(row3);
    } else if (rmkSet) rows.push([c(rmk, 'remark')]);
    return { indicators: native.indicators || [], rows };
  }

  // Ground aircraft icon: faint, in the colour of its tag (VATGER).
  window.__gndIconCol = (ac) => {
    if (!VATGER) return null;
    const hex = ac.isDeparting && ac.isDeparting() ? G.groundDep : G.groundArr;
    const n = parseInt(String(hex).slice(1), 16), al = G.groundIconAlpha == null ? 0.35 : G.groundIconAlpha;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
  };

  // VATGER QDM label as in TopSky: bearing°/distance/minutes ("275°/8.7/3'"). The minutes use the ground speed of the
  // aircraft the line starts at; without an aircraft only bearing and distance are shown.
  window.__vatgerByPn = window.__vatgerByPn || new Map();
  window.__vatgerQdmText = (txt) => {
    try {
      const t = String(txt);
      const nums = t.match(/\d+(?:\.\d+)?/g) || [];
      const brg = nums.find((n) => /^\d{1,3}$/.test(n) && +n <= 360);
      const dist = nums.find((n) => /\./.test(n)) || nums.find((n) => n !== brg);
      if (brg == null || dist == null) return t;
      let out = String(+brg === 0 ? 360 : brg).padStart(3, '0') + '°/' + dist;
      const L = window.__vatukLine, ac = L && L.pn && window.__vatgerByPn.get(L.pn);
      const gs = ac && (ac.groundSpeed || ac.speed);
      if (gs > 30) out += '/' + Math.round(parseFloat(dist) / gs * 60) + "'";
      return out;
    } catch (e) { return txt; }
  };

  window.__vatgerBlip = (ac) => {
    const t = ac.tag;
    if (t && ((t.isAssumedByMe && t.isAssumedByMe()) || window.__pv(ac))) return G.assumed;
    if (ac.isInMyAirspace && ac.isInMyAirspace()) return G.notified;
    return G.unconcerned;
  };

  // Called from 24Scope's own "rows" getter with the tag it built itself. Returns null to keep that tag.
  const builder = function (tag, native, h) {
    // Remember the tag under the cursor so keyboard shortcuts know which aircraft they act on.
    if (tag.hovered) window.__hoveredAircraft = { ac: tag.aircraft, t: Date.now() };
    if (VATUK) (window.__acIndex || (window.__acIndex = new Map())).set(String(callsignOf(tag.aircraft)).toUpperCase(), tag.aircraft);
    window.__vatgerByPn.set(tag.aircraft.playername, tag.aircraft);
    if (!native || !native.rows) return null;
    if (VATUK) return tag.aircraft.isOnGround ? buildVatukGround(tag, native, h) : buildVatukAir(tag, native, h);
    if (VATGER) return tag.aircraft.isOnGround ? buildVatgerGround(tag, native, h) : buildVatgerAir(tag, native, h);
    if (tag.aircraft.isOnGround) return SETTINGS.groundTags ? buildGround(tag, native, h) : null;
    return SETTINGS.tagStyle === 'dutch' ? buildAir(tag, native, h) : null;
  };

  // ---------- Patches ----------
  // The 24Scope bundle is obfuscated, so variable names change on every release.
  // Every patch therefore matches on stable string literals and captures the variable names.
  // 24Scope is split into several files (chunks). Every patch is tried on each of them, and a variable that
  // lives in another file than the code that needs it is reached through window.__tsRef (filled at the end
  // of its own file). `input` is one source text, or an object { file name: source text }.
  function patchBundle(input) {
    const mods = typeof input === 'string' ? { main: input } : { ...input };
    const names = Object.keys(mods);
    const report = [];
    const refs = {};       // key -> { v: variable name, mod: file }
    let cur = null;        // the file being patched right now
    const apply = (name, re, fn) => {
      for (const n of names) {
        cur = n;
        const before = mods[n];
        const after = before.replace(re, fn);
        if (after !== before) { mods[n] = after; cur = null; report.push(`ok     ${name}`); return; }
      }
      cur = null;
      report.push(`FAILED ${name}`);
    };
    const findIn = (re) => { for (const n of names) { const m = mods[n].match(re); if (m) return { m, mod: n }; } return null; };
    const find = (re, group = 1) => { const r = findIn(re); return r ? r.m[group] : null; };
    // Remember a file-level variable; use(key) gives the expression that reaches it from the file being patched.
    const share = (key, re, group = 1) => { const r = findIn(re); if (r) refs[key] = { v: r.m[group], mod: r.mod }; return r ? r.m[group] : null; };
    const use = (key) => { const r = refs[key]; return !r ? null : r.mod === cur ? r.v : `window.__tsRef['${key}']`; };
    // 24Scope's own line / label colour: the theme colour, or a style value or helper that falls back to it.
    const COL = "(?:[\\w$]+\\['value'\\]\\['radar'\\]\\['primaryColor'\\]|[\\w$]+\\(\\))";
    const PV = (ac) => `(window.__pv&&window.__pv(${ac}))`;
    // Tag items that open a list of assigned values.
    const VALUE_ITEMS = '/^(altitude|cleared_altitude|ground_speed|assigned_speed|heading|assigned_heading|assigned_rate|vertical_speed|exit_altitude)$/';
    const rightOnly = !!SETTINGS.valueListRightClickOnly;
    const TOGGLE = (ac) => `(window.__demoAssumed.has(${ac}['playername'])?window.__demoAssumed['delete'](${ac}['playername']):window.__demoAssumed['add'](${ac}['playername']))`;

    // For the F keybind: the selected-aircraft ref and the flightplan window (taken from the tag menu's "Flight plan" item).
    const FPL_RE = /'label':'Flight\\x20plan','run':\(\)=>\{([\w$]+)\['value'\]=[\w$]+,([\w$]+)\['value'\]\['shown'\]=!0x0;\}/;
    const selVar = share('sel', FPL_RE, 1);
    const fplWin = share('fplWin', FPL_RE, 2);
    if (SETTINGS.keybinds && selVar && fplWin) {
      window.__openFPL = (ac) => { try { const r = window.__tsRef; if (ac) r.sel.value = ac; r.fplWin.value.shown = true; } catch (e) { /* not loaded yet */ } };
    }
    report.push(`info   flightplan keybind sel=${selVar} window=${fplWin} ${SETTINGS.keybinds && selVar && fplWin ? 'wired' : 'OFF'}`);

    // For the heading-hold line: the world->screen transform.
    const vVar = share('screen', /'mapStartPos':[\w$]+,'mapEndPos':[\w$]+,'startPos':([\w$]+)\(/);
    report.push(`info   heading-hold helpers screen=${vVar}`);

    // Name of the variable that holds the tag colour in the tag drawing function.
    const tagColorVar = find(/,([\w$]+)=[\w$]+\['markedSpecial'\]\?[\w$]+\([\w$]+\)\['brighten'\]/);

    // 1) Tag layout. 24Scope builds its tag in the "rows" getter; that getter is kept as "__nativeRows"
    //    and the new "rows" hands its result to the Dutch builder, which re-arranges the same fields.
    {
      const types = share('types', /\{'id':'aircraft_type','text':([\w$]+)\['get'\]\([\w$]+\['aircraftType'\]\)\|\|/);
      // 24Scope's list with one entry per pilot (playerName, gate, ...); used for the stand and the pilot's squawk.
      const pilots = share('pilots', /([\w$]+)\['value'\]\['find'\]\(([\w$]+)=>\2\['playerName'\]===/);
      // The function 24Scope uses to save a stand (the STAND popup's input), and its world -> screen function.
      const standFn = share('setStand', /'input':\{'placeholder':'stand','value':[\w$]+,'submit':([\w$]+)=>([\w$]+)\([\w$]+,\1\)\}/, 2);
      report.push(`info   pilot list=${pilots} stand setter=${standFn} screen=${vVar}`);
      // 24Scope's aircraft table ({name, icao, w = wake category, iconScale}), for the wake category of every type.
      const acTable = share('acTable', /([\w$]+)=\[\{'name':'[^']*','icao':'[^']*','w':'[A-Z]'/);
      report.push(`info   aircraft table=${acTable}`);
      share('stationFreq', /\{'station':([\w$]+),'frequency':([\w$]+)\[\1\]/, 2);
      report.push(`info   helpers types=${types} tagColor=${tagColorVar}`);
      apply('tag layout (' + SETTINGS.tagStyle + (SETTINGS.groundTags ? ' + ground' : '') + ')',
        /get\['rows'\]\(\)\{/,
        () => `get['rows'](){let __n=this['__nativeRows'];try{if(window.__topskyBuild){` +
          `let __r=window.__topskyBuild(this,__n,{'types':${use('types') || 'null'}});if(__r)return __r;}}catch(__e){}return __n;}` +
          `get['__nativeRows'](){`);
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
      if ((VATUK || VATGER) && V.tagScroll === false) apply('scroll over a tag: off',
        /([\w$]+\([\w$]+\['value'\]\?\?''\))\|\|!([\w$]+)\['tag'\]\['isAssumedByMe'\]\(\)\)return!0x1;/,
        () => `!0x0)return!0x1;`);
      else apply('preview scroll',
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
      const selExpr = (tag) => (SETTINGS.selectedBox && selVar) ? `(${use('sel')}||{})['value']===${tag}['aircraft']` : 'false';
      // VATUK: a dark blue box behind the hovered tag, and the vSMR blue / red box behind ground tags.
      const gnd = (tag) => `(window.__vatukGndBg&&window.__vatukGndBg(${tag}))`;
      apply('tag box: ' + (VATUK ? 'VATUK boxes' : 'selected aircraft, none on hover'),
        /if\(([\w$]+)\['layout'\]=([\w$]+),\1\['expanded'\]\)\{(let \{[^{}]*\}=\2\['bounds'\];)([\w$]+)\['fillStyle'\]=[^;,]+,\4\['fillRect'\]\(([^()]*)\),\4\['lineWidth'\]=0x1,\4\['strokeStyle'\]=[^;,]+,(\4\['strokeRect'\]\([^()]*\));/,
        (m, tag, lay, bounds, ctx, rect, stroke) =>
          `if(${tag}['layout']=${lay},(${tag}['expanded']||${selExpr(tag)}${VATUK ? '||' + gnd(tag) : ''})){${bounds}` +
          (VATUK
            ? `let __gb=${gnd(tag)};if(__gb){${ctx}['fillStyle']=__gb,${ctx}['fillRect'](${rect});}` +
              `else if(${tag}['expanded']){${ctx}['fillStyle']=${JSON.stringify(V.hoverBox || '#00007D')},${ctx}['fillRect'](${rect});}` +
              `if(!${tag}['expanded']&&!__gb&&${selExpr(tag)}){${ctx}['lineWidth']=0x1,${ctx}['strokeStyle']=${tagColorVar || "'#FFFFFF'"},${stroke};}`
            : `if(!${tag}['expanded']){${ctx}['lineWidth']=0x1,${ctx}['strokeStyle']=${tagColorVar || "'#7DCB7D'"},${stroke};}`));
    }
    // 3a) The position symbol and history dots of the hovered aircraft light up.
    if (SETTINGS.hoverBlipColor || VATUK || VATGER) {
      apply(VATUK ? 'VATUK: position symbol and trail colour' : VATGER ? 'VATGER: position symbol in the tag colour' : 'hover: bright position symbol',
        /(function [\w$]+\(([\w$]+)\)\{)(return \2\['isOnGround'\]\?\2\['isDeparting'\]\(\)\?[\w$]+\['value'\]\['radar'\]\['departureTagColor'\])/,
        (m, head, ac, rest) => VATUK
          // A marker colour (one step off the real one); setupVatukDrawing() turns that symbol into a filled
          // square and the history dots into the NODE trail.
          ? `${head}if(!${ac}['isOnGround']&&window.__vatukBlip)return window.__vatukBlip(${ac});${rest}`
          : VATGER ? `${head}if(!${ac}['isOnGround']&&window.__vatgerBlip)return window.__vatgerBlip(${ac});${rest}`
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
        /(\{\s*indicators:[\w$]+,\s*rows:[\w$]+\s*\}=([\w$]+)\['rows'\],(?:[\w$]+=[\w$]+\['value'\]\['traffic'\],)?([\w$]+)=)((?:[\w$]+\?\.\['labelFontSize'\]\?\?)?[\w$]+\['get'\]\('Interface','tagFontSize'\))/,
        (m, head, tag, size, get) => `${head}(window.__tagOnGround=!!${tag}['aircraft']['isOnGround'],window.__tagFontPx=Math.round((${get})*(window.__tagOnGround?${k}:1)))`);
      apply('ground tags: font size (text)',
        /([\w$]+\['font'\]=)(\((?:[\w$]+\?\.\['labelFontSize'\]\?\?)?[\w$]+\['get'\]\('Interface','tagFontSize'\)\)|[\w$]+\['get'\]\('Interface','tagFontSize'\))(\+'px(?:\\x20| )'\+[\w$]+\(\);for\(let [\w$]+ of [\w$]+\['segments'\]\))/,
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
      const cfg = share('rwyConfig', /\[''\s*,\s*\.\.\.([\w$]+)\['getDepartureRunways'\]\(/);
      const ATIS_RE = /([\w$]+)=([\w$]+)\['get'\]\(([\w$]+)\['arriving'\]\),[\w$]+=\(\1\?([\w$]+)\(\3\['arriving'\],\1\['content'\]\)\?\.\['arr'\]:null\)\?\?\[\]/;
      const atisMap = share('atisMap', ATIS_RE, 2), atisParse = share('atisParse', ATIS_RE, 4);
      report.push(`info   arrival runways config=${cfg} atis=${atisMap}/${atisParse}`);
      apply('CA runway list: active arrival runways only',
        /function ([\w$]+)\(([\w$]+)\)\{return\(([\w$]+)\[\2\['flightplan'\]\?\.\['arriving'\]\?\?''\]\?\?\[\]\)\['map'\]\(([\w$]+)=>\4\['runway'\]\)\['sort'\]\(\);\}/,
        (m, fn, ac, table, r) =>
          `function ${fn}(${ac}){let __apt=${ac}['flightplan']?.['arriving']??'',` +
          `__all=(${table}[__apt]??[])['map'](${r}=>${r}['runway'])['sort'](),__act=[];` +
          `try{${cfg ? `if(typeof ${use('rwyConfig')}['getArrivalRunways']==='function')__act=${use('rwyConfig')}['getArrivalRunways'](__apt)||[];` : ''}` +
          `${atisMap && atisParse ? `if(!__act['length']){let __a=${use('atisMap')}['get'](__apt);__act=(__a?${use('atisParse')}(__apt,__a['content'])?.['arr']:null)??[];}` : ''}` +
          `}catch(__e){__act=[];}` +
          `let __f=__all['filter'](__x=>__act['includes'](__x));return __f['length']?__f:__all;}`);
    }

    // 3b) Ground: aircraft icons in groundIconColor (the tag items carry their own colours).
    if (SETTINGS.groundTags && SETTINGS.groundIconColor) {
      apply('ground icon colour',
        /([\w$]+)\(([\w$]+)\['aircraftType'\],(?:[\w$]+\?\.\['iconColour'\]\?\?)?([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]\):null/,
        (m, fn, ac) => `${fn}(${ac}['aircraftType'],(window.__gndIconCol&&window.__gndIconCol(${ac}))||${JSON.stringify(SETTINGS.groundIconColor)}):null`);
    }

    // 4) Tag colours for airborne traffic:
    //    assumed by you -> assumedColor, not assumed but inside your FIR -> unassumedInFirColor,
    //    outside your FIR -> 24Scope colour (green / dimmed).
    if (SETTINGS.assumedColor || SETTINGS.unassumedInFirColor || VATUK || VATGER) {
      const c = VATUK ? JSON.stringify(V.assumed) : VATGER ? JSON.stringify(G.assumed) : SETTINGS.assumedColor ? JSON.stringify(SETTINGS.assumedColor) : null;
      const w = VATUK ? JSON.stringify(V.inAirspace) : VATGER ? JSON.stringify(G.notified) : SETTINGS.unassumedInFirColor ? JSON.stringify(SETTINGS.unassumedInFirColor) : null;
      const o = VATUK && V.other ? JSON.stringify(V.other) : VATGER ? JSON.stringify(G.unconcerned) : null;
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
      const SECT_RE = /([\w$]+)\['strokeStyle'\]=[\w$]+\?\.\['boundaryColour'\]\?\?'white',\1\['lineWidth'\]=[^;]*?\1\['setLineDash'\]\([\w$]+\([\w$]+\?\.\['boundaryDash'\]\)\);/;
      if (findIn(SECT_RE)) apply('dashed sector lines', SECT_RE,
        (m, ctx) => `${ctx}['strokeStyle']=${c},${ctx}['lineWidth']=0x1,${ctx}['setLineDash'](${d});`);
      else apply('dashed sector lines',
        /(\w+)\['strokeStyle'\]='white';(for\(let (\w+) of \w+\)\{for\(let (\w+)=0x0;\4<\3\['length'\];\4\+\+\)\{[^}]*\}\1\['stroke'\]\(\);\})\}\}/,
        (m, ctx, loop) =>
          `${ctx}['save'](),${ctx}['strokeStyle']=${c},${ctx}['lineWidth']=0x1,${ctx}['setLineDash'](${d});${loop}${ctx}['restore']();}}`);
    }

    // 6b) VATUK: QDM as in EuroScope, double-click and hold; let go and the line is gone (see setupQdmHold).
    if ((VATUK || VATGER) && V.qdmHold) {
      apply('QDM: double-click and hold',
        /(this\['currentVector'\]=\{'startPos':([\w$]+),'endPos':\2,'permanent':([\w$]+)\['shiftKey'\]\});/,
        (m, set, pos, ev) => {
          const key = JSON.stringify(/^(altKey|ctrlKey|shiftKey|metaKey)$/.test(V.qdmKeepKey) ? V.qdmKeepKey : 'altKey');
          return `this['currentVector']={'startPos':${pos},'endPos':${pos},'permanent':!!${ev}[${key}]},${ev}[${key}]||(window.__qdmHold={'m':this,'v':this['currentVector']});`;
        });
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
      const qdmArg = find(/function [\w$]+\([\w$]+,([\w$]+)\)\{let \{mapStartPos:/);
      const toolLine = (fn, ctx, v, s, e, get, pts, ptsFn, path) =>
          `function ${fn}(${ctx},${v}){let {startPos:${s},endPos:${e}}=${get}(${v}),${pts}=${ptsFn}(${v});` +
          (VATUK || VATGER ? `try{window.__vatukLine={s:{x:${s}['x'],y:${s}['y']},e:{x:${e}['x'],y:${e}['y']},m:${ctx}['getTransform'](),free:${free(v)},pn:${v}['startAircraftPlayername']||${v}['endAircraftPlayername']||null,t:Date.now()};}catch(__x){}` : '') +
          `${ctx}['save'](),${ctx}['strokeStyle']=${free(v)}?${q}:${c},${ctx}['lineWidth']=0x1,${ctx}['setLineDash'](${VATUK ? JSON.stringify(V.toolDash || [3, 4]) : '[]'}),` +
          `${ctx}['beginPath'](),${path};` +
          (
            // TopSky-style crosshair: solid black plus with a thin white rim, drawn as a white underlay
            // then a black plus on top; round line caps give the tips a slight rounding.
            `if(${v}['assignsHeading']){${ctx}['lineCap']='round',${ctx}['lineJoin']='round';` +
              `${ctx}['strokeStyle']=${crossBorderCol},${ctx}['lineWidth']=${cw + 2 * border},${ctx}['beginPath'](),` +
              `${ctx}['moveTo'](${e}['x']-${arm},${e}['y']),${ctx}['lineTo'](${e}['x']+${arm},${e}['y']),` +
              `${ctx}['moveTo'](${e}['x'],${e}['y']-${arm}),${ctx}['lineTo'](${e}['x'],${e}['y']+${arm}),${ctx}['stroke']();` +
              `${ctx}['strokeStyle']=${crossCol},${ctx}['lineWidth']=${cw},${ctx}['beginPath'](),` +
              `${ctx}['moveTo'](${e}['x']-${arm},${e}['y']),${ctx}['lineTo'](${e}['x']+${arm},${e}['y']),` +
              `${ctx}['moveTo'](${e}['x'],${e}['y']-${arm}),${ctx}['lineTo'](${e}['x'],${e}['y']+${arm}),${ctx}['stroke']();}`) +
          `${ctx}['restore']();}`;
      const TOOL_RE = /function ([\w$]+)\(([\w$]+),([\w$]+)\)\{let \{startPos:([\w$]+),endPos:([\w$]+)\}=([\w$]+)\(\3\),([\w$]+)=([\w$]+)\(\3\),[\w$]+=[\w$]+\['value'\]\['qdm'\];\2\['save'\]\(\),\2\['strokeStyle'\]=[^;]*?\2\['beginPath'\]\(\),(\7\?.*?\['stroke'\]\(\)),\2\['restore'\]\(\);\}/;
      if (findIn(TOOL_RE)) apply('heading tool line', TOOL_RE, (m, fn, ctx, v, s, e, get, pts, ptsFn, path) => toolLine(fn, ctx, v, s, e, get, pts, ptsFn, path));
      else apply('heading tool line',
        /function ([\w$]+)\((\w+),(\w+)\)\{let \{startPos:(\w+),endPos:(\w+)\}=([\w$]+)\(\3\),(\w+)=([\w$]+)\(\3\);\2\['strokeStyle'\]=!\3\['startAircraftPlayername'\]&&!\3\['endAircraftPlayername'\]\?([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]:[\w$]+\(\9\['value'\]\['radar'\]\['primaryColor'\]\)\['darken'\]\(0x32\)\['toHexString'\]\(\),\2\['beginPath'\]\(\),(\7\?.*?\['stroke'\]\(\));\}/,
        (m, fn, ctx, v, s, e, get, pts, ptsFn, u, path) => toolLine(fn, ctx, v, s, e, get, pts, ptsFn, path));
      apply('heading tool label position',
        /([\w$]+)=([\w$]+)\['x'\]\+0xc,([\w$]+)=\2\['y'\]-0xc;/,
        (m, lx, e, ly) => `${lx}=${e}['x']+${arm * 3 + 6},${ly}=${e}['y']-${arm + 6};`);
      apply('vector tool label colour',
        new RegExp("([\\w$]+)\\['fillStyle'\\]=" + COL + ",\\1\\['fillText'\\]\\(([\\w$]+),([\\w$]+),([\\w$]+)\\),\\1\\['restore'\\]\\(\\);return;\\}"),
        (m, ctx, t, x, y) => `${ctx}['fillStyle']=${c},${ctx}['fillText'](${VATGER ? `(window.__vatgerQdmText?window.__vatgerQdmText(${t}):${t})` : t},${x},${y}),${ctx}['restore']();return;}`);
      apply('heading tool end labels colour',
        new RegExp("([\\w$]+)\\['fillStyle'\\]=" + COL + ",\\1\\['font'\\]=(?=\\(?(?:[\\w$]+\\['value'\\]\\['qdm'\\]\\?\\.\\['fontSize'\\]\\?\\?)?[\\w$]+\\['get'\\]\\('Interface','qdmFontSize'\\))"),
        (m, ctx) => `${ctx}['fillStyle']=${q},${ctx}['font']=`);
      apply('QDM end headings colour',
        new RegExp("([\\w$]+)\\['fillStyle'\\]=" + COL + ",\\1\\['fillText'\\]\\(([\\w$]+),([\\w$]+),0x0\\)"),
        (m, ctx, txt, x) => `${ctx}['fillStyle']=${q},` +
          (VATUK ? `(window.__vatukLbl&&window.__vatukLbl(${ctx},${txt},${x},0x0,'end'))||` : '') +
          `${ctx}['fillText'](${txt},${x},0x0)`);
      apply('heading tool label colour',
        new RegExp("([\\w$]+)\\['fillStyle'\\]=" + COL + ",\\1\\['fillText'\\]\\(([\\w$]+),([\\w$]+)\\['x'\\],\\3\\['y'\\]\\),\\1\\['restore'\\]\\(\\);\\}"),
        (m, ctx, lbl, pos) => `${ctx}['fillStyle']=${qdmArg ? free(qdmArg) + '?' + q + ':' + c : c},` +
          (VATUK && qdmArg ? `(${free(qdmArg)}&&window.__vatukLbl&&window.__vatukLbl(${ctx},${lbl},${pos}['x'],${pos}['y'],'mid'))||` : '') +
          `${ctx}['fillText'](${VATGER ? `(window.__vatgerQdmText?window.__vatgerQdmText(${lbl}):${lbl})` : lbl},${pos}['x'],${pos}['y']),${ctx}['restore']();}`);
    }

    // 9) Hold the left mouse button on the AHDG field:
    //    - on an assigned heading: the assigned heading as a solid line and the heading actually flown as a
    //      dashed line (left out once the aircraft is within headingHoldTolerance degrees). Drawn here.
    //    - not on a heading (flight plan route or direct to a fix): 24Scope's own route display, the one it
    //      shows while Ctrl is held. It now shows for Ctrl as well as for holding the AHDG field.
    //    Keep holding and move to draw a vector as usual. The press is detected by setupHold().
    if (SETTINGS.headingHold) {
      const uVar = () => (mods[cur].match(/([\w$]+)\['value'\]\['radar'\]\['primaryColor'\]/) || [])[1];   // in the file being patched
      // Line colour: the setting if given, otherwise the radar's own line colour (green), so it matches the track lines.
      const DUTCH = !VATUK && !VATGER;
      const colExpr = () => DUTCH && SETTINGS.headingAssignedColor ? JSON.stringify(SETTINGS.headingAssignedColor)
        : VATUK && V.headingLineColor ? JSON.stringify(V.headingLineColor)
        : SETTINGS.headingHoldColor ? JSON.stringify(SETTINGS.headingHoldColor)
        : (uVar() ? `${uVar()}['value']['radar']['primaryColor']` : "'#FFFFFF'");
      if (vVar) {
        apply('heading-hold: draw heading lines',
          /(function [\w$]+\(([\w$]+)\)\{let \{ctx:([\w$]+)\}=[\w$]+;if\(\3===null\)return;if\([\w$]+\(\2\['aircraft'\]\)\|\|[\w$]+\(\2\['aircraft'\]\)\)\{\2\['layout'\]=null;return;\})/,
          (m, whole, tag, ctx) => `${whole}` +
            `if(window.__hdgHold&&window.__hdgHold['playername']===${tag}['aircraft']['playername']&&${tag}['aircraft']['controllerData']['assignedHeading']>0){try{` +
            `let __a=${tag}['aircraft'],__p=${use('screen')}(__a['position']),__ap=__a['controllerData']['assignedHeading'],__hd=__a['heading'];` +
            `${ctx}['save'](),${ctx}['strokeStyle']=${colExpr()};` +
            `let __ln=function(__h,__dash,__w,__c){${ctx}['beginPath'](),${ctx}['setLineDash'](__dash),${ctx}['lineWidth']=__w;if(__c)${ctx}['strokeStyle']=__c;` +
            `let __r=(__h-0x5a)*Math.PI/0xb4,__len=0x1388;${ctx}['moveTo'](__p['x'],__p['y']),${ctx}['lineTo'](__p['x']+Math.cos(__r)*__len,__p['y']+Math.sin(__r)*__len),${ctx}['stroke']();};` +
            `__ln(__ap,[],${JSON.stringify(SETTINGS.headingHoldAssignedWidth || 1.5)});` +
            `if(Math.abs((((__hd-__ap)%0x168)+0x21c)%0x168-0xb4)>${JSON.stringify(SETTINGS.headingHoldTolerance == null ? 5 : SETTINGS.headingHoldTolerance)})__ln(__hd,${JSON.stringify(SETTINGS.headingFlownDash || [14, 7])},${JSON.stringify(SETTINGS.headingFlownWidth || 1.5)},${JSON.stringify(SETTINGS.headingFlownColor || '#19E6E6')});` +
            `${ctx}['restore']();}catch(__e){}}`);
      } else {
        report.push('FAILED heading-hold draw (screen helper not found)');
      }
      apply('heading-hold: 24Scope route (same as Ctrl)',
        /(,|if\()!([\w$]+)\)return;let ([\w$]+)=([\w$]+)\?\?([\w$]+)\['value'\];\3&&\3!==([\w$]+)&&([\w$]+)\(\3((?:,[^()]*)?)\);\}/,
        (m, head, ctrl, ac, hovered, sel, own, draw, args) =>
          `${head}!(${ctrl}||window.__hdgRoute&&window.__hdgRoute()))return;` +
          `let ${ac}=(window.__hdgRoute&&window.__hdgRoute())||(${hovered}??${sel}['value']);${ac}&&${ac}!==${own}&&${draw}(${ac}${args});}`);
    }

    // 10) Tags that 24Scope hides (it has two checks for that in its tag drawing) stay visible for an airborne
    //     aircraft that is yours (assumed, preview-assumed) or in a handoff, so you can read the callsign during a
    //     handover. The first time a tag is hidden, the console says which check did it (for bug reports).
    if ((VATUK || VATGER) && V.keepOwnTags !== false) {
      apply('keep the tags of your own aircraft',
        /(function [\w$]+\(([\w$]+)\)\{let \{ctx:[\w$]+\}=[\w$]+;if\([\w$]+===null\)return;)if\(([\w$]+)\(\2\['aircraft'\]\)\|\|([\w$]+)\(\2\['aircraft'\]\)\)\{\2\['layout'\]=null;return;\}/,
        (m, head, tag, f1, f2) => `${head}{let __a=${tag}['aircraft'],__h1=${f1}(__a),__h2=!__h1&&${f2}(__a);` +
          `if((__h1||__h2)&&!(window.__keepTag&&window.__keepTag(${tag},__h1?${f1}:${f2}))){${tag}['layout']=null;return;}}`);
    }

    // 11) VATUK: 24Scope now draws the symbol and every history dot on its own, so the filled square and the
    //     NODE trail (strokes at 45 degrees to the track) are asked for where it draws them.
    if (VATUK && findIn(/'Hollow\\x20Square',0x0,0x0/)) {
      apply('VATUK: filled position symbol',
        /(\?\.\['icon'\]\?\?)'Hollow\\x20Square',0x0,0x0/, (m, head) => `${head}'Filled\\x20Square',0x0,0x0`);
      apply('VATUK: history trail',
        /for\(let ([\w$]+) of ([\w$]+)>0x0\?([\w$]+)\['trail'\]\['slice'\]\(-\2\):\[\]\)\{let ([\w$]+)=([\w$]+)\(\1\);([\w$]+)\(([\w$]+),/,
        (m, dot, n, ac, p, toScreen, draw, ctx) =>
          `if(${n}>0x0&&!${ac}['isOnGround']&&window.__vatukTrail&&window.__vatukTrail(${ctx},${ac}['trail']['slice'](-${n})['map'](__d=>${toScreen}(__d))))${n}=0x0;` + m);
    }

    // Expose 24Scope's station -> frequency map (built for the Station List), for the sector indicator.
    if (SETTINGS.siStationCode !== false) {
      apply('station frequency map',
        /(\{'station':([\w$]+),'frequency':)([\w$]+)(\[\2\])/,
        (m, head, stn, freq, idx) => `${head}(window.__stationFreq=${freq})${idx}`);
    }

    // Hand the shared variables over at the end of their own file. They are read when needed (getters), because
    // the files load after each other.
    for (const [key, r] of Object.entries(refs)) {
      mods[r.mod] += `\n;try{(window.__tsRef=window.__tsRef||{}),Object.defineProperty(window.__tsRef,'${key}',{'configurable':true,'get':()=>{try{return ${r.v};}catch(__e){return undefined;}}});}catch(__e){}`;
    }
    window.__tsRef = window.__tsRef || {};
    for (const [name, key] of [['__acTable', 'acTable'], ['__pilots', 'pilots'], ['__setStandFn', 'setStand'], ['__toScreen', 'screen'], ['__stationFreq', 'stationFreq']]) {
      if (refs[key]) Object.defineProperty(window, name, { configurable: true, get: () => window.__tsRef[key], set: () => {} });
    }

    return { src: mods[names[0]], mods, report };
  }
  // Called for a tag 24Scope wants to hide: true keeps it.
  const hiddenLogged = new Set();
  window.__keepTag = (tag, why) => {
    try {
      const a = tag.aircraft;
      if (!a || a.isOnGround) return false;
      const mine = (tag.isAssumedByMe && tag.isAssumedByMe()) || window.__pv(a);
      const cd = a.controllerData || {};
      const keep = !!(mine || cd.handoffTo || (tag.situation && /notif|transfer|handoff/i.test(String(tag.situation))));
      if (!hiddenLogged.has(a.playername)) {
        hiddenLogged.add(a.playername);
        console.info(LOG + ' 24Scope hides the tag of ' + callsignOf(a) + (keep ? ' (kept visible: yours or in a handoff)' : '') +
          '; check: ' + String(why).replace(/\s+/g, ' ').slice(0, 300));
      }
      return keep;
    } catch (e) { return false; }
  };

  // ---------- Theme ----------
  function installTheme() {
    if (!SETTINGS.installTheme) return;
    try {
      const themes = JSON.parse(localStorage.getItem('custom-themes') || '{}') || {};
      const OWN = VATUK ? VATUK_THEME_NAME : VATGER ? VATGER_THEME_NAME : DUTCH_THEME_NAME;
      themes[OWN] = VATUK ? VATUK_THEME : VATGER ? VATGER_THEME : DUTCH_THEME;   // only adds or refreshes our own theme
      localStorage.setItem('custom-themes', JSON.stringify(themes));
      // Pick the matching theme the first time, and again after switching between the Dutch and the VATUK script (you can change it in 24Scope after that).
      const style = VATUK ? 'vatuk' : VATGER ? 'vatger' : 'dutch';
      if (localStorage.getItem('topsky:themeSelected') === '1') localStorage.setItem('topsky:themeSelected', 'dutch');
      // The other script's theme is never kept: it belongs to the other style.
      const current = (() => { try { return JSON.parse(localStorage.getItem('app_settings:Interface:theme')); } catch (x) { return null; } })();
      const otherTheme = [DUTCH_THEME_NAME, VATUK_THEME_NAME, VATGER_THEME_NAME].includes(current) && current !== OWN;
      if (SETTINGS.selectThemeOnce && (localStorage.getItem('topsky:themeSelected') !== style || otherTheme)) {
        localStorage.setItem('app_settings:Interface:theme', JSON.stringify(OWN));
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
    style.textContent = EUROSCOPE_CSS + (VATUK ? VATUK_CSS : '') + (VATGER ? VATGER_CSS : '');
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
    BLIP_MARK.set(nudge(V.blipInAirspace || '#F0E830'), V.blipInAirspace || '#F0E830');
    BLIP_MARK.set(nudge(V.blip || '#FFFFFF'), V.blip || '#FFFFFF');
  }
  const [MARK_MINE, MARK_AIR, MARK_OTHER] = [...BLIP_MARK.keys()];
  // White while its tag is under the cursor; otherwise green when you have it, yellow in your airspace, white outside.
  window.__vatukBlip = (ac) => {
    const t = ac.tag;
    if (t && (t.hovered || t.expanded)) return MARK_OTHER;
    if (t && ((t.isAssumedByMe && t.isAssumedByMe()) || window.__pv(ac))) return MARK_MINE;
    if (ac.isInMyAirspace && ac.isInMyAirspace()) return MARK_AIR;
    return MARK_OTHER;
  };

  // VATGER: count the fill colours the radar uses (to find 24Scope's ground map colours) and change the ones
  // listed in vatger.groundColorMap.
  function setupAirportDraws() {
    if (!STAND.on || window.__airportDrawsHooked) return;
    window.__airportDrawsHooked = true;
    window.__airportDraws = window.__airportDraws || {};
    const big = (src) => {
      if (!src || (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement)) return false;
      const w = src.naturalWidth || src.width || 0, h = src.naturalHeight || src.height || 0;
      return w >= 200 && h >= 200;
    };
    for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) {
      if (!C) continue;
      const di = C.prototype.drawImage;
      C.prototype.drawImage = function (src) {
        try {
          const m = big(src) && /airports\/([a-z0-9]+)\.svg/i.exec(src.currentSrc || src.src || '');
          if (m) {
            const a = arguments, nw = src.naturalWidth || src.width, nh = src.naturalHeight || src.height;
            let sx = 0, sy = 0, sw = nw, sh = nh, dx, dy, dw, dh;
            if (a.length >= 9) [sx, sy, sw, sh, dx, dy, dw, dh] = [a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]];
            else if (a.length >= 5) [dx, dy, dw, dh] = [a[1], a[2], a[3], a[4]];
            else [dx, dy, dw, dh] = [a[1], a[2], nw, nh];
            window.__airportDraws[m[1].toUpperCase()] = { m: this.getTransform(), sx, sy, sw, sh, dx, dy, dw, dh, nw, nh, url: src.currentSrc || src.src, canvas: this.canvas, t: Date.now() };
          }
        } catch (e) {}
        return di.apply(this, arguments);
      };
    }
  }

  function setupVatgerColours() {
    if (!VATGER || window.__vatgerColours) return;
    window.__vatgerColours = true;
    const map = new Map(Object.entries(G.groundColorMap || {}).map(([k, v]) => [String(k).toLowerCase(), v]));
    const seen = new Map();
    const decided = new Map();   // colour -> replacement or '' (worked out once per colour)
    const pick = (c) => {
      let to = map.get(c) || '';
      if (!to && G.autoGroundColours !== false && /^#[0-9a-f]{6}$/.test(c) && c !== '#000000') {
        const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
        const L = (r + g + b) / 3;
        if (Math.max(r, g, b) - Math.min(r, g, b) <= 12 && L < 110) to = L < 20 ? '#C2C2C2' : L < 65 ? '#D1D1D1' : '#B4B4B4';
      }
      if (decided.size < 500) decided.set(c, to);
      return to;
    };
    // fillStyle / strokeStyle as text: canvas gives '#rrggbb' for solid colours and 'rgba(r, g, b, a)' otherwise.
    const norm = (v) => {
      if (typeof v !== 'string') return null;
      const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v);
      return m ? '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('') : v.toLowerCase();
    };
    const swap = (ctx, prop) => {
      const raw = ctx[prop];
      if (typeof raw !== 'string') return null;              // gradients and patterns are left alone
      if (seen.size < 200 || seen.has(raw)) seen.set(raw, (seen.get(raw) || 0) + 1);
      let to = decided.get(raw);
      if (to === undefined) { to = pick(norm(raw)); if (decided.size < 500) decided.set(raw, to); }
      if (!to) return null;
      ctx[prop] = to; return raw;
    };
    // The airport layer may be drawn on a normal canvas or on an off-screen one first; both are covered.
    for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) {
      if (!C) continue;
      const Q = C.prototype, f = Q.fill, fr = Q.fillRect, st = Q.stroke;
      Q.fill = function () { const old = swap(this, 'fillStyle'); try { return f.apply(this, arguments); } finally { if (old != null) this.fillStyle = old; } };
      Q.fillRect = function () { const old = swap(this, 'fillStyle'); try { return fr.apply(this, arguments); } finally { if (old != null) this.fillStyle = old; } };
      // Wide grey strokes (taxiways drawn as thick lines) as well; thin lines are left alone.
      Q.stroke = function () {
        const old = this.lineWidth >= 4 ? swap(this, 'strokeStyle') : null;
        try { return st.apply(this, arguments); } finally { if (old != null) this.strokeStyle = old; }
      };
    }
    // 24Scope's airport maps are pictures (dark grey surfaces), drawn with drawImage. They are drawn through a
    // filter that makes them light: inverted, with the hue turned back so the yellow taxi lines stay yellowish.
    // Dark grey #353535 becomes #CACACA, black buildings become near white, runways #B1B1B1.
    const images = new Map();
    const bigPicture = (src) => {
      if (!src || (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement)) return false;   // icons come from small canvases
      const w = src.naturalWidth || src.videoWidth || src.width || 0, h = src.naturalHeight || src.videoHeight || src.height || 0;
      return w >= 200 && h >= 200;
    };
    for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) {
      if (!C || !('filter' in C.prototype)) continue;
      const di = C.prototype.drawImage;
      C.prototype.drawImage = function (src) {
        if (!bigPicture(src)) return di.apply(this, arguments);
        if (!G.groundImageFilter || !/\/airports\//i.test(src.currentSrc || src.src || '')) return di.apply(this, arguments);
        const key = String(src.currentSrc || src.src || (src.constructor && src.constructor.name) || '?').slice(-60);
        if (images.size < 50 || images.has(key)) images.set(key, (images.get(key) || 0) + 1);
        const old = this.filter;
        this.filter = (old && old !== 'none' ? old + ' ' : '') + G.groundImageFilter;
        try { return di.apply(this, arguments); } finally { this.filter = old; }
      };
    }
    window.__groundImages = () => [...images.entries()].map(([k, n]) => k + ' x' + n).join(', ');
    window.__groundColours = () => [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([c, n]) => c + ' x' + n).join(', ');
    setTimeout(() => console.info(LOG + ' ground map colours (most used first): ' + window.__groundColours() + ' | pictures: ' + window.__groundImages()), 30000);
  }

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
      // Each stroke lies 45 degrees off the track (taken from the neighbouring dots), so it is always the
      // same diagonal seen from the aircraft, whatever its direction. A lone dot gets a plain "/".
      const L = (V.trailStrokeLength || 4) / 2, c = Math.SQRT1_2;
      dots.forEach(([x, y], i) => {
        const o = dots[i + 1] || dots[i - 1];
        let ux = 1, uy = 0;
        if (o) { const dx = o[0] - x, dy = o[1] - y, d = Math.hypot(dx, dy); if (d > 0.01) { ux = dx / d; uy = dy / d; } if (!dots[i + 1]) { ux = -ux; uy = -uy; } }
        // rotate the track direction by -45 degrees on the screen
        const sx = (ux + uy) * c * L, sy = (uy - ux) * c * L;
        ctx.moveTo(x - sx, y - sy); ctx.lineTo(x + sx, y + sy);
      });
      stroke.call(ctx);
      ctx.restore();
      begin.call(ctx);
    };
    window.__vatukTrail = (ctx, pts) => { drawTrail(ctx, pts.map((p) => [p.x, p.y])); return true; };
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

  // ---------- VATUK NODE: QDM labels as in EuroScope ----------
  //   079>- - - - - - - 17 - - - - - - -<259
  // The bearing at each end, horizontal, with an arrowhead along the line pointing into it; the distance above the middle.
  // 24Scope's own label texts are used, only their place and shape change. Returns true when it drew the label.
  window.__vatukLbl = (ctx, txt, x, y, kind) => {
    const L = window.__vatukLine;
    if (!VATUK || !L || !L.m || txt == null) return false;
    try {
      const d = ctx.getTransform().transformPoint(new DOMPoint(x, y));
      const p = L.m.inverse().transformPoint(d);              // into the coordinates the line was drawn in
      const dx = L.e.x - L.s.x, dy = L.e.y - L.s.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      let text = String(txt).trim(), ax, ay, align;
      if (kind === 'mid') {
        const nm = text.match(/(\d+(?:[.,]\d+)?)\s*nm/i);
        if (nm) text = nm[1];
        ax = (L.s.x + L.e.x) / 2; ay = (L.s.y + L.e.y) / 2 - 1; align = 'center';
      } else {
        text = text.replace(/[<>°]/g, '').trim();
        if (/^0+$/.test(text)) text = '360';               // north is 360, as in EuroScope
        const atStart = Math.hypot(p.x - L.s.x, p.y - L.s.y) <= Math.hypot(p.x - L.e.x, p.y - L.e.y);
        const out = atStart ? -1 : 1;                        // direction away from the line
        const ox = ux * out, oy = uy * out;
        const tip = atStart ? L.s : L.e;
        // Arrowhead along the line: its point on the end of the line, pointing into the line (079> ... <259).
        const k = 5, w = 3, bx = tip.x + ox * k, by = tip.y + oy * k;
        ctx.save();
        ctx.setTransform(L.m);
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1; ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(bx - oy * w, by + ox * w); ctx.lineTo(tip.x, tip.y); ctx.lineTo(bx + oy * w, by - ox * w);
        ctx.stroke();
        ctx.restore();
        ax = tip.x + ox * (k + 2); ay = tip.y + oy * (k + 2) + 4;
        align = ox < 0 ? 'right' : 'left';
      }
      ctx.save();
      ctx.setTransform(L.m);
      ctx.textAlign = align; ctx.textBaseline = kind === 'mid' ? 'bottom' : 'alphabetic';
      ctx.fillText(text, ax, ay);
      ctx.restore();
      return true;
    } catch (e) { return false; }
  };

  // ---------- VATUK NODE: QDM with double-click and hold ----------
  // 24Scope starts its QDM line on the second press of a double-click on the map and lets it follow the mouse.
  // The patch "QDM: double-click and hold" remembers that line; letting go of the left button removes it.
  // With Alt held (setting qdmKeepKey; 24Scope itself uses Shift) the line stays (permanent vector); that one is left alone.
  function setupQdmHold() {
    if (!(VATUK || VATGER) || !V.qdmHold || window.__vatukQdmHold) return;
    window.__vatukQdmHold = true;
    const release = (e) => {
      if (e.button !== 0) return;
      const h = window.__qdmHold;
      if (!h) return;
      window.__qdmHold = null;
      try { if (h.m['currentVector'] === h.v) h.m['currentVector'] = null; } catch (x) {}
    };
    window.addEventListener('pointerup', release, true);
    window.addEventListener('mouseup', release, true);
    window.addEventListener('blur', () => release({ button: 0 }));
  }

  // ---------- VATUK NODE: departure / arrival list colours (VATUK SMR) ----------
  // Every cell gets data-es-col="<kind>" from the text of its column header; the colours are in VATUK_LIST_CSS.
  const COLUMN_KINDS = [
    ['callsign', /^(C\/?S|CALLSIGN|CALL ?SIGN|CS|ACID)$/],
    ['type', /^(A\/?C|TYPE|ACFT|AC ?TYPE|AIRCRAFT)$/],
    ['stand', /^(STD|STAND|GATE)$/],
    ['ssr', /^(SSR|XPDR|PSSR|CODE SET)$/],                         // the code the pilot has set
    ['squawk', /^(ASSR|SQ|SQK|SQUAWK|CODE|ASQ|ASSIGNED SQ)$/],   // the code assigned by ATC
    ['status', /^(STS|STATUS|GND ?STS)$/],
    ['remark', /^(RMK|REMARKS?|SPAD|SCRATCH ?PAD|NOTES?)$/],
    ['route', /^(SID|STAR|RWY|RUNWAY|ALT|CFL|CLMB|CLB|INIT|IFL|ALTITUDE|DEP ?RWY|ARR ?RWY|APP|APPROACH|VIA|COPN|NFL)$/],
    ['airport', /^(ADEP|ADES|DEP|ARR|DEST|DEPA|ORIG|FROM|TO|RFL|FL|FR|RULES|R|ETA|EOBT)$/],
  ];
  const columnKind = (t) => {
    const k = String(t || '').trim().toUpperCase().replace(/[^A-Z0-9\/ ]/g, '').trim();
    if (!k) return null;
    for (const [kind, re] of COLUMN_KINDS) if (re.test(k)) return kind;
    return 'other';
  };
  const VATUK_LIST_CSS = (() => {
    const c = V.listColumns || {};
    const L = '[data-es-vlist]';
    let css = `
    ${L} { background: ${V.listBg} !important; }
    ${L} .content, ${L} table, ${L} tbody, ${L} thead, ${L} tr, ${L} td, ${L} th { background: transparent !important; border-color: #1E2A28 !important; }
    ${L} [data-es-hdr], ${L} [data-es-hdr] * { color: ${V.listHeader} !important; font-weight: normal !important; }
    ${L} [data-es-row]:hover { background: ${V.listRowHover} !important; }
    ${L} .title-bar { background: ${V.listTitleBg} !important; }
    ${L} .title-bar .title { color: ${V.listTitleText} !important; }
    ${L} [data-es-col] input, ${L} [data-es-col] select, ${L} [data-es-col] .dropdown-wrapper {
      background: transparent !important; border-color: transparent !important; color: inherit !important; }
    `;
    for (const [kind, col] of Object.entries(c)) {
      if (/^squawk/.test(kind)) continue;
      css += `${L} [data-es-row] > [data-es-col="${kind}"], ${L} [data-es-row] > [data-es-col="${kind}"] * { color: ${col} !important; }\n`;
    }
    // The SSR column (the code the pilot has set) in the plain list colour.
    if (c.airport) css += `${L} [data-es-row] > [data-es-col="ssr"], ${L} [data-es-row] > [data-es-col="ssr"] * { color: ${c.airport} !important; }\n`;
    for (const [state, col] of [['ok', c.squawkOk], ['bad', c.squawkBad]]) {
      if (col) css += `${L} [data-es-row] > [data-es-sq="${state}"], ${L} [data-es-row] > [data-es-sq="${state}"] * { color: ${col} !important; }\n`;
    }
    return css;
  })();

  // Squawk check for one list row. The assigned code is the ASSR / SQUAWK cell; the code the pilot has set is
  // an SSR cell in the same row or, when the list has none, the transponder code in 24Scope's aircraft data.
  const SQ = /^[0-7]{4}$/;
  const cellText = (cell) => {
    if (!cell) return '';
    const inp = cell.querySelector('input, select');
    return String(inp ? inp.value : cell.textContent).trim().replace(/Ø/g, '0');
  };
  let sqField, sqLogged = false;
  // The pilot entry 24Scope keeps for an aircraft (from its pilot list): gate, and the transponder code when the pilot
  // uses 24Scope Pilot.
  const pilotEntry = (ac) => {
    try { const l = window.__pilots && window.__pilots.value; return ac && Array.isArray(l) ? l.find((x) => x && x.playerName === ac.playername) || null : null; } catch (e) { return null; }
  };
  let entrySqKey;
  function pilotSquawk(ac) {
    if (!ac) return null;
    const pe = pilotEntry(ac);
    if (pe) {
      if (entrySqKey === undefined) {
        entrySqKey = Object.keys(pe).find((k) => /transponder|squawk|xpdr|^code$/i.test(k)) || null;
        console.info(LOG + ' pilot list fields: ' + Object.keys(pe).join(', ') + (entrySqKey ? ' (pilot squawk: ' + entrySqKey + ')' : ''));
      }
      if (entrySqKey) {
        const v = String(pe[entrySqKey] == null ? '' : pe[entrySqKey]).trim();
        if (/^\d{1,4}$/.test(v)) return v.padStart(4, '0');
      }
    }
    if (sqField === undefined) {
      // Look once for the property that holds the pilot's code (24Scope does not document it).
      sqField = null;
      for (const k of Object.keys(ac)) {
        if (/squawk|transponder|xpdr|^code$/i.test(k) && !/assign/i.test(k)) { sqField = k; break; }
      }
      if (!sqLogged) { sqLogged = true; console.info(LOG + ' squawk check: ' + (sqField ? 'pilot code in aircraft.' + sqField : 'no pilot code in the aircraft data, only an SSR column in the list can be used')); }
    }
    if (!sqField) return null;
    const v = String(ac[sqField] == null ? '' : ac[sqField]).trim();
    return SQ.test(v) ? v : (/^\d{1,4}$/.test(v) ? v.padStart(4, '0') : null);
  }
  const acByCallsign = (cs) => {
    cs = String(cs || '').trim().toUpperCase();
    if (!cs) return null;
    if (window.__acIndex && window.__acIndex.get(cs)) return window.__acIndex.get(cs);
    if (window.__vatgerByPn) for (const a of window.__vatgerByPn.values()) if (String(callsignOf(a)).toUpperCase() === cs) return a;
    return null;
  };
  // VATGER: an empty STAND cell is filled in with the gate 24Scope knows for that pilot (typed into 24Scope's own
  // field, so it is saved and shared as if you typed it). Once per aircraft, never while you are typing in it.
  // ---------- VATGER: stand from the position on the airport map ----------
  // 24Scope keeps no stand positions; the stand numbers are text in each airport's SVG map. The layer with the
  // stand numbers is found per map (not the taxiway layer, which has single letters such as "A"; not the runway
  // layer, whose numbers come in pairs 18 apart). An aircraft standing still on the ground, departing and without a
  // ground status, gets the stand label nearest to it, when that label is clearly the nearest one.
  const airportStands = {};   // ICAO -> { vbW, vbH, stands: [{ name, x, y }] } (viewBox units), or 'loading' / null
  async function loadStands(icao, url) {
    airportStands[icao] = 'loading';
    try {
      const txt = await fetch(url).then((r) => r.text());
      const host = document.createElement('div');
      host.style.cssText = 'position:absolute;left:-20000px;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
      host.innerHTML = txt;
      const svg = host.querySelector('svg');
      if (!svg) { airportStands[icao] = null; return; }
      const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      const vbW = vb[2] || parseFloat(svg.getAttribute('width')), vbH = vb[3] || parseFloat(svg.getAttribute('height'));
      svg.setAttribute('width', vbW); svg.setAttribute('height', vbH);   // 1 viewport pixel = 1 viewBox unit
      document.body.appendChild(host);
      const layers = new Map();
      for (const t of svg.querySelectorAll('text')) {
        let g = t; while (g.parentElement && g.parentElement !== svg) g = g.parentElement;
        const name = (t.textContent || '').trim();
        if (!name) continue;
        if (!layers.has(g)) layers.set(g, []);
        layers.get(g).push(t);
      }
      let best = null;
      for (const [, texts] of layers) {
        const names = texts.map((t) => t.textContent.trim().toUpperCase());
        if (names.some((n) => /^[A-Z]$/.test(n))) continue;                               // taxiways
        const rwy = names.every((n) => /^\d{2}[LRC]?$/.test(n)) && names.every((n) => {
          const v = parseInt(n, 10), r = v > 18 ? v - 18 : v + 18;
          return names.some((o) => parseInt(o, 10) === r);
        });
        if (rwy) continue;                                                                  // runways
        if (!best || texts.length > best.length) best = texts;
      }
      const stands = [];
      for (const t of best || []) {
        try {
          const b = t.getBBox(), m = t.getCTM();
          const p = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(m);
          const r = svg.getBoundingClientRect();
          stands.push({ name: t.textContent.trim(), x: p.x - 0 * r.left, y: p.y });
        } catch (e) {}
      }
      host.remove();
      airportStands[icao] = { vbW, vbH, stands };
      console.info(LOG + ' stands of ' + icao + ': ' + stands.map((x) => x.name).join(' '));
    } catch (e) { airportStands[icao] = null; }
  }
  // Screen position (canvas pixels) of a point of an airport map, from the last time 24Scope drew that map.
  const mapToCanvas = (d, st, x, y) => {
    const ix = x / st.vbW * d.nw, iy = y / st.vbH * d.nh;          // image pixels
    const px = d.dx + (ix - d.sx) / d.sw * d.dw, py = d.dy + (iy - d.sy) / d.sh * d.dh;
    return new DOMPoint(px, py).matrixTransform(d.m);
  };
  // Aircraft position in map (viewBox) units: 24Scope's world -> screen, then back through the transform the map was
  // drawn with. The canvas may or may not be scaled for the screen, so both are tried and the one on the map is used.
  function aircraftOnMap(a, d, st) {
    const sp = window.__toScreen(a.position);
    if (!sp) return null;
    const c = d.canvas, k = c && c.clientWidth ? c.width / c.clientWidth : (window.devicePixelRatio || 1);
    const inv = d.m.inverse();
    let best = null;
    for (const f of [k, 1]) {
      const q = new DOMPoint(sp.x * f, sp.y * f).matrixTransform(inv);
      const ix = (q.x - d.dx) / d.dw * d.sw + d.sx, iy = (q.y - d.dy) / d.dh * d.sh + d.sy;
      const x = ix / d.nw * st.vbW, y = iy / d.nh * st.vbH;
      const inside = x >= -5 && y >= -5 && x <= st.vbW + 5 && y <= st.vbH + 5;
      if (!best || (inside && !best.inside)) best = { x, y, inside };
    }
    return best;
  }
  const nearestStands = (st, m) => st.stands.map((s0) => ({ name: s0.name, d: Math.hypot(s0.x - m.x, s0.y - m.y) })).sort((p, q) => p.d - q.d);
  // For a bug report: what the stand finder sees for the departures on the ground.
  window.__standDebug = () => {
    const out = [];
    for (const a of (window.__vatgerByPn || new Map()).values()) {
      if (!a.isOnGround) continue;
      const icao = String((a.flightplan && a.flightplan.departing) || '').toUpperCase();
      const d = window.__airportDraws && window.__airportDraws[icao], st = airportStands[icao];
      let line = callsignOf(a) + ' ' + icao + ' gs=' + a.groundSpeed + ' map=' + (d ? 'yes' : 'no') + ' stands=' + (st && st.stands ? st.stands.length : String(st));
      if (d && st && st.stands) {
        const m = aircraftOnMap(a, d, st);
        line += ' at ' + (m ? Math.round(m.x) + ',' + Math.round(m.y) + (m.inside ? '' : ' (off map)') : '-') + ' of ' + Math.round(st.vbW) + 'x' + Math.round(st.vbH);
        if (m) line += ' nearest ' + nearestStands(st, m).slice(0, 3).map((n) => n.name + ':' + n.d.toFixed(1)).join(' ');
      }
      out.push(line);
    }
    return out.join('\n');
  };
  const standLastTry = new Map();
  const standLocal = new Map();   // playername -> stand found (shown greyed in the list when it is not saved)
  const standFails = new Map();
  function autoStands() {
    if (!STAND.on || !window.__vatgerByPn || !window.__toScreen || !window.__setStandFn) return;
    const now = Date.now();
    for (const a of window.__vatgerByPn.values()) {
      try {
        if (!a.isOnGround || !(a.isDeparting && a.isDeparting())) continue;
        const dl = (a.controllerData && a.controllerData.departureListData) || {};
        if (dl.stand || dl.groundStatus || (a.groundSpeed || a.speed || 0) > 1) continue;
        if (now - (standLastTry.get(a.playername) || 0) < 15000) continue;
        const icao = String((a.flightplan && a.flightplan.departing) || '').toUpperCase();
        const d = window.__airportDraws && window.__airportDraws[icao];
        if (!d || now - d.t > 3000) continue;
        if (airportStands[icao] === undefined) { loadStands(icao, d.url); continue; }
        const st = airportStands[icao];
        if (!st || st === 'loading' || !st.stands.length) continue;
        const m = aircraftOnMap(a, d, st);
        if (!m) continue;
        const near = nearestStands(st, m);
        const ok = near[0] && near[0].d < STAND.maxDistance && (!near[1] || near[0].d < near[1].d * 0.8);
        if (!ok) continue;
        standLocal.set(a.playername, near[0].name);   // always shown on your own screen (grey) in the departure list
        // Saving goes through 24Scope. The very first save is a probe: if it does not stick (you are an observer,
        // 24Scope shows "Observers cannot make changes"), saving is switched off for the rest of the session, so
        // there is only ever one message and the stand is only shown locally from then on.
        if (standSave === -1) continue;                 // known observer / cannot save: local only
        if (standSave === 0) {
          if (standProbing) continue;                   // one probe at a time
          standProbing = true;
          standLastTry.set(a.playername, now);
          window.__setStandFn(a, near[0].name);
          setTimeout(() => {
            const dl2 = (a.controllerData && a.controllerData.departureListData) || {};
            standSave = dl2.stand ? 1 : -1;
            standProbing = false;
          }, 4000);
          continue;
        }
        // Saving works: fill in every eligible aircraft, once each.
        if (now - (standLastTry.get(a.playername) || 0) < 15000) continue;
        standLastTry.set(a.playername, now);
        window.__setStandFn(a, near[0].name);
      } catch (e) {}
    }
  }
  let standSave = 0, standProbing = false;   // 0 = not tried, 1 = saving works, -1 = cannot save (observer)

  const standDone = new Set();
  // The departure list of any style: show the stand found on the map as grey placeholder text while the field is
  // empty, and (test mode) as a value. Scans the list itself, so it works in every style. Nothing is sent here.
  function setupStandList() {
    if (!STAND.on || window.__standList) return;
    window.__standList = true;
    const colIndex = (root, cls, re) => {
      const header = root.querySelector('thead tr') || root.querySelector('tr');
      if (!header) return [-1, null];
      const cols = [...header.children];
      return [cols.findIndex((c) => (c.classList && c.classList.contains(cls)) || re.test((c.textContent || '').trim())), header];
    };
    setInterval(() => {
      try {
        for (const root of document.querySelectorAll('[data-tutorial~="departure-list"]')) {
          const [si, header] = colIndex(root, 'stand', /^STAND$/i);
          const [ci] = colIndex(root, 'callsign', /^(C\/?S|CALLSIGN)$/i);
          if (si < 0 || ci < 0 || !header) continue;
          for (const row of root.querySelectorAll('tbody tr')) {
            const cells = row.children;
            if (cells.length <= Math.max(si, ci) || row === header) continue;
            const inp = cells[si].querySelector('input');
            if (!inp) continue;
            const ac = acByCallsign((cells[ci].textContent || '').trim());
            const loc = ac ? standLocal.get(ac.playername) || '' : '';
            if (inp.placeholder !== loc) inp.placeholder = loc;
            if (STAND.localTest && loc && !inp.value.trim() && document.activeElement !== inp) {
              inp.value = loc; inp.setAttribute('data-es-standtest', '');
            }
          }
        }
      } catch (e) {}
    }, 600);
  }
  function squawkState(cells, kinds) {
    const ai = kinds.indexOf('squawk');
    if (ai < 0) return;
    const cell = cells[ai], assigned = cellText(cell);
    let set = null;
    const si = kinds.indexOf('ssr');
    if (si >= 0) set = cellText(cells[si]);
    else {
      const ci = kinds.indexOf('callsign');
      const ac = ci >= 0 && acByCallsign(cellText(cells[ci]));
      set = pilotSquawk(ac);
    }
    const state = !SQ.test(assigned) ? null : !set ? (si >= 0 ? 'bad' : null) : (set === assigned ? 'ok' : 'bad');
    if (state) { if (cell.getAttribute('data-es-sq') !== state) cell.setAttribute('data-es-sq', state); }
    else if (cell.hasAttribute('data-es-sq')) cell.removeAttribute('data-es-sq');
  }

  function setupVatukLists() {
    if (!(VATUK || VATGER) || !V.lists || window.__vatukLists) return;
    window.__vatukLists = true;
    const style = document.createElement('style');
    style.id = 'vatuk-list-css';
    style.textContent = VATUK_LIST_CSS;
    (document.head || document.documentElement).appendChild(style);
    const ROOTS = '[data-tutorial~="departure-list"], [data-tutorial~="arrival-list"]';
    const mark = (el, name, val) => { if (el.getAttribute(name) !== val) el.setAttribute(name, val); };
    const tick = () => {
      try {
        for (const root of document.querySelectorAll(ROOTS)) {
          const win = root.closest('.window') || root;
          if (!win.hasAttribute('data-es-vlist')) win.setAttribute('data-es-vlist', '');
          // Header row: the element with the most children whose texts are known column names.
          let header = null, best = 2;
          for (const el of root.querySelectorAll('tr, div, ul')) {
            const kids = el.children;
            if (kids.length < 3 || kids.length > 40) continue;
            let n = 0;
            for (const k of kids) { const kd = columnKind(k.textContent); if (kd && kd !== 'other') n++; }
            if (n > best) { best = n; header = el; }
          }
          if (!header) continue;
          // 24Scope gives its list columns a class (stand, sid, rwy, clmb, assr ...); that is used first, the header text otherwise.
          const BY_CLASS = { callsign: 'callsign', atyp: 'type', stand: 'stand', sid: 'route', star: 'route', rwy: 'route', clmb: 'route',
            assr: 'squawk', status: 'status', rmk: 'remark', adep: 'airport', ades: 'airport', flightrules: 'airport' };
          const kinds = [...header.children].map((k) => {
            for (const c of k.classList || []) if (BY_CLASS[c]) return BY_CLASS[c];
            return columnKind(k.textContent) || 'other';
          });
          mark(header, 'data-es-hdr', '');
          for (const row of root.querySelectorAll(header.tagName)) {
            if (row === header || row.children.length !== kinds.length || row.contains(header) || header.contains(row)) continue;
            mark(row, 'data-es-row', '');
            const cells = [...row.children];
            cells.forEach((cell, i) => mark(cell, 'data-es-col', kinds[i]));
            squawkState(cells, kinds);
          }
        }
      } catch (e) {}
    };
    setInterval(tick, 500);
    tick();
  }

  // ---------- Tag lists and menus stay on the screen ----------
  // 24Scope opens a list next to the tag; near the bottom of the screen it then runs under the taskbar.
  // The list is moved up (and left) just far enough to stay visible, using the CSS "translate" property so
  // 24Scope's own position (top / left) is left alone.
  function visibleBottom() {
    let b = window.innerHeight;
    try {
      // The browser window can reach under the taskbar (full screen, or larger than the work area).
      const s = window.screen, top = window.screenY + (window.outerHeight - window.innerHeight);
      const work = (s.availTop || 0) + s.availHeight - top;
      if (work > 200 && work < b) b = work;
    } catch (e) {}
    return b;
  }
  function setupPopupClamp() {
    if (!SETTINGS.popupKeepOnScreen || window.__dutchPopupClamp) return;
    window.__dutchPopupClamp = true;
    const M = 4;
    setInterval(() => {
      const pops = document.querySelectorAll('.tag-popup');
      if (!pops.length) return;
      const maxB = visibleBottom() - M, maxR = window.innerWidth - M;
      for (const p of pops) {
        const old = (p.dataset.esShift || '0,0').split(',').map(Number);
        const r = p.getBoundingClientRect();
        // Where it would be without our shift.
        const top = r.top - old[1], bottom = r.bottom - old[1], left = r.left - old[0], right = r.right - old[0];
        let dy = bottom > maxB ? maxB - bottom : 0;
        if (top + dy < M) dy = M - top;               // taller than the screen: keep the top visible
        let dx = right > maxR ? maxR - right : 0;
        if (left + dx < M) dx = M - left;
        dx = Math.round(dx); dy = Math.round(dy);
        if (dx !== old[0] || dy !== old[1]) {
          p.dataset.esShift = dx + ',' + dy;
          p.style.translate = (dx || dy) ? dx + 'px ' + dy + 'px' : '';
        }
      }
    }, 60);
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
      nodes.forEach((n, i) => {
        const want = map[texts[i]];
        if (!want || want === texts[i]) return;            // same name (DEP, ALU): nothing to change
        const next = n.nodeValue.replace(texts[i], want);
        if (next !== n.nodeValue) n.nodeValue = next;        // only when it really changes, or the observer fires forever
      });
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
          if (none && t === '' && !k.children.length && k.textContent !== none) k.textContent = none;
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
  window.__spdMark = window.__spdMark || new Map();   // callsign -> { v: speed, m: '-' | '+' | '' } (VATUK, local only)
  const VALUE_KIND = /^(.*\S)\s+(CFL|ASP|AHD|ARC|XFL)$/;
  const VALUE_LABEL = { CFL: 'CFL', ASP: 'ASP', AHD: 'AHDG', ARC: 'ARC', XFL: 'XFL' };
  const isValue = (t) => /^(A\d{2,3}|H?\d{2,3}|FL\d{2,3}|R\d{1,2})$/.test(t);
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
    if (m) popup.__esKind = m[2];
    const callsign = popup.__esCallsign || (span ? span.textContent.trim() : '');
    // VATUK: a "-" and "+" behind every speed in the ASP list. Click 220 for 220, its "-" for 220 or less (22- in
    // the tag), its "+" for 220 or more (22+). 24Scope gets 220 either way; the - / + is kept on your screen only.
    if (VATUK && V.speedPlusMinus !== false && (popup.__esKind || '') === 'ASP') {
      if (!popup.hasAttribute('data-es-asp')) popup.setAttribute('data-es-asp', '');
      for (const i of listItems) {
        const t = (i.span ? i.span.textContent : i.text || '').trim();
        if (!/^\d{2,3}$/.test(t)) continue;
        // "-" on the left of the speed, "+" on the right (as <i>, so the speed stays the first <span>).
        for (const sign of ['-', '+']) {
          if (i.b.querySelector(`:scope > i.es-pm-btn[data-pm="${sign}"]`)) continue;
          const el = document.createElement('i');
          el.className = 'es-pm-btn';
          el.setAttribute('data-pm', sign);
          el.textContent = sign;
          if (sign === '-') i.b.insertBefore(el, i.b.firstChild); else i.b.appendChild(el);
        }
        if (!i.b.__esPmHook) {
          i.b.__esPmHook = true;
          const note = (e) => {
            const v = Number(((i.b.querySelector('span') || i.b).textContent || '').trim());
            const btn = e.target && e.target.closest && e.target.closest('.es-pm-btn');
            window.__spdMark.set(popup.__esCallsign || callsign, { v, m: btn ? btn.getAttribute('data-pm') : '' });
          };
          i.b.addEventListener('pointerdown', note, true);
          i.b.addEventListener('click', note, true);
        }
      }
    }
    // VATUK: 360 at the top of the AHDG list as well, so a north heading is one click away from 005 too.
    // The extra row scrolls 24Scope's own list to its 360 and clicks that one.
    if ((VATUK || VATGER) && V.headingList360 !== false && (popup.__esKind || '') === 'AHD') {
      const txt = (b) => (((b.querySelector('span') || b).textContent) || '').trim();
      const vals = listItems.filter((i) => /^H?\d{3}$/.test(i.text) && !i.b.classList.contains('es-h360'));
      const has360 = vals.some((i) => /^H?360$/.test(i.text));
      let top = popup.querySelector(':scope > .es-h360');
      if (has360 || !vals.length) { if (top) top.remove(); }
      else {
        const prefix = /^H/.test(vals[0].text) ? 'H' : '';
        if (!top) {
          top = document.createElement('button');
          top.type = 'button';
          top.className = 'item es-h360';
          top.innerHTML = '<span></span>';
          top.addEventListener('pointerdown', (e) => e.stopPropagation());
          top.addEventListener('click', (e) => {
            e.stopPropagation();
            const find = () => [...popup.querySelectorAll('button.item:not(.pinned):not(.es-h360)')].find((b) => /^H?360$/.test(txt(b)));
            const press = (el) => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })); el.click(); };
            const seek = (dir, n) => {
              const it = find();
              if (it) { press(it); return; }
              const ar = popup.querySelector(dir === 'down' ? '.arrow[data-es-down]' : '.arrow[data-es-up]');
              if (!ar || n > 80) { if (dir === 'down') seek('up', 0); return; }
              const before = popup.querySelector('button.item:not(.pinned):not(.es-h360)');
              const firstText = before ? txt(before) : '';
              press(ar);
              requestAnimationFrame(() => requestAnimationFrame(() => {
                const now = popup.querySelector('button.item:not(.pinned):not(.es-h360)');
                if (now && txt(now) === firstText && n > 2) { if (dir === 'down') seek('up', 0); return; }   // that way is at its end
                seek(dir, n + 1);
              }));
            };
            seek('down', 0);
          });
        }
        const ts = top.querySelector('span');
        if (ts.textContent !== prefix + '360') ts.textContent = prefix + '360';   // only when different: no endless DOM updates
        if (vals[0].b.previousElementSibling !== top) vals[0].b.insertAdjacentElement('beforebegin', top);
      }
    }
    // VATUK: levels below the transition level as an altitude (030 -> A30), as in the tag. Display only.
    if (VATUK && /^(CFL|XFL)$/.test(popup.__esKind || '')) {
      for (const i of listItems) {
        const t = (i.span ? i.span.textContent : i.text || '').trim();
        if (/^\d{3}$/.test(t) && Number(t) * 100 < vatukTL() && i.span) i.span.textContent = 'A' + Number(t);
      }
    }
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
      // "Free" under More: does the same as Release (it clicks 24Scope's own Release item). Just for fun.
      const release = info.find((i) => !i.b.classList.contains('es-free') && /^(Release|Unassume)$/.test(i.b.__esLabel || i.text));
      let freeBtn = popup.querySelector(':scope > .es-free');
      if (release && SETTINGS.menuFree !== false) {
        if (!freeBtn) {
          freeBtn = document.createElement('button');
          freeBtn.type = 'button';
          freeBtn.className = 'item es-free';
          freeBtn.innerHTML = '<span>Free</span>';
          freeBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
          freeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const r = [...popup.querySelectorAll('button.item:not(.es-free)')].find((b) => /^(Release|Unassume)$/.test(b.__esLabel || ((b.querySelector('span') || b).textContent || '').trim()));
            if (r) r.click();
          });
          popup.appendChild(freeBtn);
        }
        flag(freeBtn, 'data-es-more', true);
        hidden++;
      } else if (freeBtn) freeBtn.remove();
      for (const i of info) {
        if (i.b.classList.contains('es-free')) continue;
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
  if (window.__topskyTestMode) window.__topskyTest = { addCss, setupTagMenu, setupStatusNames, setupRemarkDot, setupFont, setupVatukDrawing, setupVatgerColours, setupAirportDraws, setupStandList, autoStands, setupVatukLists, setupPopupClamp, setupQdmHold, VATUK };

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

  // The main file and every file it (indirectly) imports: { file name: source text }, main file first.
  async function fetchChunks(base, main) {
    const get = async (name) => {
      const r = await fetch(base + name);
      if (!r.ok) throw new Error(name + ': HTTP ' + r.status);
      return r.text();
    };
    const files = { [main]: await get(main) };
    let todo = [main];
    while (todo.length) {
      const next = new Set();
      for (const n of todo) for (const m of files[n].matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"`])\.\/([\w.-]+\.js)\1/g)) if (!(m[2] in files)) next.add(m[2]);
      todo = [...next];
      const texts = await Promise.all(todo.map(get));
      todo.forEach((n, i) => { files[n] = texts[i]; });
    }
    return files;
  }

  async function run() {
    window.stop();
    installTheme();
    setupFont();
    setupVatukDrawing();
    setupVatgerColours();
    setupAirportDraws();
    setupStandList();
    if (STAND.on) setInterval(autoStands, 2000);
    const html = await fetch(location.href, { cache: 'no-store' }).then((r) => r.text());
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const tag = [...doc.querySelectorAll('script[src]')].find((s) => BUNDLE_RE.test(s.getAttribute('src') || ''));
    if (!tag) throw new Error('main bundle not found in page HTML');
    const bundleUrl = new URL(tag.getAttribute('src'), location.href).href;
    tag.remove();

    let moduleUrl = bundleUrl;
    let report = null;
    let importMap = null;
    try {
      const base = new URL('./', bundleUrl).href;
      const main = new URL(bundleUrl).pathname.split('/').pop();
      const files = await fetchChunks(base, main);
      const patched = patchBundle(files);
      report = patched.report;
      // The files import each other (also in circles), so they cannot point at each other's blob: address
      // directly. They import by name ("topsky/<file>") and an import map tells the browser where each one is.
      const IMPORT_RE = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"`])\.\/([\w.-]+\.js)\2/g;
      const imports = {};
      for (const [name, text] of Object.entries(patched.mods)) {
        if (name !== main && text === files[name] && text.search(IMPORT_RE) < 0) { imports['topsky/' + name] = base + name; continue; }   // untouched: the original file
        const fixed = text
          .replace(IMPORT_RE, (m, head, q, file) => files[file] ? `${head}${q}topsky/${file}${q}` : `${head}${q}${base}${file}${q}`)
          .replace(/\bimport\.meta\.resolve\(/g, `((__s)=>new URL(__s,${JSON.stringify(bundleUrl)}).href)(`)
          .replace(/\bimport\.meta\.url\b/g, JSON.stringify(base + name));
        imports['topsky/' + name] = URL.createObjectURL(new Blob([fixed], { type: 'text/javascript' }));
      }
      if (Object.keys(files).length > 1) {
        if (!(HTMLScriptElement.supports && HTMLScriptElement.supports('importmap'))) throw new Error('this browser is too old (no import maps)');
        importMap = { imports };
      }
      moduleUrl = imports['topsky/' + main];
    } catch (e) {
      report = null; importMap = null; moduleUrl = bundleUrl;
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

    if (importMap) {
      const im = document.createElement('script');
      im.type = 'importmap';
      im.textContent = JSON.stringify(importMap);
      document.head.appendChild(im);
    }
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
    setupVatukLists();
    setupPopupClamp();
    setupQdmHold();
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
