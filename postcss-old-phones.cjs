// Phones before iOS 15.4 / Chrome 108 don't know svh, lvh, dvh or cqw, so each gets a plain twin in front of it.
const NEW = /\d(?:[sld]vh|cqw)\b/;
module.exports = () => ({
  postcssPlugin: "old-phones",
  OnceExit(root) {
    root.walkDecls((d) => {
      if (!NEW.test(d.value) || d.prop.startsWith("--")) return;
      d.cloneBefore({ value: d.value.replace(/(\d)[sld]vh\b/g, "$1vh").replace(/(\d)cqw\b/g, "$1vw") });
    });
  },
});
module.exports.postcss = true;
