export const GLOW_VERTEX = /* glsl */ `
attribute vec3 tone;
attribute float phase;
attribute float size;
uniform float uTime;
uniform float uPattern;
uniform float uPower;
uniform float uScale;
varying vec3 vTone;
varying float vLevel;
void main() {
  float level = 1.0;
  if (uPattern > 0.5 && uPattern < 1.5) {
    level = 0.28 + 0.72 * pow(0.5 + 0.5 * sin(uTime * (1.6 + fract(phase * 7.13) * 2.4) + phase * 91.0), 1.6);
  } else if (uPattern > 1.5 && uPattern < 2.5) {
    level = 0.16 + 0.84 * smoothstep(0.45, 1.0, fract(phase * 14.0 - uTime * 0.55));
  } else if (uPattern > 2.5) {
    level = 0.22 + 0.78 * (0.5 + 0.5 * sin(uTime * 1.5));
  }
  vTone = tone;
  vLevel = level * uPower;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = size * uScale * (0.7 + 0.3 * level) / -view.z;
}
`;

export const GLOW_FRAGMENT = /* glsl */ `
varying vec3 vTone;
varying float vLevel;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float core = smoothstep(0.24, 0.1, d);
  float halo = pow(1.0 - d, 2.6) * 0.62;
  vec3 color = mix(vTone, vec3(1.0), core * 0.55) * (core + halo) * vLevel;
  gl_FragColor = vec4(color, 1.0);
}
`;

export const SNOW_VERTEX = /* glsl */ `
attribute vec4 seed;
uniform float uTime;
uniform float uScale;
varying float vFade;
void main() {
  float speed = 0.45 + seed.w * 0.55;
  vec3 p;
  p.y = mod(seed.y * 11.0 - uTime * speed, 11.0) - 0.3;
  p.x = (seed.x - 0.5) * 24.0 + sin(uTime * 0.5 * speed + seed.w * 40.0) * 0.5 + sin(uTime * 0.13) * 0.8;
  p.z = (seed.z - 0.5) * 20.0 + cos(uTime * 0.4 * speed + seed.w * 60.0) * 0.4;
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = clamp((0.035 + seed.w * 0.045) * uScale / -view.z, 1.0, 26.0);
  vFade = smoothstep(0.6, 2.2, -view.z) * smoothstep(-0.3, 0.3, p.y);
}
`;

export const SNOW_FRAGMENT = /* glsl */ `
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = smoothstep(1.0, 0.25, d) * 0.85 * vFade;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vec3(0.97, 0.99, 1.0), alpha);
}
`;

export const SKY_VERTEX = /* glsl */ `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const SKY_FRAGMENT = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform float uAurora;
uniform float uStars;
uniform float uTime;
varying vec3 vDirection;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float curtain(vec2 uv, float base, float offset) {
  float t = uTime * 0.05;
  float wave = (noise(vec2(uv.x * 1.7 + offset + t, t * 1.3)) - 0.5) * 0.34
    + sin(uv.x * 2.6 + offset + t * 2.0) * 0.045;
  float d = uv.y - base - wave;
  float body = smoothstep(-0.015, 0.05, d) * exp(-max(d, 0.0) * 6.5);
  float rays = 0.45 + 0.55 * noise(vec2(uv.x * 17.0 + offset * 3.0 + wave * 9.0, t * 5.0));
  float patches = smoothstep(0.22, 0.75, noise(vec2(uv.x * 1.3 - t * 1.6 + offset, offset)));
  return body * rays * patches;
}
void main() {
  vec3 dir = normalize(vDirection);
  float up = max(dir.y, 0.0);
  vec3 color = mix(uHorizon, uTop, pow(smoothstep(0.0, 0.62, up), 0.62));

  if (uStars > 0.01 && dir.y > 0.02) {
    vec2 grid = vec2(atan(dir.x, -dir.z) * 46.0, dir.y * 62.0);
    vec2 cell = floor(grid);
    float r = hash(cell);
    vec2 jitter = vec2(hash(cell + 3.1), hash(cell + 7.7)) * 0.7 + 0.15;
    float d = length(fract(grid) - jitter);
    float shine = step(0.86, r) * smoothstep(0.1 * r, 0.0, d);
    shine *= 0.55 + 0.45 * sin(uTime * (1.0 + r * 2.0) + r * 80.0);
    color += vec3(0.85, 0.95, 1.0) * shine * uStars * smoothstep(0.02, 0.25, dir.y);
  }

  vec3 moonDir = normalize(vec3(0.42, 0.27, -0.9));
  float moon = dot(dir, moonDir);
  float disc = smoothstep(0.99915, 0.99935, moon);
  float maria = noise(dir.xy * 60.0) * 0.16;
  color = mix(color, vec3(0.97, 0.97, 0.9) - maria, disc * max(uStars, 0.0));
  color += vec3(0.6, 0.75, 0.72) * pow(max(moon, 0.0), 260.0) * 0.32 * uStars;

  if (uAurora > 0.01 && dir.y > 0.0) {
    vec2 uv = vec2(atan(dir.x, -dir.z), dir.y);
    float a = curtain(uv, 0.13, 1.7);
    float b = curtain(uv, 0.24, 5.3);
    float height = smoothstep(0.12, 0.5, dir.y);
    vec3 low = vec3(0.22, 0.95, 0.56);
    vec3 high = vec3(0.12, 0.5, 0.55);
    color += mix(low, high, height) * (a * 0.85 + b * 0.6) * uAurora;
  }

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
