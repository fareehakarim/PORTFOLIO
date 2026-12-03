import { useEffect, useRef } from 'react'

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

// Flowing colour with contour lines: layered noise, bent by more noise.
const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScroll;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return 0.62 * noise(p) + 0.28 * noise(p * 2.0 + 17.0) + 0.1 * noise(p * 4.0 + 41.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = (gl_FragCoord.xy - 0.5 * uSize) / max(uSize.x, uSize.y);
  p *= 1.7;
  p.y -= uScroll * 2.2;
  float t = uTime * 0.085;

  vec2 bend = vec2(fbm(p + vec2(t, -t * 0.6)), fbm(p + vec2(5.2 - t * 0.7, 1.3 + t)));
  float lift = 0.16 * exp(-7.0 * dot(uv - uMouse, uv - uMouse));
  float h = fbm(p * 1.1 + bend * 1.6 + t * 0.4) + lift;

  vec3 mist = vec3(0.955, 0.968, 0.965);
  vec3 glacier = vec3(0.73, 0.855, 0.875);
  vec3 sage = vec3(0.835, 0.885, 0.815);
  vec3 dawn = vec3(0.965, 0.865, 0.79);
  // scrolling moves the second colour from dawn to sage and back
  vec3 second = mix(dawn, sage, 0.5 - 0.5 * cos(uScroll * 6.2831));

  vec3 col = mix(glacier, mist, smoothstep(0.28, 0.55, h));
  col = mix(col, second, smoothstep(0.5, 0.82, h) * 0.95);
  col = mix(col, vec3(0.985), smoothstep(0.55, 0.85, bend.x) * 0.45);

  float v = h * 17.0;
  float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 0.0001);
  float line = 1.0 - smoothstep(0.4, 1.5, d);
  col = mix(col, vec3(0.16, 0.36, 0.42), line * 0.12);

  gl_FragColor = vec4(col, 1.0);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

// If WebGL is missing or fails, the CSS gradient on the canvas shows instead.
function start(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return undefined
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
  const u = Object.fromEntries(['uSize', 'uMouse', 'uTime', 'uScroll'].map((n) => [n, gl.getUniformLocation(program, n)]))

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const target = { x: 0.7, y: 0.6 }
  const mouse = { ...target }
  let scroll = 0
  let frame = 0

  const draw = (now) => {
    const page = document.documentElement
    const goal = page.scrollTop / (page.scrollHeight - page.clientHeight || 1)
    scroll += (goal - scroll) * (still ? 1 : 0.06)
    mouse.x += (target.x - mouse.x) * 0.04
    mouse.y += (target.y - mouse.y) * 0.04
    gl.uniform2f(u.uSize, canvas.width, canvas.height)
    gl.uniform2f(u.uMouse, mouse.x, mouse.y)
    gl.uniform1f(u.uTime, still ? 20 : 20 + now / 1000)
    gl.uniform1f(u.uScroll, scroll)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!still) frame = requestAnimationFrame(draw)
  }
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    if (still) draw(0)
  }
  const move = (e) => {
    target.x = e.clientX / window.innerWidth
    target.y = 1 - e.clientY / window.innerHeight
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move, { passive: true })
  if (!still) frame = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', move)
  }
}

export default function Background() {
  const ref = useRef(null)
  useEffect(() => {
    try {
      return start(ref.current)
    } catch (err) {
      console.warn('Animated background unavailable:', err)
      return undefined
    }
  }, [])
  return <canvas ref={ref} className="backdrop" aria-hidden="true" />
}
