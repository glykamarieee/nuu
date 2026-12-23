import * as THREE from "three";

/**
 * A walk through the cafe's bamboo hall, drawn in real time. Every column is one
 * curved culm repeated around an axis, so the whole hall is a single draw call.
 * Lighting is painted in the shaders to stay smooth on phones.
 */
const H = 7, X = 4.3, STEP = 8, ROWS = 7;
const flare = (y: number) => 0.55 + 3.65 * (y / H) ** 2.7;

const shared = /* glsl */ `
  uniform vec3 uAir; uniform float uReach; varying vec3 vP; varying float vD;
  vec3 air(vec3 c) { float f = 1. - exp(-pow(vD * uReach, 1.9)); return mix(c, uAir, f); }`;

export function makeGrove(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const dusk = new THREE.Vector3(0.3, 0.15, 0.065), day = new THREE.Vector3(0.941, 0.886, 0.796), air = { value: dusk.clone() };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(small ? 68 : 54, 1, 0.1, 90);
  const back = new THREE.Color(); scene.background = back;
  const time = { value: 0 }, reach = { value: 0.027 };

  // bamboo
  const n = small ? 60 : 88, segs = small ? 22 : 28, sides = small ? [-1, 1] : [-1, 1, -3, 3];
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(flare((i / 12) * H), (i / 12) * H, 0)));
  const culm = new THREE.TubeGeometry(curve, segs, small ? 0.085 : 0.07, 5);
  const total = n * ROWS * sides.length, tone = new Float32Array(total);
  const bamboo = new THREE.InstancedMesh(culm, new THREE.ShaderMaterial({
    uniforms: { uAir: air, uReach: reach },
    vertexShader: shared + /* glsl */ `
      attribute float aTone; varying vec3 vN; varying float vT, vY;
      void main() { vT = aTone; vY = position.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
        vN = normalize(mat3(instanceMatrix) * normal); vP = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: shared + /* glsl */ `
      varying vec3 vN; varying float vT, vY;
      void main() {
        vec3 view = normalize(cameraPosition - vP);
        vec3 base = mix(vec3(.60, .35, .13), vec3(.93, .67, .33), vT);
        float seg = fract(vY * 1.55 + vT * 7.), node = smoothstep(.035, .0, seg) + smoothstep(.96, 1., seg);
        base *= 1. - .5 * node; base *= .93 + .07 * sin(vY * 40. + vT * 90.);
        float band = smoothstep(.06, .0, abs(vY - 4.35)); base *= 1. - .55 * band;
        float key = max(dot(vN, normalize(vec3(0., .35, .9))), 0.), side = max(dot(vN, view), 0.);
        float lamp = exp(-vY * .95), top = smoothstep(3.6, 6.6, vY);
        vec3 c = base * (.22 + .5 * side * side + .32 * key) + base * vec3(1.35, .78, .3) * lamp * (.35 + side) + base * vec3(1., .66, .3) * top * .5 * side;
        gl_FragColor = vec4(air(c), 1.);
      }`,
  }), total);
  // dark backing so gaps between culms read as depth
  const backing = new THREE.InstancedMesh(new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => new THREE.Vector2(flare((i / 15) * H) - 0.07, (i / 15) * H)), small ? 28 : 44),
    new THREE.ShaderMaterial({ uniforms: { uAir: air, uReach: reach }, side: THREE.DoubleSide,
      vertexShader: shared + `void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position,1.); vP = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: shared + `void main(){ vec3 c = mix(vec3(.42,.2,.06), vec3(.2,.1,.04), smoothstep(0.,2.5,vP.y)); gl_FragColor = vec4(air(c),1.); }` }), ROWS * sides.length);
  const m = new THREE.Matrix4(), t = new THREE.Matrix4();
  let k = 0, col = 0;
  for (let r = 0; r < ROWS; r++) for (const side of sides) {
    t.makeTranslation(side * X, 0, -r * STEP); backing.setMatrixAt(col++, t);
    for (let i = 0; i < n; i++) {
      const rnd = Math.abs(Math.sin((k + 1) * 12.9898) * 43758.5453) % 1;
      m.makeRotationY((i / n) * Math.PI * 2 + (rnd - 0.5) * 0.02).premultiply(t);
      bamboo.setMatrixAt(k, m); tone[k++] = rnd;
    }
  }
  culm.setAttribute("aTone", new THREE.InstancedBufferAttribute(tone, 1));
  bamboo.frustumCulled = backing.frustumCulled = false;
  scene.add(backing, bamboo);

  // floor with pools of light at the foot of each column, and a woven ceiling
  const plane = (y: number, frag: string) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 110, 1, 1), new THREE.ShaderMaterial({ uniforms: { uAir: air, uReach: reach }, side: THREE.DoubleSide,
      vertexShader: shared + `void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: shared + `void main(){ ${frag} gl_FragColor = vec4(air(c),1.); }` }));
    g.rotation.x = -Math.PI / 2; g.position.set(0, y, -26); scene.add(g);
  };
  plane(0, `vec2 q = vec2(mod(abs(vP.x), ${(X * 2).toFixed(1)}) - ${X.toFixed(1)}, mod(vP.z + ${(STEP / 2).toFixed(1)}, ${STEP.toFixed(1)}) - ${(STEP / 2).toFixed(1)}); float d = length(q);
    vec3 c = vec3(.34,.22,.13) + vec3(.62,.34,.1) * exp(-max(d - .6, 0.) * 1.5); vec2 j = abs(fract(vP.xz / 1.6) - .5); c *= 1. - .1 * smoothstep(.492, .5, max(j.x, j.y));`);
  plane(H, `float w = sin(vP.x * 26.) * sin(vP.z * 26.); vec3 c = vec3(.46,.25,.09) * (.92 + .1 * w); vec2 j = abs(fract(vP.xz / 2.) - .5); c *= 1. - .4 * smoothstep(.488, .5, max(j.x, j.y));
    vec2 l = fract(vP.xz / 4. + .5) - .5; c += vec3(1.,.75,.4) * exp(-dot(l, l) * 420.) * 1.4;`);

  // round tables and stools between the columns
  const wood = (g: THREE.BufferGeometry, spots: [number, number, number][], color: string) => {
    const mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { uAir: air, uReach: reach },
      vertexShader: shared + `varying vec3 vN; void main(){ vN = normal; vec4 w = modelMatrix * instanceMatrix * vec4(position,1.); vP = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: shared + `varying vec3 vN; void main(){ vec3 c = ${color} * (.45 + .6 * max(vN.y, 0.) + .3 * max(vN.z, 0.)); gl_FragColor = vec4(air(c),1.); }` }), spots.length);
    spots.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(...p))); mesh.frustumCulled = false; scene.add(mesh);
  };
  const tables: [number, number][] = [];
  for (let r = 0; r < ROWS; r++) for (const s of [-1, 1]) tables.push([s * 2.75, -r * STEP - 4], [s * 5.6, -r * STEP - 4]);
  wood(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), tables.map(([x, z]) => [x, 0.74, z]), "vec3(.62,.33,.15)");
  wood(new THREE.CylinderGeometry(0.09, 0.2, 0.72, 12), tables.map(([x, z]) => [x, 0.36, z]), "vec3(.32,.17,.08)");
  wood(new THREE.CylinderGeometry(0.25, 0.2, 0.46, 18), tables.flatMap(([x, z]) => [0.4, 2.5, 4.6].map((a) => [x + Math.cos(a) * 1.02, 0.23, z + Math.sin(a) * 1.02] as [number, number, number])), "vec3(.80,.62,.40)");

  // dust in the light
  const dust = new Float32Array((small ? 70 : 160) * 3);
  for (let i = 0; i < dust.length; i += 3) { dust[i] = (Math.random() - 0.5) * 8; dust[i + 1] = Math.random() * 5 + 0.3; dust[i + 2] = -Math.random() * 46 + 6; }
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dust, 3)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: time },
    vertexShader: `uniform float uT; varying float vA; void main(){ vec3 p = position; p.x += sin(uT * .25 + p.z * 3.) * .35; p.y += sin(uT * .18 + p.x * 5.) * .3; vec4 v = modelViewMatrix * vec4(p,1.); vA = smoothstep(16., 3., -v.z); gl_PointSize = 26. / max(-v.z, .8); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .88, .62, smoothstep(.5, 0., d) * .5 * vA); }` }));
  motes.frustumCulled = false; scene.add(motes);

  const look = new THREE.Vector3();
  return {
    resize(w: number, h: number) { renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    /** p: 0 at the door, 1 in the daylight at the far end. mx, my: cursor from -1 to 1. */
    draw(p: number, mx: number, my: number, now: number) {
      time.value = now;
      const morning = THREE.MathUtils.smoothstep(p, 0.62, 1); air.value.lerpVectors(dusk, day, morning); back.setRGB(air.value.x, air.value.y, air.value.z);
      reach.value = 0.027 + morning * morning * 0.32;
      const z = 8.5 - p * 49, sway = Math.sin(p * Math.PI * 2) * 0.5;
      camera.position.set(sway + mx * 0.35, 1.75 + Math.sin(p * Math.PI) * 1.5 - my * 0.18 + Math.sin(now * 0.5) * 0.02, z);
      look.set(sway * 0.4 + mx * 0.9, 2.95 + Math.sin(p * Math.PI) * 0.5 - my * 0.35, z - 9);
      camera.lookAt(look);
      renderer.render(scene, camera);
    },
    dispose() { scene.traverse((o) => { const x = o as THREE.Mesh; x.geometry?.dispose(); (x.material as THREE.Material | undefined)?.dispose(); }); renderer.dispose(); },
  };
}
