import type { Card } from "./game/types.js";

export function faceValues(c: Card) {
  const values: Record<string, string> = {};
  function value(name: string, n?: number, star?: boolean, suffix = "") {
    if (n != null || star)
      values[name] =
        (n == null ? "" : n < 0 ? "X" : String(n)) + (star ? "*" : "") + suffix;
  }
  value("Cost", c.cost, c.cost_star, c.cost_per_hero ? " per hero" : "");
  value("Stage", c.stage);
  value("THW", c.thwart, c.thwart_star);
  value("ATK", c.attack, c.attack_star);
  value("DEF", c.defense);
  value("REC", c.recover);
  value("SCH", c.scheme, c.scheme_star);
  value(
    "HP",
    c.health,
    false,
    c.health_per_hero ? " per hero" : c.health_per_group ? " per group" : "",
  );
  value("Hand", c.hand_size);
  value("Base threat", c.base_threat);
  value("Threshold", c.threat);
  value("Escalation", c.escalation_threat);
  value("Hazard", c.scheme_hazard);
  value("Acceleration", c.scheme_acceleration);
  value("Crisis", c.scheme_crisis);
  value("Amplify", c.scheme_amplify);
  value("Boost", c.boost, c.boost_star);
  const icons = (["physical", "mental", "energy", "wild"] as const).flatMap(
    (k) => Array(c[`resource_${k}`] || 0).fill(k),
  );
  if (icons.length) values.Resource = icons.join(" + ");
  return values;
}

const colors: Record<string, string> = {
  aggression: "#ac2a33",
  justice: "#885505",
  leadership: "#145f91",
  protection: "#0b6a59",
  pool: "#a3266a",
  hero: "#373783",
  encounter: "#882a1b",
  basic: "#36556f",
};
const escape = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const cache = new WeakMap<Card, string>();

// Estimate glyph widths without a DOM so the same text view works offline,
// in tests and during server rendering. Keep paragraph boundaries intact.
function width(s: string) {
  let total = 0;
  for (const c of s)
    total += /[ilI .,'!|:;]/.test(c)
      ? 0.29
      : /[WMOmw@]/.test(c)
        ? 0.89
        : /[A-Z]/.test(c)
          ? 0.7
          : 0.56;
  return total;
}
function lines(text: string, limit: number) {
  return text.split("\n").flatMap((para) => {
    const out: string[] = [];
    let line = "";
    for (const word of para.trim().split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && width(next) > limit) {
        out.push(line);
        line = word;
      } else line = next;
    }
    if (line) out.push(line);
    return out;
  });
}

/** Text-only reference for catalog entries without a scan. An imported image
 * always wins over this view. No markup from the catalog is embedded. */
export function textFace(c: Card, rules: string) {
  const previous = cache.get(c);
  if (previous) return previous;
  const wide = ["side_scheme", "main_scheme", "player_side_scheme"].includes(
    c.type_code,
  );
  const [w, h] = wide ? [628, 450] : [450, 628];
  const ink = "#17243a";
  const accent = colors[c.faction_code] || "#315c75";
  const { Cost, Resource, Boost, ...values } = faceValues(c);
  const side = c.faction_code.replaceAll("_", " ").toUpperCase();
  const kind =
    (c.is_unique ? "UNIQUE " : "") +
    c.type_code.replaceAll("_", " ").toUpperCase();
  const stat = Object.entries(values)
    .map(([k, v]) => {
      const damage =
        k === "THW" ? c.thwart_cost : k === "ATK" ? c.attack_cost : null;
      return (
        k.toUpperCase() +
        " " +
        v +
        (damage == null ? "" : " (" + damage + " dmg)")
      );
    })
    .join("  ·  ");
  const sub = [c.subname, c.traits].filter(Boolean).join("  /  ");
  const title = c.name.toUpperCase();
  const fit = (s: string, size: number, limit = w - 46) =>
    Math.min(size, Math.floor(limit / Math.max(1, width(s) * 1.05)));
  const titleSize = fit(title, wide ? 36 : 42, w - (Cost == null ? 44 : 114));
  const footer = [
    Resource?.toUpperCase(),
    Boost && "BOOST " + Boost,
    "TEXT ONLY",
  ]
    .filter(Boolean)
    .join("   /   ");
  const row = (
    s: string,
    x: number,
    y: number,
    size: number,
    weight = 400,
    fill = ink,
    extra = "",
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" fill="' +
    fill +
    '" font-size="' +
    size +
    '" font-weight="' +
    weight +
    '" ' +
    extra +
    ">" +
    escape(s) +
    "</text>";
  let y = 100;
  const body = [];
  if (sub) {
    y += 24;
    body.push(row(sub, 22, y, fit(sub, 19), 700, accent));
  }
  if (stat) {
    y += 14;
    body.push(
      '<rect x="0" y="' +
        y +
        '" width="' +
        w +
        '" height="42" fill="#e2eaf0"/>',
    );
    body.push(row(stat, 22, y + 29, fit(stat, 23), 700));
    y += 42;
  }
  const text = rules.replaceAll("[star]", "*");
  const available = h - 66 - y;
  let size = wide ? 24 : 26;
  while (
    size > 12 &&
    lines(text, (w - 54) / size).length * Math.ceil(size * 1.23) > available
  )
    size--;
  for (const line of lines(text, (w - 54) / size)) {
    y += Math.ceil(size * 1.23);
    body.push(row(line, 22, y + 6, fit(line, size)));
  }
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" width="' +
      w +
      '" height="' +
      h +
      '" font-family="Arial,sans-serif">',
    "<title>" + escape(c.name) + "</title>",
    '<rect width="100%" height="100%" fill="#fffaf0"/>',
    '<rect width="100%" height="100" fill="' + ink + '"/>',
    '<rect width="100%" height="38" fill="' + accent + '"/>',
    row(
      kind + "  /  " + side,
      22,
      26,
      fit(kind + "  /  " + side, 17, w - 134),
      700,
      "white",
    ),
    row("#" + c.code, w - 22, 26, 17, 700, "white", 'text-anchor="end"'),
    row(
      title,
      21,
      70 + titleSize * 0.32,
      titleSize,
      800,
      "white",
      'font-style="italic"',
    ),
    Cost == null
      ? ""
      : '<path d="M' +
        (w - 78) +
        " 38H" +
        w +
        "V100H" +
        (w - 88) +
        'Z" fill="#ffd74c"/>' +
        row(Cost, w - 41, 82, 38, 800, ink, 'text-anchor="middle"'),
    ...body,
    '<rect x="0" y="' +
      (h - 44) +
      '" width="100%" height="44" fill="' +
      ink +
      '"/>',
    row(footer, 22, h - 15, fit(footer, 18), 700, "#ffdc60"),
    '<rect x="2" y="2" width="' +
      (w - 4) +
      '" height="' +
      (h - 4) +
      '" rx="5" fill="none" stroke="' +
      ink +
      '" stroke-width="4"/>',
    "</svg>",
  ].join("");
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  cache.set(c, url);
  return url;
}
