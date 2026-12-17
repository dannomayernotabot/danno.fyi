// A living point-field terrain (Three.js). It bends toward the cursor,
// ripples on click and settles as you scroll. Colors come from the theme
// (the --field-a, --field-b and --field-c variables in style.css).
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  ShaderMaterial, Points, AdditiveBlending, NormalBlending, Vector2, Vector3, Vector4, Raycaster, Plane, Color,
} from 'three';

// 3D simplex noise by Ian McEwan / Ashima Arts (MIT).
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */`
uniform float uTime;
uniform float uScroll;
uniform float uPixelRatio;
uniform vec3 uMouse;
uniform float uMouseStrength;
uniform vec4 uRipples[4];
varying float vHeight;
varying float vFade;
varying float vMouse;
${NOISE}
void main(){
  vec3 p = position;
  float t = uTime;
  float n = snoise(vec3(p.x*0.16, p.z*0.16 - t*0.05, t*0.06)) * 1.05;
  n += snoise(vec3(p.x*0.55, p.z*0.55, t*0.12)) * 0.22;
  p.y = n * (1.0 - uScroll*0.55);

  float d = distance(p.xz, uMouse.xz);
  float bulge = exp(-d*d*0.32) * uMouseStrength;
  p.y += bulge * 1.25;
  vMouse = bulge;

  for (int i = 0; i < 4; i++) {
    vec4 r = uRipples[i];
    if (r.w > 0.5) {
      float age = t - r.z;
      float rd = distance(p.xz, r.xy);
      float ring = exp(-pow(rd - age*4.2, 2.0) * 1.6) * exp(-age*0.85);
      p.y += ring * 0.9;
      vMouse += ring * 0.8;
    }
  }

  vHeight = p.y;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.2 + vMouse*2.5) * uPixelRatio * (9.0 / -mv.z);
  vFade = smoothstep(26.0, 6.0, -mv.z) * smoothstep(0.0, 2.5, -mv.z);
}`;

const fragmentShader = /* glsl */`
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uScroll;
varying float vHeight;
varying float vFade;
varying float vMouse;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, r);
  float h = clamp(vHeight*0.45 + 0.5, 0.0, 1.0);
  vec3 col = mix(uA, uB, smoothstep(0.15, 0.6, h));
  col = mix(col, uC, smoothstep(0.65, 1.0, h));
  col += vMouse * 0.35;
  float a = soft * vFade * (0.55 + h*0.6) * (1.0 - uScroll*0.6);
  gl_FragColor = vec4(col, a);
}`;

export function createField(canvas, { reducedMotion = false, colors = ['#2b2bff', '#7cf7ff', '#ff8a65'], additive = true } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return { ripple() {}, setScroll() {}, setPaused() {}, isPaused() { return true; }, destroy() {} };
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 3.1, 8.5);
  camera.lookAt(0, -0.2, -2);

  const small = window.innerWidth < 700;
  const COLS = small ? 130 : 220;
  const ROWS = small ? 90 : 140;
  const W = 30, D = 22;
  const positions = new Float32Array(COLS * ROWS * 3);
  let k = 0;
  for (let z = 0; z < ROWS; z++) {
    for (let x = 0; x < COLS; x++) {
      positions[k++] = (x / (COLS - 1) - 0.5) * W + (Math.random() - 0.5) * 0.04;
      positions[k++] = 0;
      positions[k++] = (z / (ROWS - 1) - 0.5) * D - 4 + (Math.random() - 0.5) * 0.04;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPixelRatio: { value: dpr },
    uMouse: { value: new Vector3(0, 0, 999) },
    uMouseStrength: { value: 0 },
    uRipples: { value: [new Vector4(), new Vector4(), new Vector4(), new Vector4()] },
    uA: { value: new Color(colors[0]).convertSRGBToLinear() },
    uB: { value: new Color(colors[1]).convertSRGBToLinear() },
    uC: { value: new Color(colors[2]).convertSRGBToLinear() },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: additive ? AdditiveBlending : NormalBlending,
  });
  scene.add(new Points(geometry, material));

  const raycaster = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const ndc = new Vector2();
  const hit = new Vector3();
  const target = new Vector3(0, 0, 999);
  let strengthTarget = 0;

  function toGround(clientX, clientY) {
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(ground, hit) ? hit.clone() : null;
  }

  function onMove(e) {
    const p = toGround(e.clientX, e.clientY);
    if (p) { target.copy(p); strengthTarget = 1; }
    if (reducedMotion) draw();
  }
  function onLeave() { strengthTarget = 0; }
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  let rippleIdx = 0;
  function ripple(clientX, clientY) {
    const p = toGround(clientX, clientY);
    if (!p) return;
    uniforms.uRipples.value[rippleIdx].set(p.x, p.z, uniforms.uTime.value, 1);
    rippleIdx = (rippleIdx + 1) % 4;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 68 : 55;
    camera.updateProjectionMatrix();
    draw();
  }
  window.addEventListener('resize', resize);

  let scroll = 0;
  let paused = reducedMotion;
  let raf = 0;
  let last = performance.now();

  function draw() { renderer.render(scene, camera); }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (paused || document.hidden) return;
    uniforms.uTime.value += dt;
    const m = uniforms.uMouse.value;
    if (m.z > 900) m.copy(target); else m.lerp(target, 1 - Math.pow(0.001, dt));
    uniforms.uMouseStrength.value += (strengthTarget - uniforms.uMouseStrength.value) * (1 - Math.pow(0.02, dt));
    uniforms.uScroll.value += (scroll - uniforms.uScroll.value) * (1 - Math.pow(0.01, dt));
    camera.position.y = 3.1 - uniforms.uScroll.value * 1.2;
    camera.lookAt(0, -0.2 - uniforms.uScroll.value * 0.6, -2);
    draw();
  }

  resize();
  if (reducedMotion) {
    uniforms.uTime.value = 12.0;
    uniforms.uMouseStrength.value = 0;
    draw();
  } else {
    raf = requestAnimationFrame(tick);
  }

  return {
    ripple,
    setScroll(v) { scroll = Math.max(0, Math.min(1, v)); if (reducedMotion) { uniforms.uScroll.value = scroll; draw(); } },
    setPaused(v) { paused = v; },
    isPaused() { return paused; },
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}
