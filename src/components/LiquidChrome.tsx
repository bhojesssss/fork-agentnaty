"use client"

import { useEffect, useRef, type CSSProperties } from "react"

// Static Y2K liquid chrome: metaball blobs, drips and droplets reflecting a
// studio (sky / hard horizon / black floor). Drawn once, redrawn on resize.
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 u_res;

// Ball: r^2 / d^2. Drip: same falloff from a segment.
float ball(vec2 p, vec2 c, float r) { vec2 d = p - c; return r * r / max(dot(d, d), 1e-6); }
float drip(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  vec2 d = pa - ba * h;
  return r * r / max(dot(d, d), 1e-6);
}

// Units: 1.0 = canvas width, origin at centre, y up. Shapes hug the sides so the
// headline in the middle stays clear.
float field(vec2 p) {
  float f = 0.0;
  // Fits one 16:9-ish screen (y about ±0.25); a tall phone screen just shows more black.
  // left mass, melting downward
  f += ball(p, vec2(-0.50, 0.22), 0.070);
  f += ball(p, vec2(-0.41, 0.26), 0.035);
  f += drip(p, vec2(-0.45, 0.18), vec2(-0.40, 0.05), 0.016);
  f += ball(p, vec2(-0.395, 0.04), 0.022);
  f += ball(p, vec2(-0.48, 0.00), 0.040);
  f += drip(p, vec2(-0.49, -0.01), vec2(-0.465, -0.15), 0.014);
  f += ball(p, vec2(-0.46, -0.165), 0.026);
  // left droplets
  f += ball(p, vec2(-0.34, 0.16), 0.009);
  f += ball(p, vec2(-0.36, -0.06), 0.011);
  f += ball(p, vec2(-0.40, -0.22), 0.016);
  // right mass
  f += ball(p, vec2(0.49, 0.26), 0.060);
  f += ball(p, vec2(0.44, 0.12), 0.045);
  f += drip(p, vec2(0.44, 0.12), vec2(0.38, 0.00), 0.015);
  f += ball(p, vec2(0.375, -0.01), 0.020);
  f += ball(p, vec2(0.50, -0.08), 0.050);
  f += drip(p, vec2(0.48, -0.10), vec2(0.44, -0.20), 0.013);
  f += ball(p, vec2(0.435, -0.215), 0.024);
  // right droplets
  f += ball(p, vec2(0.36, 0.22), 0.011);
  f += ball(p, vec2(0.35, 0.06), 0.008);
  f += ball(p, vec2(0.39, -0.13), 0.012);
  return f;
}

// Dome height: 0 at the surface (field = 1), rising toward the centres, with a
// vertical wall at the edge so every rim catches the horizon.
float height(vec2 p) { return sqrt(clamp(1.0 - 1.0 / field(p), 0.0, 1.0)); }

// Linear-light studio: bright sky, crisp white horizon, black floor, a softbox
// overhead and two strip lights. The contrast is what reads as chrome.
vec3 studio(vec3 r) {
  // A wavy horizon and a dark band across the sky give the molten, rippled bands.
  float y = r.y + 0.12 * sin(r.x * 7.0) + 0.05 * sin(r.x * 17.0 + 1.3);
  vec3 sky = mix(vec3(1.0), vec3(0.55, 0.56, 0.6), smoothstep(0.0, 0.8, y));
  sky *= 1.0 - 0.85 * smoothstep(0.06, 0.0, abs(y - 0.32 - 0.08 * sin(r.x * 5.0)));
  vec3 floor_ = mix(vec3(0.03), vec3(0.002), smoothstep(0.0, -0.4, y));
  vec3 c = mix(floor_, sky, smoothstep(-0.02, 0.02, y));
  c += smoothstep(0.55, 0.4, abs(r.x)) * smoothstep(0.45, 0.6, y) * smoothstep(1.0, 0.85, y) * 2.0;
  c += smoothstep(0.08, 0.02, abs(r.x + 0.7)) * smoothstep(-0.3, -0.05, y) * smoothstep(0.7, 0.4, y) * 1.4;
  c += smoothstep(0.06, 0.015, abs(r.x - 0.65)) * smoothstep(-0.25, 0.0, y) * smoothstep(0.65, 0.35, y) * 1.1;
  return c;
}

vec3 tonemap(vec3 x) {
  x = max(x, 0.0);
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  float px = 1.0 / u_res.x;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) * px;

  float f = field(p);
  // Edge coverage from the field's slope, so the rim is one pixel soft at any size.
  float fx = field(p + vec2(px, 0.0)) - f;
  float fy = field(p + vec2(0.0, px)) - f;
  float cover = clamp((f - 1.0) / max(length(vec2(fx, fy)), 1e-5) + 0.5, 0.0, 1.0);
  if (cover <= 0.0) { gl_FragColor = vec4(0.0); return; }

  float e = 1.5 * px;
  vec2 g = vec2(height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0)),
                height(p + vec2(0.0, e)) - height(p - vec2(0.0, e))) / (2.0 * e);
  vec3 n = normalize(vec3(-g * 0.09, 1.0));

  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  float F = 0.9 + 0.1 * pow(1.0 - n.z, 5.0);
  vec3 L = normalize(vec3(-0.5, 0.6, 0.8));
  float spec = pow(max(dot(r, L), 0.0), 120.0) * 4.0;
  vec3 col = tonemap((studio(r) + spec) * F * vec3(0.97, 0.98, 1.0));
  col = pow(col, vec3(1.0 / 2.2));
  gl_FragColor = vec4(col * cover, cover);
}
`

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && process.env.NODE_ENV !== "production") {
    console.warn("LiquidChrome:", gl.getShaderInfoLog(s))
  }
  return s
}

export function LiquidChrome({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!canvas || !gl) return // no WebGL: the page just stays plain black

    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "a")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, "u_res")

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)

    return () => {
      ro.disconnect()
      // Free the GPU context only once the canvas is gone (Strict Mode remounts reuse it).
      const lose = gl.getExtension("WEBGL_lose_context")
      queueMicrotask(() => { if (!canvas.isConnected) lose?.loseContext() })
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", ...style }}
    />
  )
}
