import type { FullItem } from "@/data/menu";

/** A picture of every dish and drink, in two sizes. Made by scripts/hall/menu.sh. */
export const shot = (i: FullItem) => (i.group === "food" ? { src: `/plates/v1/${i.id}.webp`, srcSet: `/plates/v1/s/${i.id}.webp 360w, /plates/v1/${i.id}.webp 720w`, width: 720, height: 720 } : { src: `/glass/v2/${i.id}.webp`, srcSet: `/glass/v2/s/${i.id}.webp 260w, /glass/v2/${i.id}.webp 480w`, width: 480, height: 620 });
