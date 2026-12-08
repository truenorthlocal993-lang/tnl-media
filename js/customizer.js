/* True North Local: "Try your look, live." customizer (homepage).
   Pure client-side. No network calls, no storage, nothing is sent until the visitor orders.
   Fonts are the ones the page already loads. Photos are stock photos (Unsplash, and Pexels for 8 trades); see review/CHANGES.md for sources. */
(function () {
  var root = document.getElementById("lk");
  var mount = root && root.querySelector("[data-tyl-controls]");
  var stage = root && root.querySelector("[data-tyl-stage]");
  if (!root || !mount || !stage) return;

  /* ---------- data ---------- */
  var ICONS = {
    plumber: "M12 3.5C12 3.5 6 10 6 14a6 6 0 0 0 12 0c0-4-6-10.5-6-10.5z",
    electrician: "M13 2.5 5 13.5h6l-1 8 8-11h-6z",
    salon: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 7.9 20 18M8.1 16.1 20 6",
    roofer: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5h4v5",
    hvac: "M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8 20.2 7.2M9.5 4.2 12 6.7l2.5-2.5M9.5 19.8 12 17.3l2.5 2.5",
    landscaper: "M5 19.5C5 11 10 5.5 20 4.5 20 14.5 15 19.5 7 19.5M5 19.5C8 14.5 11 11.5 15 9.5",
    cleaning: "M8 10h6.5a1.5 1.5 0 0 1 1.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20v-8.5A1.5 1.5 0 0 1 8 10zM9 10V7.5h4.5V10M13.5 7.5 17 6M17 6h3.5M6.5 13.5H16",
    barber: "M8 3h8v3H8zM8 18h8v3H8zM9 6v12h6V6M9 10.5l6-2.5M9 15.5l6-2.5",
    restaurant: "M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.5-3 4-3 7 0 2 1 3 3 3",
    auto: "M4.5 16v-4l2-5h11l2 5v4M3.5 16h17M3.5 16v3h3v-3M17.5 16v3h3v-3M6.5 12h11",
    contractor: "M13.5 3.5l7 7-2.5 2.5-7-7zM11.5 7.5 3.8 15.2a2 2 0 0 0 2.8 2.8l7.7-7.7",
    painter: "M5 4h12v5H5zM17 6.5h3v5h-8v3M11 14.5h2v6h-2z",
    pest: "M12 8a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0v-3a4 4 0 0 1 4-4zM9.2 7.5a3 3 0 0 1 5.6 0M4 12.5h4M16 12.5h4M5 19l3-2.2M19 19l-3-2.2M5 6l3 2.2M19 6l-3 2.2M12 9.5v10",
    fitness: "M3 9.5v5M6 7v10M18 7v10M21 9.5v5M6 12h12",
    dentist: "M8 3.5c-2.5 0-4 2-4 4.5 0 2 1 3 1.5 5S6.5 20.5 8 20.5c1.5 0 1.5-4 4-4s2.5 4 4 4c1.5 0 2-5.5 2.5-7.5S20 10 20 8c0-2.5-1.5-4.5-4-4.5-2 0-2.5 1-4 1s-2-1-4-1z",
    other: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a3 3 0 0 0 5.3 1.9M9.3 10.9a3 3 0 0 0 5.4 0M14.7 10.9A3 3 0 0 0 20 9M10 20v-5h4v5"
  };

  var TRADES = [
    { id: "plumber", label: "Plumber", photo: "img/tyl/plumber.jpg", head: "Leaks fixed. Done right.", sub: "Leak repair, drain clearing and water heater replacement.", cta: "Call now", svc: ["Leak repair", "Drains", "Water heaters", "Fixture installs"] },
    { id: "electrician", label: "Electrician", photo: "img/tyl/electrician.jpg", head: "Safe wiring. Clean work.", sub: "Panel upgrades, lighting and repairs.", cta: "Get a quote", svc: ["Panel upgrades", "Lighting", "Repairs"] },
    { id: "salon", label: "Salon", photo: "img/tyl/salon.jpg", head: "Walk out feeling new.", sub: "Cuts, color and styling by people who listen.", cta: "Book now", svc: ["Cuts", "Color", "Styling"] },
    { id: "roofer", label: "Roofer", photo: "img/tyl/roofer.jpg", head: "A roof you can stop thinking about.", sub: "Repairs, replacements and inspections.", cta: "Get a quote", svc: ["Repairs", "Replacements", "Inspections"] },
    { id: "hvac", label: "HVAC", photo: "img/tyl/hvac.jpg", head: "Warm in winter, cool in summer.", sub: "Installs, repairs and seasonal service.", cta: "Book a visit", svc: ["Heating", "Cooling", "Service visits"] },
    { id: "landscaper", label: "Landscaper", photo: "img/tyl/landscaper.jpg", head: "Yards that look cared for.", sub: "Lawn mowing, planting and yard cleanups.", cta: "Get a quote", svc: ["Lawn care", "Planting", "Cleanups"] },
    { id: "cleaning", label: "Cleaning", photo: "img/tyl/cleaning.jpg", head: "Come home to a clean space.", sub: "Homes and offices, on your schedule.", cta: "Book a clean", svc: ["Home cleaning", "Office cleaning", "Deep cleans"] },
    { id: "barber", label: "Barber", photo: "img/tyl/barber.jpg", head: "Fresh cut, fresh start.", sub: "Cuts, fades and beard trims.", cta: "Book now", svc: ["Haircuts", "Beard trims"] },
    { id: "restaurant", label: "Restaurant", photo: "img/tyl/restaurant.jpg", head: "Good food, easy to find.", sub: "Your menu, hours and location in one place.", cta: "See the menu", svc: ["Menu", "Hours", "Location"] },
    { id: "auto", label: "Auto repair", photo: "img/tyl/auto.jpg", head: "Back on the road.", sub: "Repairs, maintenance and diagnostics.", cta: "Book a visit", svc: ["Repairs", "Maintenance", "Diagnostics"] },
    { id: "contractor", label: "Contractor", photo: "img/tyl/contractor.jpg", head: "Homes built around you.", sub: "Kitchens, baths and whole-home remodeling.", cta: "Get a quote", svc: ["Kitchens", "Bathrooms", "Additions"] },
    { id: "painter", label: "Painter", photo: "img/tyl/painter.jpg", head: "Fresh color, clean lines.", sub: "Interior and exterior painting, done neatly.", cta: "Get a quote", svc: ["Interior painting", "Exterior painting"] },
    { id: "pest", label: "Pest control", head: "Pest problems, handled.", sub: "Inspections, treatment and prevention.", cta: "Book a visit", svc: ["Inspections", "Treatment", "Prevention", "Rodent control"] },
    { id: "fitness", label: "Fitness", photo: "img/tyl/fitness.jpg", head: "Train with a plan.", sub: "Classes and coaching for all levels.", cta: "Join now", svc: ["Classes", "Coaching", "Programs"] },
    { id: "dentist", label: "Dentist", photo: "img/tyl/dentist.jpg", head: "A calm visit, a healthy smile.", sub: "Checkups, cleanings and treatment.", cta: "Book a visit", svc: ["Checkups", "Cleanings", "Treatment"] },
    { id: "other", label: "Other", photo: "img/tyl/other.jpg", head: "Look as good as your work.", sub: "A clear site made from your real work.", cta: "Call now", svc: ["Services", "Work", "Contact"] }
  ];
  var TRADE = {};
  TRADES.forEach(function (t) { TRADE[t.id] = t; });

  var FONTS = {
    modern: { label: "Modern", sample: "Manrope", h: '"Manrope","Inter",system-ui,sans-serif', b: '"Inter",system-ui,sans-serif', hw: 800, hs: 1 },
    clean: { label: "Clean", sample: "Inter", h: '"Inter",system-ui,sans-serif', b: '"Inter",system-ui,sans-serif', hw: 700, hs: 1 },
    sharp: { label: "Sharp", sample: "Sora", h: '"Sora","Manrope",system-ui,sans-serif', b: '"Inter",system-ui,sans-serif', hw: 700, hs: 0.94 },
    classic: { label: "Classic", sample: "Playfair", h: '"Playfair Display",Georgia,"Times New Roman",serif', b: 'Georgia,"Times New Roman",serif', hw: 700, hs: 0.98 },
    friendly: { label: "Friendly", sample: "Fredoka", h: '"Fredoka","Manrope",system-ui,sans-serif', b: '"Inter",system-ui,sans-serif', hw: 600, hs: 1.02 },
    technical: { label: "Technical", sample: "JetBrains Mono", h: '"JetBrains Mono",ui-monospace,Menlo,monospace', b: '"Inter",system-ui,sans-serif', hw: 500, hs: 0.78 }
  };
  var FONT_ORDER = ["modern", "clean", "sharp", "classic", "friendly", "technical"];

  /* each style is a starting point; font, button shape, layout and light/dark can then be changed on their own */
  var STYLES = {
    modern: { label: "Modern", note: "Clean type, soft corners and a split layout.", font: "modern", shape: "rounded", layout: "split", mode: "light", r: 14, btn: "fill", upper: false,
      light: { bg: "#f5f6f8", card: "#ffffff", nav: "#0b1220" }, dark: { bg: "#0b1220", card: "#15213b", nav: "#070c16" } },
    bold: { label: "Bold", note: "Big type, sharp corners and a lot of energy.", font: "sharp", shape: "square", layout: "photo", mode: "light", r: 4, btn: "fill", upper: true,
      light: { bg: "#ffffff", card: "#f1f2f4", nav: "#111111" }, dark: { bg: "#0e0e10", card: "#1b1b1f", nav: "#000000" } },
    classic: { label: "Classic", note: "Serif type, square corners and a centered layout.", font: "classic", shape: "square", layout: "centered", mode: "light", r: 0, btn: "outline", upper: false,
      light: { bg: "#f6f1e8", card: "#fffaf3", nav: "#1c1917" }, dark: { bg: "#1c1917", card: "#2a2522", nav: "#110f0e" } },
    dark: { label: "Dark", note: "Dark surfaces, soft corners and a split layout.", font: "modern", shape: "rounded", layout: "split", mode: "dark", r: 12, btn: "fill", upper: false,
      light: { bg: "#eef1f6", card: "#ffffff", nav: "#05070d" }, dark: { bg: "#0b1220", card: "#111b31", nav: "#05070d" } },
    minimal: { label: "Minimal", note: "Simple type, square corners and a centered layout.", font: "clean", shape: "square", layout: "centered", mode: "light", r: 0, btn: "outline", upper: false,
      light: { bg: "#ffffff", card: "#f5f5f5", nav: "#ffffff" }, dark: { bg: "#0a0a0a", card: "#171717", nav: "#0a0a0a" } },
    warm: { label: "Warm", note: "Soft type, rounded corners and a split layout.", font: "modern", shape: "rounded", layout: "split", mode: "light", r: 20, btn: "fill", upper: false,
      light: { bg: "#faf6f1", card: "#fffdf9", nav: "#3b2a22" }, dark: { bg: "#1d1612", card: "#2b211b", nav: "#140e0a" } },
    fresh: { label: "Fresh", note: "Rounded type, pill buttons and plenty of air.", font: "friendly", shape: "pill", layout: "split", mode: "light", r: 22, btn: "fill", upper: false,
      light: { bg: "#f0f8f5", card: "#ffffff", nav: "#ffffff" }, dark: { bg: "#0c1714", card: "#14251f", nav: "#08100e" } },
    elegant: { label: "Elegant", note: "Refined serif type, fine lines and a centered layout.", font: "classic", shape: "rounded", layout: "centered", mode: "light", r: 6, btn: "fill", upper: false,
      light: { bg: "#faf7f2", card: "#ffffff", nav: "#faf7f2" }, dark: { bg: "#14120f", card: "#211e19", nav: "#0e0c0a" } },
    industrial: { label: "Industrial", note: "Technical type, hard edges and a full-photo hero.", font: "technical", shape: "square", layout: "photo", mode: "light", r: 2, btn: "fill", upper: true,
      light: { bg: "#eceff1", card: "#ffffff", nav: "#1f2937" }, dark: { bg: "#101214", card: "#1b1e22", nav: "#0a0b0c" } }
  };
  var STYLE_ORDER = ["modern", "bold", "classic", "dark", "minimal", "warm", "fresh", "elegant", "industrial"];

  var COLORS = [
    ["teal", "Teal", "#12b5ad"], ["orange", "Orange", "#e8672c"], ["blue", "Blue", "#2f6bff"], ["red", "Red", "#e23d3d"],
    ["green", "Green", "#2f9e5b"], ["gold", "Gold", "#c9a045"], ["pink", "Pink", "#ec5a8b"], ["purple", "Purple", "#7c4dff"],
    ["navy", "Navy", "#1e3a8a"], ["slate", "Slate", "#475569"], ["brown", "Brown", "#8a5a3c"], ["black", "Black", "#111111"]
  ];
  var COLOR = {};
  COLORS.forEach(function (c) { COLOR[c[0]] = c; });

  var SHAPES = [["square", "Square", 2], ["rounded", "Rounded", 10], ["pill", "Pill", 999]];
  var LAYOUTS = [
    ["photo", "Photo", "Full-width photo with the headline on top."],
    ["split", "Split", "Photo above, headline and button below."],
    ["centered", "Centered", "Centered headline with the photo below."]
  ];
  var TABS = [["business", "Business"], ["style", "Style"], ["color", "Color"], ["layout", "Layout"]];

  var s = { trade: "plumber", style: "modern", color: "orange", custom: "#e8672c", font: "modern", shape: "rounded", layout: "split", mode: "light", name: "", tagline: "", phone: "" };

  /* ---------- helpers ---------- */
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return [232, 103, 44];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function hex(c) { return "#" + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function lum(c) {
    var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function inkOn(c) { return contrast(c, [255, 255, 255]) >= 3.3 ? "#ffffff" : "#111111"; }
  /* HT fix: button label must reach 4.5:1. Keep white text if a slightly darker accent gets there and still shows on the page; otherwise use black text. */
  function onAccent(c, bg) {
    var w = [255, 255, 255];
    if (contrast(c, w) >= 4.5) return { c: c, ink: "#ffffff" };
    var d = c, i = 0;
    while (contrast(d, w) < 4.5 && i < 4) { d = mix(d, [0, 0, 0], 0.07); i += 1; }
    if (contrast(d, w) >= 4.5 && contrast(d, bg) >= 3) return { c: d, ink: "#ffffff" };
    return { c: c, ink: "#000000" };
  }
  /* keep the chosen color visible on the page background: nudge it lighter (dark mode) or darker (light mode) */
  function visible(accent, bg) {
    var a = accent, i = 0, target = lum(bg) < 0.3 ? [255, 255, 255] : [0, 0, 0];
    while (contrast(a, bg) < 3.1 && i < 24) { a = mix(a, target, 0.12); i += 1; }
    return a;
  }
  function accentHex() { return s.color === "custom" ? s.custom : COLOR[s.color][2]; }
  function colorToken() { return s.color === "custom" ? "x" + s.custom.replace("#", "").toLowerCase() : s.color; }

  function icon(id, size, extra) {
    return '<svg class="tyl-ic" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"' + (extra || "") + '><path d="' + ICONS[id] + '"/></svg>';
  }

  /* ---------- controls ---------- */
  function radio(name, value, label, checked, inner, cls) {
    return '<label class="tyl-opt ' + (cls || "") + '"><input type="radio" name="tyl-' + name + '" value="' + value + '"' + (checked ? " checked" : "") + '><span class="tyl-card"><span class="tyl-face">' + inner + '</span><span class="tyl-lab">' + esc(label) + '</span></span></label>';
  }

  function build() {
    var tabs = '<div class="tyl-tabs" role="tablist" aria-label="Website options">' + TABS.map(function (t, i) {
      return '<button type="button" role="tab" class="tyl-tab" id="tyl-tab-' + t[0] + '" aria-controls="tyl-panel-' + t[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + t[1] + '</button>';
    }).join("") + "</div>";

    var business =
      '<div class="tyl-field"><label for="lk-name">Business name</label><input type="text" id="lk-name" maxlength="40" autocomplete="organization" placeholder="Your Business Name"></div>' +
      '<fieldset class="tyl-set"><legend>What you do</legend><div class="tyl-trades">' + TRADES.map(function (t) {
        return radio("trade", t.id, t.label, t.id === s.trade, icon(t.id, 22), "tyl-trade");
      }).join("") + "</div></fieldset>" +
      '<div class="tyl-two"><div class="tyl-field"><label for="lk-tag">Tagline <span>(optional)</span></label><input type="text" id="lk-tag" maxlength="60" autocomplete="off" placeholder="A short line about you"></div>' +
      '<div class="tyl-field"><label for="lk-phone">Phone number <span>(optional)</span></label><input type="tel" id="lk-phone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="(555) 555-0123"></div></div>';

    var style =
      '<fieldset class="tyl-set"><legend>Style</legend><div class="tyl-styles">' + STYLE_ORDER.map(function (k) {
        var st = STYLES[k], l = st.light;
        var sf = FONTS[st.font];
        var face = '<span class="tyl-mini" style="--mb:' + l.bg + ';--mc:' + l.card + ';--mn:' + l.nav + ';--mr:' + Math.min(st.r, 8) + 'px;--mh:' + sf.h.replace(/"/g, "&quot;") + ';--mhw:' + sf.hw + '"><i></i><em>Aa</em><u></u></span>';
        return radio("style", k, st.label, k === s.style, face, "tyl-style");
      }).join("") + '</div><p class="tyl-note" data-tyl-note aria-live="polite"></p></fieldset>' +
      '<fieldset class="tyl-set"><legend>Font pairing</legend><div class="tyl-fonts">' + FONT_ORDER.map(function (k) {
        var f = FONTS[k];
        return radio("font", k, f.label, k === s.font, '<span class="tyl-aa" style="font-family:' + f.h.replace(/"/g, "&quot;") + ';font-weight:' + f.hw + '">Aa</span>', "tyl-font");
      }).join("") + "</div></fieldset>";

    var color =
      '<fieldset class="tyl-set"><legend>Color</legend><div class="tyl-colors">' + COLORS.map(function (c) {
        return '<label class="tyl-sw"><input type="radio" name="tyl-color" value="' + c[0] + '"' + (c[0] === s.color ? " checked" : "") + '><span class="tyl-dot" style="--c:' + c[2] + '"></span><span class="tyl-sr">' + c[1] + "</span></label>";
      }).join("") +
      '<label class="tyl-sw tyl-sw-custom"><input type="radio" name="tyl-color" value="custom"><span class="tyl-dot tyl-dot-custom" style="--c:' + s.custom + '"></span><span class="tyl-sr">Custom color</span></label></div>' +
      '<div class="tyl-custom"><label for="tyl-picker">Custom color</label><input type="color" id="tyl-picker" value="' + s.custom + '"><output for="tyl-picker" data-tyl-hex>' + s.custom + '</output></div><p class="tyl-note">The preview may adjust this color so text stays readable. Your order saves the color you picked.</p></fieldset>' +
      '<fieldset class="tyl-set"><legend>Light or dark</legend><div class="tyl-seg">' +
      radio("mode", "light", "Light", s.mode === "light", "", "tyl-segopt") + radio("mode", "dark", "Dark", s.mode === "dark", "", "tyl-segopt") + "</div></fieldset>";

    var layout =
      '<fieldset class="tyl-set"><legend>Hero layout</legend><div class="tyl-layouts">' + LAYOUTS.map(function (l) {
        return radio("layout", l[0], l[1], l[0] === s.layout, '<span class="tyl-lay tyl-lay-' + l[0] + '"><i></i><b></b><u></u></span>', "tyl-layout");
      }).join("") + '</div><p class="tyl-note" data-tyl-laynote aria-live="polite"></p></fieldset>' +
      '<fieldset class="tyl-set"><legend>Button shape</legend><div class="tyl-shapes">' + SHAPES.map(function (b) {
        return radio("shape", b[0], b[1], b[0] === s.shape, '<span class="tyl-shp" style="border-radius:' + b[2] + 'px"></span>', "tyl-shape");
      }).join("") + "</div></fieldset>";

    var panels = [["business", business], ["style", style], ["color", color], ["layout", layout]].map(function (p, i) {
      return '<div class="tyl-panel" role="tabpanel" id="tyl-panel-' + p[0] + '" aria-labelledby="tyl-tab-' + p[0] + '"' + (i ? " hidden" : "") + ">" + p[1] + "</div>";
    }).join("");

    mount.innerHTML = tabs + '<div class="tyl-panels">' + panels + "</div>";
  }

  /* ---------- preview ---------- */
  function previewHTML() {
    return '<div class="tyl-device" data-tyl-device><div class="tyl-screen" data-tyl-screen>' +
      '<div class="tyl-nav"><span class="tyl-biz" data-t="biz"></span><span class="tyl-navcta" data-t="cta"></span></div>' +
      '<div class="tyl-hero"><div class="tyl-media" data-t="media"></div><div class="tyl-copy">' +
      '<div class="tyl-eyebrow" data-t="tag"></div><div class="tyl-h" data-t="head"></div><div class="tyl-sub" data-t="sub"></div>' +
      '<span class="tyl-btn" data-t="cta"></span><div class="tyl-call" data-t="phone"></div></div></div>' +
      '<ul class="tyl-svc" data-t="svc"></ul></div></div>';
  }

  var screen, media, noteEl, layNoteEl, picker, hexEl, dotCustom, curPhoto = "";
  function setAll(sel, text) { screen.querySelectorAll(sel).forEach(function (n) { n.textContent = text; }); }

  function palette() {
    var st = STYLES[s.style], m = st[s.mode], dark = s.mode === "dark";
    var bg = rgb(m.bg), ac = visible(visible(rgb(accentHex()), bg), rgb(m.card)), oa = onAccent(ac, bg);
    return {
      bg: m.bg, card: m.card, nav: m.nav, navInk: lum(rgb(m.nav)) > 0.5 ? "#0f172a" : "#ffffff",
      ink: dark ? "#f3f6fb" : "#0f172a", mut: dark ? "#b9c4d6" : "#475569",
      line: dark ? "rgba(255,255,255,.14)" : "rgba(15,23,42,.12)",
      ac: hex(oa.c), acInk: oa.ink, st: st, navLine: lum(rgb(m.nav)) > 0.8 || (lum(rgb(m.nav)) > 0.6 && !dark)
    };
  }

  function draw() {
    var t = TRADE[s.trade], p = palette(), st = p.st, f = FONTS[s.font];
    var shapeR = s.shape === "pill" ? 999 : s.shape === "rounded" ? 10 : 2;
    var biz = s.name.replace(/\s+/g, " ").trim() || "Your Business Name";
    var tag = s.tagline.replace(/\s+/g, " ").trim();
    var phone = s.phone.replace(/[^0-9+()\-.\s]/g, "").replace(/\s+/g, " ").trim();
    var v = screen.style;
    v.setProperty("--bg", p.bg); v.setProperty("--card", p.card); v.setProperty("--nav", p.nav); v.setProperty("--navink", p.navInk);
    v.setProperty("--ink", p.ink); v.setProperty("--mut", p.mut); v.setProperty("--line", p.line);
    v.setProperty("--ac", p.ac); v.setProperty("--acink", p.acInk);
    v.setProperty("--r", st.r + "px"); v.setProperty("--br", shapeR + "px");
    v.setProperty("--hf", f.h); v.setProperty("--bf", f.b); v.setProperty("--hw", f.hw); v.setProperty("--hs", f.hs); v.setProperty("--up", st.upper ? 0.88 : 1);
    var ac3 = rgb(p.ac); v.setProperty("--ib1", hex(mix(ac3, [11, 18, 32], 0.78))); v.setProperty("--ib2", hex(mix(ac3, [11, 18, 32], 0.5)));
    screen.setAttribute("data-layout", s.layout);
    screen.setAttribute("data-style", s.style);
    screen.setAttribute("data-btn", st.btn);
    screen.setAttribute("data-upper", st.upper ? "1" : "0");
    screen.setAttribute("data-mode", s.mode);
    screen.setAttribute("data-navline", p.navLine ? "1" : "0");
    screen.setAttribute("data-photo", t.photo ? "1" : "0");

    setAll("[data-t=biz]", biz);
    setAll("[data-t=head]", t.head);
    setAll("[data-t=sub]", t.sub);
    setAll("[data-t=cta]", t.cta);
    var tagEl = screen.querySelector("[data-t=tag]"); tagEl.textContent = tag; tagEl.hidden = !tag;
    var phEl = screen.querySelector("[data-t=phone]"); phEl.textContent = phone ? "Call " + phone : ""; phEl.hidden = !phone;
    var svc = screen.querySelector("[data-t=svc]");
    svc.innerHTML = t.svc.map(function (x) { return "<li><i></i><span>" + esc(x) + "</span></li>"; }).join("");

    var key = t.photo || ("icon:" + t.id);
    if (key !== curPhoto) {
      curPhoto = key;
      if (t.photo) {
        media.innerHTML = '<img src="' + t.photo + '" alt="' + esc(t.id === "other" ? "Two people at work in a small business" : t.label + " at work") + ' (stock photo)" width="960" height="720" decoding="async">';
      } else {
        media.innerHTML = '<div class="tyl-iconpanel" role="img" aria-label="' + esc(t.label) + ' icon">' + icon(t.id, 72) + "</div>";
      }
    }

    /* controls state */
    if (noteEl) noteEl.textContent = st.note;
    if (layNoteEl) layNoteEl.textContent = t.photo ? LAYOUTS.filter(function (l) { return l[0] === s.layout; })[0][2] : { photo: "Full-width icon panel with the headline on top.", split: "Icon panel above, headline and button below.", centered: "Centered headline with the icon panel below." }[s.layout] + " Your own photos can go here when we build it.";
    if (hexEl) hexEl.textContent = s.custom;
    if (dotCustom) dotCustom.style.setProperty("--c", s.custom);
    sync();

    /* Order reference (backward-compatible, Dec 8 2026):
       site-<style>-<color>__<item>            <- exactly the old format, unchanged
       -x<mode>-x<font>-x<shape>-x<layout>-x<trade>[-x<custom hex>]   <- new choices, appended AFTER the item
       Each new value carries an "x" prefix so no value can equal an item name or style/color name.
       Everything is letters, digits, dashes and underscores only (Stripe Payment Link rule) and under 200 chars. */
    var ref = "site-" + s.style + "-" + (s.color === "custom" ? "custom" : s.color) + "__";
    root.querySelectorAll("[data-order]").forEach(function (a) {
      var extra = ["x" + s.mode, "x" + s.font, "x" + s.shape, "x" + s.layout, "x" + s.trade];
      if (s.color === "custom") extra.push("x" + s.custom.replace("#", "").toLowerCase());
      a.href = a.getAttribute("data-order") + "?client_reference_id=" + ref + a.getAttribute("data-item") + "-" + extra.join("-");
    });
    var look = st.label + " \u00b7 " + (s.color === "custom" ? "Custom color" : COLOR[s.color][1]) + " \u00b7 " + (s.mode === "dark" ? "Dark" : "Light") + " \u00b7 " + t.label;
    root.querySelectorAll("[data-t=look]").forEach(function (n) { n.textContent = look; });
    var cap = root.querySelector("[data-tyl-look]"); if (cap) cap.textContent = look;
  }

  function sync() {
    ["trade", "style", "font", "shape", "layout", "mode", "color"].forEach(function (k) {
      var el = mount.querySelector('input[name="tyl-' + k + '"][value="' + s[k] + '"]');
      if (el && !el.checked) el.checked = true;
    });
  }

  function applyStyle(k) {
    var st = STYLES[k];
    s.style = k; s.font = st.font; s.shape = st.shape; s.layout = st.layout; s.mode = st.mode;
  }

  /* ---------- events ---------- */
  function wire() {
    mount.addEventListener("change", function (e) {
      var i = e.target;
      if (!i || i.type !== "radio") return;
      var k = i.name.replace("tyl-", "");
      if (k === "style") applyStyle(i.value);
      else s[k] = i.value;
      draw();
    });
    mount.addEventListener("input", function (e) {
      var i = e.target;
      if (i.id === "lk-name") s.name = i.value;
      else if (i.id === "lk-tag") s.tagline = i.value;
      else if (i.id === "lk-phone") s.phone = i.value;
      else if (i.id === "tyl-picker") { s.custom = i.value; s.color = "custom"; }
      else return;
      draw();
    });
    /* tabs */
    var tabs = Array.prototype.slice.call(mount.querySelectorAll(".tyl-tab"));
    function show(tab, focus) {
      tabs.forEach(function (b) {
        var on = b === tab;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        mount.querySelector("#" + b.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () { show(b); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") n = tabs[0];
        else if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); show(n, true); }
      });
    });
  }

  /* ---------- download (canvas, same file the old button gave, now with the new options) ---------- */
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrap(ctx, text, x, y, max, lh, maxLines) {
    var words = String(text || "").split(" "), line = "", n = 0, yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > max && line) {
        if (n + 1 >= maxLines) { ctx.fillText(line + "\u2026", x, yy); return yy; }
        ctx.fillText(line, x, yy); line = words[i]; yy += lh; n += 1;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
    return yy;
  }
  function download() {
    var t = TRADE[s.trade], p = palette(), st = p.st, f = FONTS[s.font];
    var shapeR = s.shape === "pill" ? 999 : s.shape === "rounded" ? 10 : 2;
    var biz = s.name.replace(/\s+/g, " ").trim() || "Your Business Name";
    var tag = s.tagline.replace(/\s+/g, " ").trim();
    var phone = s.phone.replace(/[^0-9+()\-.\s]/g, "").replace(/\s+/g, " ").trim();
    function go(img) {
      var c = document.createElement("canvas"); c.width = 1600; c.height = 1000;
      var x = c.getContext("2d");
      x.fillStyle = "#0b1220"; x.fillRect(0, 0, 1600, 1000);
      var px = 120, py = 70, pw = 520, ph = 860, bz = 16;
      x.fillStyle = "#05070d"; rr(x, px, py, pw, ph, 44); x.fill();
      var ix = px + bz, iy = py + bz, iw = pw - bz * 2, ih = ph - bz * 2;
      x.save(); rr(x, ix, iy, iw, ih, 30); x.clip();
      x.fillStyle = p.bg; x.fillRect(ix, iy, iw, ih);
      x.fillStyle = p.nav; x.fillRect(ix, iy, iw, 64);
      x.fillStyle = p.navInk; x.font = "700 22px " + f.h; x.textBaseline = "alphabetic"; x.fillText(biz.length > 22 ? biz.slice(0, 21) + "\u2026" : biz, ix + 20, iy + 41);
      x.font = "700 14px Inter, sans-serif"; var cw = x.measureText(t.cta).width + 28;
      x.fillStyle = p.ac; rr(x, ix + iw - cw - 16, iy + 15, cw, 34, Math.min(shapeR, 17)); x.fill();
      x.fillStyle = p.acInk; x.textAlign = "center"; x.fillText(t.cta, ix + iw - cw / 2 - 16, iy + 37); x.textAlign = "left";
      var hy = iy + 64, hh = s.layout === "photo" ? 400 : 230, cy;
      function media(mx, my, mw, mh, mr, iconTop) {
        x.save(); rr(x, mx, my, mw, mh, mr); x.clip();
        if (img) {
          var r = Math.max(mw / img.width, mh / img.height), dw = img.width * r, dh = img.height * r;
          x.drawImage(img, mx + (mw - dw) / 2, my + (mh - dh) / 2, dw, dh);
        } else {
          x.fillStyle = hex(mix(rgb(p.ac), [11, 18, 32], 0.72)); x.fillRect(mx, my, mw, mh);
          x.save(); x.translate(mx + mw / 2 - 48, iconTop != null ? my + iconTop : my + mh / 2 - 48); x.scale(iconTop != null ? 2.5 : 4, iconTop != null ? 2.5 : 4); x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.7; x.lineCap = "round"; x.lineJoin = "round";
          try { x.stroke(new Path2D(ICONS[s.trade])); } catch (e) {}
          x.restore();
        }
        x.restore();
      }
      var ink = p.ink, mut = p.mut;
      function body(bx, by, bw, center) {
        var head = st.upper ? t.head.toUpperCase() : t.head, yy = by;
        x.textAlign = center ? "center" : "left"; var tx = center ? bx + bw / 2 : bx;
        if (tag) { x.fillStyle = mut; x.font = "500 15px Inter, sans-serif"; x.fillText(tag, tx, yy); yy += 28; }
        x.fillStyle = ink; x.font = f.hw + " 34px " + f.h; yy = wrap(x, head, tx, yy + 10, bw, 40, 3) + 36;
        x.fillStyle = mut; x.font = "400 16px " + f.b; yy = wrap(x, t.sub, tx, yy, bw, 22, 2) + 26;
        var bwid = center ? Math.min(bw, 220) : bw, bxx = center ? bx + (bw - bwid) / 2 : bx;
        if (st.btn === "outline") { x.strokeStyle = p.ac; x.lineWidth = 2; rr(x, bxx, yy, bwid, 48, shapeR); x.stroke(); x.fillStyle = p.ink; }
        else { x.fillStyle = p.ac; rr(x, bxx, yy, bwid, 48, shapeR); x.fill(); x.fillStyle = p.acInk; }
        x.font = "700 17px Inter, sans-serif"; x.textAlign = "center"; x.fillText(t.cta, bxx + bwid / 2, yy + 30);
        yy += 48;
        if (phone) { x.fillStyle = mut; x.font = "600 15px Inter, sans-serif"; x.fillText("Call " + phone, bxx + bwid / 2, yy + 28); yy += 34; }
        x.textAlign = "left"; return yy;
      }
      if (s.layout === "photo") {
        media(ix, hy, iw, hh, 0, 36);
        var g = x.createLinearGradient(0, hy, 0, hy + hh); g.addColorStop(0, "rgba(5,8,15,.15)"); g.addColorStop(1, "rgba(5,8,15,.85)");
        if (img) { x.fillStyle = g; x.fillRect(ix, hy, iw, hh); }
        var save = { ink: ink, mut: mut }; ink = "#ffffff"; mut = "rgba(255,255,255,.82)";
        var head = st.upper ? t.head.toUpperCase() : t.head; x.fillStyle = ink; x.font = f.hw + " 32px " + f.h;
        var tyy = hy + 190; if (tag) { x.fillStyle = mut; x.font = "500 14px Inter, sans-serif"; x.fillText(tag, ix + 22, tyy); tyy += 24; }
        x.fillStyle = ink; x.font = f.hw + " 32px " + f.h; tyy = wrap(x, head, ix + 22, tyy + 6, iw - 44, 38, 3) + 28;
        x.fillStyle = mut; x.font = "400 15px " + f.b; tyy = wrap(x, t.sub, ix + 22, tyy, iw - 44, 21, 2) + 24;
        x.fillStyle = p.ac; rr(x, ix + 22, tyy, 190, 46, shapeR); x.fill(); x.fillStyle = p.acInk; x.font = "700 16px Inter, sans-serif"; x.textAlign = "center"; x.fillText(t.cta, ix + 22 + 95, tyy + 29); x.textAlign = "left";
        if (phone) { x.fillStyle = mut; x.font = "600 14px Inter, sans-serif"; x.fillText("Call " + phone, ix + 228, tyy + 29); }
        cy = hy + hh + 22; ink = save.ink; mut = save.mut;
      } else if (s.layout === "split") {
        media(ix, hy, iw, 190, 0);
        cy = body(ix + 24, hy + 190 + 34, iw - 48, false) + 22;
      } else {
        var by2 = body(ix + 24, hy + 62, iw - 48, true) + 18;
        media(ix + 24, by2, iw - 48, 150, Math.min(st.r + 4, 24)); cy = by2 + 150 + 18;
      }
      t.svc.forEach(function (n, i) {
        var yy = cy + i * 50; if (yy + 44 > iy + ih) return;
        x.fillStyle = p.card; rr(x, ix + 24, yy, iw - 48, 42, Math.min(st.r, 14)); x.fill();
        x.fillStyle = p.ac; x.beginPath(); x.arc(ix + 46, yy + 21, 5, 0, Math.PI * 2); x.fill();
        x.fillStyle = p.ink; x.font = "600 15px Inter, sans-serif"; x.fillText(n, ix + 62, yy + 26);
      });
      x.restore();
      x.fillStyle = "#e6edf7"; x.font = "700 40px Manrope, Inter, sans-serif"; x.fillText("Your website, your look", 760, 330);
      x.fillStyle = "#94a3b8"; x.font = "400 20px Inter, sans-serif";
      var look = st.label + " \u00b7 " + (s.color === "custom" ? "Custom color" : COLOR[s.color][1]) + " \u00b7 " + (s.mode === "dark" ? "Dark" : "Light") + " \u00b7 " + t.label;
      x.fillText(look, 760, 376); x.fillText("Sample preview with stock photos and sample wording. Not a real business.", 760, 416);
      var a = document.createElement("a"); a.download = ((biz.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")) || "preview") + "-" + s.style + ".png"; a.href = c.toDataURL("image/png"); a.click();
    }
    if (t.photo) { var im = new Image(); im.onload = function () { go(im); }; im.onerror = function () { go(null); }; im.src = t.photo; } else go(null);
  }

  /* ---------- start ---------- */
  build();
  stage.insertAdjacentHTML("beforeend", previewHTML());
  screen = stage.querySelector("[data-tyl-screen]");
  media = screen.querySelector("[data-t=media]");
  noteEl = mount.querySelector("[data-tyl-note]");
  layNoteEl = mount.querySelector("[data-tyl-laynote]");
  hexEl = mount.querySelector("[data-tyl-hex]");
  dotCustom = mount.querySelector(".tyl-dot-custom");
  wire();
  var dl = root.querySelector("[data-lk-download]");
  if (dl) dl.addEventListener("click", download);
  draw();
  root.classList.add("tyl-ready");
})();
