// Synthesises the whole 60 s soundtrack: soft pad, whooshes on transitions, typing ticks, pops and a final chime.
import { writeFileSync } from 'node:fs'
const SR = 44100, N = SR * 60, L = new Float32Array(N), R = new Float32Array(N)
const add = (t, len, fn, pan = 0) => { const s = Math.round(t * SR); for (let i = 0; i < len * SR && s + i < N; i++) { const v = fn(i / SR, i / (len * SR)); L[s + i] += v * (1 - pan) ; R[s + i] += v * (1 + pan) } }
const whoosh = (t, g = 0.5, pan = 0) => { let lp = 0, bp = 0; add(t, 0.7, (x, p) => { const c = 0.02 + 0.35 * Math.sin(Math.PI * p) ** 2; lp += c * ((Math.random() * 2 - 1) - lp); bp += 0.3 * (lp - bp); return (lp - bp * 0.6) * Math.sin(Math.PI * p) ** 2 * g * 2.2 }, pan) }
const tick = t => add(t, 0.03, x => (Math.sin(6.283 * 2100 * x) * 0.5 + (Math.random() - 0.5) * 0.5) * Math.exp(-x * 260) * 0.16, Math.random() * 0.4 - 0.2)
const pop = (t, f = 620, g = 0.3) => add(t, 0.16, x => Math.sin(6.283 * (f + 500 * Math.min(1, x * 14)) * x) * Math.exp(-x * 34) * g)
const click = t => { add(t, 0.05, x => Math.sin(6.283 * 1300 * x) * Math.exp(-x * 150) * 0.4); add(t + 0.06, 0.05, x => Math.sin(6.283 * 900 * x) * Math.exp(-x * 170) * 0.25) }
const chime = (t, base = 880, g = 0.2) => [1, 1.5, 2, 3].forEach((m, i) => add(t + i * 0.07, 2.4, x => Math.sin(6.283 * base * m * x) * Math.exp(-x * 2.2) * g / (i + 1)))
const riser = t => add(t, 1.6, (x, p) => Math.sin(6.283 * (180 + 700 * p * p) * x) * p * p * 0.12 + (Math.random() - 0.5) * p * p * 0.1)
// pad: slow warm chords
const CH = [[174.6, 220, 261.6, 329.6], [220, 261.6, 329.6, 392], [130.8, 196, 261.6, 329.6], [196, 246.9, 293.7, 392]]
for (let b = 0; b < 8; b++) for (const f of CH[b % 4]) for (const d of [-0.6, 0.6]) add(b * 7.5, 8.2, (x, p) => Math.sin(6.283 * (f + d) * x + Math.sin(x * 0.7) * 0.6) * Math.min(1, p * 5) * Math.min(1, (1 - p) * 6) * 0.028 + Math.sin(6.283 * (f / 2) * x) * Math.min(1, p * 5) * Math.min(1, (1 - p) * 6) * 0.012, d * 0.5)
const { CUTS, TYPE, POPS, CLICKS, CHIMES } = JSON.parse(process.argv[2] || '{}')
for (const c of CUTS) whoosh(c - 0.35, 0.5, Math.random() * 0.5 - 0.25)
for (const [a, b] of TYPE) for (let t = a; t < b; t += 0.075) tick(t)
POPS.forEach((t, i) => pop(t, 520 + (i % 5) * 70)); CLICKS.forEach(click); CHIMES.forEach(t => chime(t)); riser(CUTS[CUTS.length - 1] - 1.6)
const out = Buffer.alloc(44 + N * 4); out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) { const f = Math.min(1, i / SR, (N - i) / (SR * 2)); out.writeInt16LE(Math.max(-1, Math.min(1, Math.tanh(L[i] * 1.6) * f)) * 32000 | 0, 44 + i * 4); out.writeInt16LE(Math.max(-1, Math.min(1, Math.tanh(R[i] * 1.6) * f)) * 32000 | 0, 46 + i * 4) }
writeFileSync('public/audio.wav', out)
