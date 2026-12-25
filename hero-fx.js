// Live layer over the sky hero (plain WebGL2, no library): small sparks of light twinkle in the upper left, like
// the reference (stars at night), and lean a little toward the pointer for depth. The clouds
// are a real photo now, so no drawn clouds here. Skipped with reduced motion, data saver or no WebGL2; the
// picture underneath is complete on its own.
const hero = document.querySelector('.hero');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;
const gl2 = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();

if (hero && !reduce && !saveData && gl2) start();

function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-fx';
  canvas.setAttribute('aria-hidden', 'true');
  hero.querySelector('.hero-in').before(canvas);  // above every picture, day and night

  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return canvas.remove();

  // Sparks: warm points that twinkle, mostly in the upper left. x, y, z and a twinkle phase each.
  const N = 70;
  const data = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    data[i * 4] = -9 + Math.pow(Math.random(), 1.6) * 14;
    data[i * 4 + 1] = 5 - Math.pow(r, 1.4) * 9;
    data[i * 4 + 2] = -2 + Math.random() * 3;
    data[i * 4 + 3] = Math.random() * Math.PI * 2;
  }

  // The camera sits at z = 10 with a 40 degree view: 2.7475 is 1 / tan(20deg).
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, `#version 300 es
    layout(location = 0) in vec4 spark;
    uniform float uTime, uScale, uAspect; uniform vec2 uShift;
    out float vA;
    void main() {
      vA = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * 1.3 + spark.w * 3.0), 3.0);
      float dist = 10.0 - spark.z;
      gl_PointSize = uScale * (2.0 + 3.0 * vA) * (10.0 / dist);
      gl_Position = vec4((spark.xy + uShift) * 2.7475 / vec2(uAspect, 1.0), 0.0, dist);
    }`], [gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in float vA; out vec4 color;
    void main() {
      float a = (1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5))) * vA;
      color = vec4(1.0, 0.93, 0.78, a);
    }`]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return canvas.remove();
  gl.useProgram(program);
  const at = (name) => gl.getUniformLocation(program, name);
  const uTime = at('uTime'), uScale = at('uScale'), uAspect = at('uAspect'), uShift = at('uShift');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);  // light adds up

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.5), w = hero.clientWidth, h = hero.clientHeight;
    canvas.width = Math.floor(w * ratio);
    canvas.height = Math.floor(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uAspect, w / h);
    gl.uniform1f(uScale, ratio * Math.min(1.4, h / 700));
  }
  resize();
  new ResizeObserver(resize).observe(hero);

  // Pointer parallax, eased.
  const look = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    aim.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    aim.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });

  let visible = true, last = performance.now(), t = 0, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(performance.now()); }).observe(hero);

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; t += dt;
    look.x += (aim.x - look.x) * 0.04;
    look.y += (aim.y - look.y) * 0.04;
    gl.uniform2f(uShift, -look.x * 0.25, look.y * 0.15);
    gl.uniform1f(uTime, t);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) { last = performance.now(); loop(last); } });
  loop(performance.now());
}
