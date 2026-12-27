/**
 * Moves the camera smoothly between two rendered frames.
 * Every frame comes with a small picture of how near things are, so each point of the new view can be looked up in both frames.
 * Returns null if the browser has no fast WebGL.
 */
type Pic = ImageBitmap | HTMLImageElement;
export type Cam = number[]; // x y z, quaternion x y z w, nearest value
export type Glide = ReturnType<typeof glide>;

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
#define STEPS 14
varying vec2 v;
uniform sampler2D ca,cb,na,nb;
uniform mat3 ra,rb;uniform vec3 ta,tb;
uniform vec2 foc,ka,crop,shift;uniform float f,warp;
float near(sampler2D n,float k,vec2 u){float d=texture2D(n,u).r;return max(d*d*k,.004);}
vec2 seen(vec3 c){float z=max(-c.z,.02);return vec2(c.x/z*foc.x*.5+.5,.5-c.y/z*foc.y*.5);}
// how sure we are that the frame saw this very point
float sure(sampler2D n,float k,vec3 c,vec2 q){float g=near(n,k,clamp(q,0.,1.)),h=1./max(-c.z,.02);vec2 o=max(abs(q-.5)-.5,0.);return exp(-abs(g-h)/max(g,h)*30.)*exp(-(o.x+o.y)*400.);}
// follows the ray from near to far and stops at the first thing the frame saw there
vec3 find(sampler2D n,float k,mat3 r,vec3 t,vec2 u){
  vec3 e=r*vec3((u.x*2.-1.)/foc.x,(1.-u.y*2.)/foc.y,-1.);
  float top=k*1.02,hi=top,lo=0.,h=0.,g=0.;bool met=false;
  // most points barely move: try the obvious answer first
  float s=near(n,k,u);
  for(int i=0;i<3;i++){vec3 c=e+t*s;float w=near(n,k,clamp(seen(c),0.,1.));s=clamp(w*max(-c.z,.02),.004,top);}
  float prev=top;
  for(int i=1;i<=STEPS;i++){
    float m=1.-float(i)/float(STEPS);h=max(top*m*m,.004);
    vec3 c=e+t*h;g=near(n,k,clamp(seen(c),0.,1.))*max(-c.z,.02);
    if(g>=h&&!met){met=true;hi=prev;lo=h;}
    if(!met)prev=h;
  }
  for(int i=0;i<5;i++){float m=.5*(hi+lo);vec3 c=e+t*m;if(near(n,k,clamp(seen(c),0.,1.))*max(-c.z,.02)>=m)lo=m;else hi=m;}
  vec3 cs=(e+t*s)/s,cm=(e+t*lo)/max(lo,.004);vec2 qs=seen(cs),qm=seen(cm);
  float ws=sure(n,k,cs,qs),wm=sure(n,k,cm,qm);
  // the nearer one hides the other, if it is really there
  bool take=wm>.35&&(lo>s*1.01||wm>ws*1.05);
  return take?vec3(qm,wm+.0008):vec3(qs,ws+.0008);
}
void main(){
  vec2 u=(v-.5)*crop+.5+shift;
  if(warp<.5){gl_FragColor=vec4(mix(texture2D(ca,u).rgb,texture2D(cb,u).rgb,f),1.);return;}
  vec3 a=find(na,ka.x,ra,ta,u),b=find(nb,ka.y,rb,tb,u);
  float w=smoothstep(.12,.88,f),x=a.z*(1.-w),y=b.z*w;
  gl_FragColor=vec4((texture2D(ca,a.xy).rgb*x+texture2D(cb,b.xy).rgb*y)/(x+y),1.);
}`;

/** Rotation matrix of a quaternion, by rows. */
const turn = ([x, y, z, w]: number[]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
/** From the in-between camera to a frame's own camera. */
export function between(from: Cam, to: Cam) {
  const a = turn(to.slice(3, 7)), b = turn(from.slice(3, 7)), d = [0, 1, 2].map((i) => from[i] - to[i]), r: number[] = [];
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) r.push(a[row] * b[col] + a[3 + row] * b[3 + col] + a[6 + row] * b[6 + col]); // columns first, as WebGL wants
  return { r, t: [0, 1, 2].map((row) => a[row] * d[0] + a[3 + row] * d[1] + a[6 + row] * d[2]) };
}
export function mixCam(a: Cam, b: Cam, f: number): Cam {
  const s = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1, c = a.map((v, i) => v + ((i > 2 && i < 7 ? s : 1) * b[i] - v) * f), n = Math.hypot(c[3], c[4], c[5], c[6]);
  return c.map((v, i) => (i > 2 && i < 7 ? v / n : v));
}

export function glide(canvas: HTMLCanvasElement, focal: number, keep = 6) {
  const g = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (!g) return null;
  const pro = g.createProgram()!;
  for (const [kind, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(kind)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pro, s); }
  g.linkProgram(pro);
  const good = g.getProgramParameter(pro, g.LINK_STATUS) as boolean;
  g.useProgram(pro);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.bindAttribLocation(pro, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(pro, "p"), 2, g.FLOAT, false, 0, 0);
  const at = (n: string) => g.getUniformLocation(pro, n), U = Object.fromEntries(["ra", "rb", "ta", "tb", "foc", "ka", "crop", "shift", "f", "warp"].map((n) => [n, at(n)]));
  ["ca", "cb", "na", "nb"].forEach((n, i) => g.uniform1i(at(n), i));
  const held = new Map<number, [WebGLTexture, WebGLTexture]>();
  const tex = (p: Pic) => {
    const t = g.createTexture()!; g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, p);
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return t;
  };
  return {
    good,
    has: (i: number) => held.has(i),
    /** Hands a frame to the graphics chip and lets go of the one furthest away. */
    put(i: number, color: Pic, near: Pic, around: number) {
      if (held.has(i)) return;
      held.set(i, [tex(color), tex(near)]);
      while (held.size > keep) { const far = [...held.keys()].filter((k) => k !== i).sort((a, b) => Math.abs(b - around) - Math.abs(a - around))[0]; held.get(far)!.forEach((t) => g.deleteTexture(t)); held.delete(far); }
    },
    /** crop: how much of the frame is seen, shift: how far the view leans, both as parts of the frame. */
    draw(a: number, b: number, f: number, A: Cam, B: Cam, ratio: number, crop: number[], shift: number[], warp: boolean) {
      const T = mixCam(A, B, f), x = between(T, A), y = between(T, B), [ca, na] = held.get(a)!, [cb, nb] = held.get(b)!;
      g.viewport(0, 0, canvas.width, canvas.height);
      [ca, cb, na, nb].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); });
      g.uniformMatrix3fv(U.ra, false, x.r); g.uniformMatrix3fv(U.rb, false, y.r); g.uniform3fv(U.ta, x.t); g.uniform3fv(U.tb, y.t);
      g.uniform2f(U.foc, focal / ratio, focal); g.uniform2f(U.ka, A[7], B[7]); g.uniform2fv(U.crop, crop); g.uniform2fv(U.shift, shift); g.uniform1f(U.f, f); g.uniform1f(U.warp, warp ? 1 : 0);
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    end() { held.forEach((p) => p.forEach((t) => g.deleteTexture(t))); held.clear(); },
  };
}
