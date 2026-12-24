// Older phones don't know some newer CSS, so each of these gets a plain twin in front of it:
// svh, lvh, dvh and cqw (before iOS 15.4 / Chrome 108) and padding-inline and friends (before iOS 14.5 / Chrome 87).
const NEW = /\d(?:[sld]vh|cqw)\b/;
const SIDES = { inline: ["left", "right"], block: ["top", "bottom"] };
const parts = (v) => { const out = [""]; let deep = 0; for (const c of v.trim()) { if (c === "(") deep++; if (c === ")") deep--; if (c === " " && !deep) out.push(""); else out[out.length - 1] += c; } return out.filter(Boolean); };
module.exports = () => ({
  postcssPlugin: "old-phones",
  OnceExit(root) {
    root.walkDecls(/^(padding|margin)-(inline|block)$/, (d) => {
      const [, kind, way] = d.prop.match(/^(\w+)-(\w+)$/), [a, b = a] = parts(d.value);
      d.cloneBefore({ prop: `${kind}-${SIDES[way][0]}`, value: a }); d.cloneBefore({ prop: `${kind}-${SIDES[way][1]}`, value: b });
      d.remove(); // the site is only ever left to right
    });
    root.walkDecls((d) => {
      if (!NEW.test(d.value) || d.prop.startsWith("--")) return;
      d.cloneBefore({ value: d.value.replace(/(\d)[sld]vh\b/g, "$1vh").replace(/(\d)cqw\b/g, "$1vw") });
    });
  },
});
module.exports.postcss = true;
