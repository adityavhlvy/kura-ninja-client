import { useEffect, useRef } from "react";

// An aurora of long light streaks (two arcs sweeping past the page), computed in
// a fragment shader and printed as terminal characters. Scrolling hits warp speed.
const RAMP = " .:-=+*#%@";
const CELL = [7, 11] as const;

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAGMENT = `
precision highp float;
uniform vec2 res, cell, pointer;
uniform float time, light;
uniform sampler2D atlas;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

// x: brightness, y: hue position.
vec2 aurora(vec2 frag) {
  vec2 uv = (frag - 0.5 * res) / res.y;
  float wide = res.x / res.y;
  uv += (pointer - 0.5) * 0.04;
  float c = cos(0.42), s = sin(0.42);
  vec2 q = mat2(c, -s, s, c) * uv;
  q /= vec2(max(wide, 0.9) * 0.46, 0.66);
  float r = length(q), a = atan(q.y, q.x);
  float sway = 0.07 * sin(a * 2.0 + time * 0.35) + 0.05 * noise(vec2(a * 1.5, time * 0.2));
  float d = r - 1.0 - sway;
  float band = exp(-d * d * 14.0);
  // Noise that is fine across the radius and long along the arc reads as streaks.
  float flow = a * 2.2 - time * 0.55 * sign(q.x);
  float streak = noise(vec2(r * 38.0, flow)) * 0.6 + noise(vec2(r * 90.0, flow * 2.3)) * 0.4;
  streak = pow(smoothstep(0.34, 0.86, streak), 1.4);
  float sides = smoothstep(0.08, 0.75, abs(cos(a)));
  float glint = pow(noise(vec2(r * 16.0, a * 3.0 - time * 1.7 * sign(q.x))), 5.0) * 2.4;
  float v = band * sides * (0.12 + streak * 1.15 + glint * streak);
  return vec2(v, d * 1.6 + 0.5 + 0.25 * sin(a * 1.5 + time * 0.2));
}

vec3 tone(float h) {
  vec3 blue = vec3(0.10, 0.20, 0.95), violet = vec3(0.62, 0.42, 1.0), cyan = vec3(0.45, 0.93, 1.0);
  h = clamp(h, 0.0, 1.0);
  return h < 0.55 ? mix(blue, violet, h / 0.55) : mix(violet, cyan, (h - 0.55) / 0.45);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 id = floor(frag / cell);
  vec2 here = aurora((id + 0.5) * cell);
  float v = clamp(here.x, 0.0, 1.0);
  float n = float(${RAMP.length});
  float index = floor(v * (n - 1.0) + 0.5);
  vec2 local = fract(frag / cell);
  float ink = texture2D(atlas, vec2((index + local.x) / n, local.y)).a;

  vec2 soft = aurora(frag);
  float glow = clamp(soft.x, 0.0, 1.0);
  vec3 color = tone(here.y);
  color = mix(color, vec3(1.0), smoothstep(0.75, 1.0, v) * 0.55);
  color = mix(color, color * 0.55, light);

  float alpha = clamp(ink * (0.35 + v) + glow * mix(0.34, 0.16, light), 0.0, 1.0);
  vec3 mixed = mix(tone(soft.y) * mix(1.0, 0.8, light), color, ink);
  alpha *= mix(1.0, 0.65, light);
  gl_FragColor = vec4(mixed * alpha, alpha);
}`;

function glyphAtlas(d: number) {
  const [w, h] = [CELL[0] * d, CELL[1] * d];
  const canvas = document.createElement("canvas");
  canvas.width = w * RAMP.length;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  g.font = `700 ${h * 0.95}px "IBM Plex Mono", monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "white";
  [...RAMP].forEach((ch, i) => g.fillText(ch, i * w + w / 2, h / 2));
  return canvas;
}

export function AsciiBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("aurora shader:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { res: at("res"), cell: at("cell"), pointer: at("pointer"), time: at("time"), light: at("light") };

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    let raf = 0;
    let last = 0;
    let clock = 4;
    let boost = 0;
    let seenY = scrollY;
    const pointer = [0.5, 0.5];

    const draw = () => {
      gl.uniform1f(uniforms.time, clock);
      gl.uniform1f(uniforms.light, document.documentElement.dataset.theme === "light" ? 1 : 0);
      gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      // Characters do not need retina fill rate.
      const d = Math.min(devicePixelRatio, 1.5);
      canvas.width = innerWidth * d;
      canvas.height = innerHeight * d;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform2f(uniforms.cell, CELL[0] * d, CELL[1] * d);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphAtlas(d));
      draw();
    };
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      boost = Math.max(boost * 0.93, Math.min(1, Math.abs(scrollY - seenY) / 90));
      seenY = scrollY;
      clock += dt * (1 + boost * 9);
      draw();
    };
    const move = (e: PointerEvent) => {
      pointer[0] = e.clientX / innerWidth;
      pointer[1] = e.clientY / innerHeight;
    };

    size();
    void document.fonts.ready.then(size);
    const themed = new MutationObserver(draw);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    addEventListener("resize", size);
    if (!still) {
      raf = requestAnimationFrame(frame);
      addEventListener("pointermove", move, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      themed.disconnect();
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="ascii-backdrop" />;
}
