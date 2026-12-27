// Downloads the free (CC0) Poly Haven textures and sky that hall.py uses into renders/tex. Run once before rendering.
import fs from "node:fs";
const H={headers:{"User-Agent":"scene-builder"}},d=new URL("../../renders/tex/",import.meta.url).pathname.replace(/^\/(\w:)/,"$1");
const T={teak_veneer:"2k",american_walnut_veneer:"2k",sapele_veneer:"2k",smooth_concrete_floor:"2k",brushed_concrete_2:"2k",rough_linen:"2k",clay_plaster:"2k",oak_veneer_01:"2k"},S=["qwantani_dusk_2_puresky"];
const save=async(u,f)=>{if(fs.existsSync(d+f))return;const r=await fetch(u,H);if(!r.ok)return console.log("miss",f,r.status);fs.writeFileSync(d+f,Buffer.from(await r.arrayBuffer()))};
fs.mkdirSync(d,{recursive:true});
const jobs=[];
for(const [k,z] of Object.entries(T))jobs.push((async()=>{const j=await (await fetch(`https://api.polyhaven.com/files/${k}`,H)).json();for(const [m,n] of [["Diffuse","col"],["Rough","rough"],["nor_gl","nor"]]){const e=j[m]?.[z]?.jpg??j[m]?.[z]?.png;if(e)await save(e.url,`${k}_${n}.${e.url.split(".").pop()}`);else console.log("no",k,m,Object.keys(j).join())}})());
await Promise.all(jobs);const j=await (await fetch(`https://api.polyhaven.com/files/${S[0]}`,H)).json();await save(j.hdri["4k"].hdr.url,"sky.hdr");
