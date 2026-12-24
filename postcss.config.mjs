import path from "node:path";
export default { plugins: { "@tailwindcss/postcss": {}, [path.join(process.cwd(), "postcss-old-phones.cjs")]: {}, "@csstools/postcss-cascade-layers": {} } };
