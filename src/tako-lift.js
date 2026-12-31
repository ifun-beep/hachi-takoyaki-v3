// Animated chopstick takoyaki lift feature right above the Box Builder.
// Uses takoyaki-lift-plate.webp (resting board + 5 golden takoyaki) and
// takoyaki-lift-top.webp (chopsticks + lifted takoyaki) in a WebGL shader
// with smooth up/down motion, dynamic shadow underneath, and tasteful rising steam.
import { $, reduced, loopInView } from './ui.js';

const VERT = `attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uPlate, uTop;
uniform vec2 uMove;
uniform float uTime, uLift, uBoost;

float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
    mix(h(i), h(i+vec2(1.,0.)), f.x),
    mix(h(i+vec2(0.,1.)), h(i+vec2(1.,1.)), f.x),
    f.y
  );
}
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }

void main(){
  vec2 q = v * 1080.;
  vec3 col = texture2D(uPlate, v).rgb;

  // Dynamic soft shadow under the lifted takoyaki that softens as it rises.
  float near = length((q - vec2(525. + uMove.x * 0.4, 650.)) / vec2(170., 56.));
  float shadowAmt = (0.36 - 0.18 * clamp(uLift, 0., 1.)) * (1. - smoothstep(0.15, 1., near));
  col *= 1. - shadowAmt;

  // Ambient wispy steam rising off the resting takoyaki on the wooden board.
  float up1 = clamp((690. - q.y) / 620., 0., 1.);
  float sway1 = (n(vec2(q.y * 0.005 + uTime * 0.2, 1.7)) - 0.5) * 140. * up1;
  float body1 = 1. - smoothstep(0.2, 1., abs(q.x - 495. - sway1) / (250. + up1 * 120.));
  float st1 = fbm(vec2((q.x - sway1) * 0.0078, q.y * 0.0046 + uTime * 0.26));
  st1 = smoothstep(0.46, 0.88, st1) * body1 * smoothstep(0., 0.16, up1) * (1. - smoothstep(0.5, 1., up1));
  col += vec3(0.96, 0.90, 0.80) * st1 * 0.16;

  // Composite chopsticks + lifted takoyaki ball.
  vec2 tq = q - uMove;
  vec4 t = vec4(0.);
  if (tq.x > 0. && tq.y > 0. && tq.x < 1080. && tq.y < 1080.) {
    t = texture2D(uTop, tq / 1080.);
  }
  col = col * (1. - t.a) + t.rgb;

  // Foreground wisps rising directly off the lifted steaming takoyaki ball.
  vec2 origin = vec2(525., 335.) + uMove * 0.85;
  float up2 = clamp((origin.y - q.y) / 360., 0., 1.);
  float sway2 = (n(vec2(q.y * 0.0075 - uTime * 0.25, 5.1)) - 0.5) * 110. * up2;
  float body2 = 1. - smoothstep(0.18, 1., abs(q.x - origin.x - sway2) / (155. + up2 * 105.));
  float st2 = fbm(vec2((q.x - sway2) * 0.011, q.y * 0.0068 + uTime * 0.34));
  st2 = smoothstep(0.48, 0.88, st2) * body2 * smoothstep(0., 0.14, up2) * (1. - smoothstep(0.55, 1., up2));
  col += vec3(0.98, 0.92, 0.84) * st2 * (0.20 + 0.14 * uBoost);

  gl_FragColor = vec4(col, 1.);
}`;

async function initScene(scene) {
  const canvas = $('#tako-canvas');
  const layers = [$('#tako-plate'), $('#tako-top')];
  const button = $('#tako-lift-btn');
  const giveUp = () => {
    canvas.remove();
    button?.remove();
    $('#tako-plate').style.opacity = '1';
  };

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return giveUp();
  layers.forEach((img) => { img.loading = 'eager'; });
  try {
    await Promise.all(layers.map((img) => img.decode()));
  } catch {
    return giveUp();
  }

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Takoyaki lift shader unavailable, showing the photo instead.');
    return giveUp();
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = Object.fromEntries(['uPlate', 'uTop', 'uMove', 'uTime', 'uLift', 'uBoost'].map((k) => [k, gl.getUniformLocation(program, k)]));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  layers.forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  });
  gl.uniform1i(U.uPlate, 0);
  gl.uniform1i(U.uTop, 1);

  const resize = () => {
    const s = Math.min(1200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    if (!s || s === canvas.width) return;
    canvas.width = canvas.height = s;
    gl.viewport(0, 0, s, s);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let lift = 0;
  let speed = 0;
  let boost = 0;
  let held = false;
  let until = 0;
  let clock = 0;

  const pullUp = (seconds) => { until = Math.max(until, clock + seconds); };

  scene.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button, a')) return;
    held = true;
    pullUp(1.1);
  });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { held = false; });
  button?.addEventListener('click', () => {
    pullUp(1.4);
    button.textContent = 'Lift another bite';
  });

  if (reduced) button?.remove();

  const draw = (dt, time) => {
    clock += dt;
    const wave = reduced ? 0.25 : 0.38 + 0.24 * Math.sin(time * 1.15);
    const active = !reduced && (held || clock < until);
    const target = active ? 1.0 : wave;
    speed += ((target - lift) * 28 - speed * 8.5) * dt;
    lift = reduced ? 0.25 : lift + speed * dt;
    boost += ((active ? 1 : 0) - boost) * Math.min(1, dt * 3.5);

    const dx = 10 * lift;
    const dy = -52 * (lift - 0.38);
    gl.uniform2f(U.uMove, dx, dy);
    gl.uniform1f(U.uTime, reduced ? 4 : time % 1000);
    gl.uniform1f(U.uLift, lift);
    gl.uniform1f(U.uBoost, boost);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  draw(0, 4);
  canvas.classList.add('is-on');
  loopInView(scene, draw);
}

export function initTakoLift() {
  const scene = $('#tako-scene');
  if (!scene) return;
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    initScene(scene);
  }, { rootMargin: '600px' });
  io.observe(scene);
}
