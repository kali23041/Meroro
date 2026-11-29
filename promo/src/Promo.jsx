// Meroro promo, 60 s: scenic skies, floating glass cards in 3D, typed text, pixel-dissolve cuts, glowing end card.
import React from 'react'
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from 'remotion'

const FPS = 30, F = s => Math.round(s * FPS)
export const CUTS = [5, 10, 18, 25, 32, 39, 46, 52]
const out = Easing.bezier(0.16, 1, 0.3, 1)
const io = (f, a, b, x = 0, y = 1, e = out) => interpolate(f, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e })
const font = '-apple-system, "SF Pro Display", "Helvetica Neue", Inter, sans-serif'

// ---- scenic backgrounds, drawn with gradients so nothing is borrowed ----
const SKY = {
  day: ['#2f8fe6', '#8fd0ff', '#e9f6ff'], dusk: ['#5b6fd6', '#f29ac0', '#ffd7b0'], hills: ['#6fb7f5', '#cfe9ff', '#f4fbff'],
  lake: ['#1f6fd0', '#7fc0f5', '#d8efff'], pink: ['#7d6be0', '#f08fc0', '#ffc9a8'], gold: ['#e8642a', '#ffa23f', '#ffe0a0']
}
export function Sky({ kind, hills, sun }) {
  const f = useCurrentFrame(), c = SKY[kind]
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 55%, ${c[2]} 100%)`, overflow: 'hidden' }}>
    {sun && <div style={{ position: 'absolute', left: '62%', top: '46%', width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, #fff8 0%, #ffd58a66 30%, transparent 70%)', filter: 'blur(10px)' }} />}
    {Array.from({ length: 9 }).map((_, i) => { // drifting clouds
      const w = 500 + random('w' + kind + i) * 700, x = ((random('x' + kind + i) * 2600 + f * (0.5 + random('s' + i))) % 2800) - 500, y = random('y' + kind + i) * 620 - 60
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: w * 0.32, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,.95) 0%, rgba(255,255,255,.55) 40%, transparent 70%)', filter: 'blur(26px)', opacity: 0.55 + random('o' + i) * 0.4 }} />
    })}
    {hills && <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <ellipse cx="420" cy="1160" rx="900" ry="330" fill="#7cc24a" /><ellipse cx="1500" cy="1190" rx="1000" ry="380" fill="#5fae3c" /><ellipse cx="960" cy="1260" rx="1300" ry="330" fill="#8fd35a" />
      {Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={random('fx' + i) * 1920} cy={900 + random('fy' + i) * 170} r={3 + random('fr' + i) * 4} fill={['#fff', '#ffd84d', '#ff8fb8', '#b48cff'][i % 4]} />)}
    </svg>}
  </AbsoluteFill>
}

// ---- pieces ----
const Glass = ({ style, children }) => <div style={{ background: 'rgba(255,255,255,.55)', backdropFilter: 'blur(30px)', border: '2px solid rgba(255,255,255,.7)', boxShadow: '0 40px 120px rgba(20,30,80,.28)', borderRadius: 44, ...style }}>{children}</div>

// a screenshot floating in 3D: flies in, then drifts
export function Card({ src, w, x = 0, y = 0, at = 0, ry = -18, rx = 8, rz = 0, z = 0, from = 'bottom', radius = 28 }) {
  const f = useCurrentFrame() - at, s = spring({ frame: f, fps: FPS, config: { damping: 16, mass: 0.9, stiffness: 90 } })
  const bob = Math.sin(f / 26) * 10, sway = Math.sin(f / 40) * 3
  const dx = from === 'left' ? -900 : from === 'right' ? 900 : 0, dy = from === 'bottom' ? 700 : from === 'top' ? -700 : 0
  return <div style={{ position: 'absolute', left: '50%', top: '50%', width: w, transform: `translate(-50%,-50%) translate3d(${x + dx * (1 - s)}px, ${y + dy * (1 - s) + bob}px, ${z}px) rotateY(${ry * s + (1 - s) * ry * 3 + sway}deg) rotateX(${rx * s + sway / 2}deg) rotateZ(${rz}deg) scale(${0.6 + 0.4 * s})`, opacity: io(f, 0, 8), filter: `blur(${(1 - s) * 14}px)`, borderRadius: radius, overflow: 'hidden', boxShadow: '0 60px 140px rgba(10,10,40,.55), 0 0 0 2px rgba(255,255,255,.16)' }}>
    <Img src={staticFile(src)} style={{ width: '100%', display: 'block' }} />
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${115 + sway * 6}deg, rgba(255,255,255,.22) 0%, transparent 34%)` }} />
  </div>
}
export const Stage = ({ children }) => <AbsoluteFill style={{ perspective: 2200, transformStyle: 'preserve-3d' }}>{children}</AbsoluteFill>

// words that blur in one after another, the last one tinted
function Words({ text, at = 0, gap = 6, size = 120, color = '#0b0b10', tint = '#2b7fff', top = '50%', weight = 500 }) {
  const f = useCurrentFrame() - at, ws = text.split(' ')
  return <div style={{ position: 'absolute', left: 0, right: 0, top, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.035, color }}>
    {ws.map((w, i) => { const p = io(f, i * gap, i * gap + 14); return <span key={i} style={{ display: 'inline-block', marginRight: size * 0.26, opacity: p, filter: `blur(${(1 - p) * 18}px)`, transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + 0.1 * p})`, color: p < 0.999 && i === ws.length - 1 ? tint : undefined }}>{w}</span> })}
  </div>
}
const Pill = ({ children, at = 0, x, y, dark }) => { const f = useCurrentFrame() - at, s = spring({ frame: f, fps: FPS, config: { damping: 13 } }); return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, opacity: io(f, 0, 6), fontFamily: font, fontSize: 40, fontWeight: 600, padding: '20px 38px', borderRadius: 999, color: dark ? '#fff' : '#0b0b10', background: dark ? 'rgba(15,15,20,.78)' : 'rgba(255,255,255,.8)', backdropFilter: 'blur(24px)', boxShadow: '0 24px 70px rgba(0,0,0,.25)', border: '2px solid rgba(255,255,255,.35)' }}>{children}</div> }

// pixel dissolve over every cut, like the references
function PixelCut() {
  const f = useCurrentFrame(), cols = 24, rows = 14
  const c = CUTS.map(F).find(c => Math.abs(f - c) <= 11); if (c == null) return null
  const cover = 1 - Math.abs(f - c) / 11
  return <AbsoluteFill>{Array.from({ length: cols * rows }).map((_, i) => {
    const r = random('px' + c + i), on = r < cover * 1.15; if (!on) return null
    return <div key={i} style={{ position: 'absolute', left: (i % cols) * 80, top: Math.floor(i / cols) * 78, width: 81, height: 79, background: `rgba(${200 + r * 55},${225 + r * 30},255,${0.55 + cover * 0.45})`, backdropFilter: 'blur(12px)' }} />
  })}</AbsoluteFill>
}
// slow push-in on each scene
const Push = ({ len, children, k = 0.06 }) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ transform: `scale(${1 + k * f / len})` }}>{children}</AbsoluteFill> }

// ---- scenes ----
const Q = 'How do I stream my phone game like a pro?'
function Ask() {
  const f = useCurrentFrame(), n = Math.floor(io(f, 14, 100, 0, Q.length, Easing.linear)), press = io(f, 112, 118) - io(f, 118, 126), zoom = io(f, 0, 150, 1.7, 1)
  return <Push len={150}><Sky kind="day" /><AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})` }}>
    <Glass style={{ width: 1280, padding: '46px 54px', display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${1 - press * 0.04})` }}>
      <div style={{ width: 62, height: 62, borderRadius: '50%', border: '4px solid #111', display: 'grid', placeItems: 'center', fontSize: 46, fontFamily: font, lineHeight: 1 }}>+</div>
      <div style={{ flex: 1, fontFamily: font, fontSize: 50, fontWeight: 500, color: '#111' }}>{Q.slice(0, n)}<span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span></div>
      <div style={{ fontFamily: font, fontSize: 34, fontWeight: 700, color: '#fff', background: press > 0.1 ? '#22c55e' : '#111', padding: '18px 34px', borderRadius: 999, boxShadow: press > 0.1 ? '0 0 60px #22c55e' : 'none' }}>Go Live</div>
    </Glass></AbsoluteFill></Push>
}
function Meet() {
  const f = useCurrentFrame(), s = spring({ frame: f - 6, fps: FPS, config: { damping: 11 } })
  return <Push len={150}><Sky kind="dusk" sun /><Img src={staticFile('logo.png')} style={{ position: 'absolute', left: '50%', top: 250, width: 190, marginLeft: -95, transform: `scale(${s}) rotate(${(1 - s) * -40}deg)`, filter: 'drop-shadow(0 30px 60px rgba(60,20,120,.5))' }} />
    <Words text="meet Meroro" at={18} size={170} top="56%" color="#fff" tint="#ffe07a" weight={600} /><Words text="your whole stream, in one app" at={52} size={58} top="74%" color="rgba(255,255,255,.92)" gap={4} /></Push>
}
function Studio() {
  const f = useCurrentFrame()
  return <Push len={240} k={0.1}><Sky kind="pink" /><Stage>
    <Card src="studio.png" w={1500} ry={-16} rx={9} at={4} y={20} />
    <Card src="golive.png" w={520} x={640} y={330} ry={-26} rx={6} z={260} at={50} from="right" />
    <Card src="record.png" w={420} x={-700} y={-250} ry={22} rx={6} z={220} at={72} from="left" />
  </Stage><Pill at={110} x={120} y={900} dark>Scenes · Sources · Overlays</Pill><Pill at={130} x={1290} y={90}>🔴 Go Live + Record</Pill>
    <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: io(f, 0, 6, 0.5, 0) }} /></Push>
}
function Games() {
  const f = useCurrentFrame()
  return <Push len={210}><Sky kind="hills" hills /><Stage>
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${io(f, 30, 200, 220, -260, Easing.inOut(Easing.cubic))}px)`, transformStyle: 'preserve-3d' }}><Card src="games.png" w={430} x={-560} ry={24} rx={4} at={2} from="left" /></div>
    <Card src="presets.png" w={980} x={330} y={40} ry={-16} rx={7} at={28} from="right" />
  </Stage><Words text="pick your game." at={70} size={96} top="12%" /></Push>
}
function Platforms() {
  return <Push len={210}><Sky kind="lake" /><Stage><Card src="platforms.png" w={1050} x={-360} ry={18} rx={8} at={2} from="bottom" /></Stage>
    <div style={{ position: 'absolute', left: 1080, top: 300, width: 760 }}><div style={{ position: 'relative', height: 500 }}><Words text="14 platforms." at={40} size={110} top="28%" color="#fff" tint="#ffe07a" weight={600} /><Words text="one click." at={70} size={110} top="62%" color="#fff" tint="#7dffb0" weight={600} /></div></div>
    {['YouTube', 'Twitch', 'Kick', 'TikTok', 'Instagram'].map((n, i) => <Pill key={n} at={96 + i * 7} x={1090 + (i % 2) * 330 + (i === 4 ? 150 : 0)} y={790 + Math.floor(i / 2) * 92 - (i === 4 ? 0 : 0)}>{n}</Pill>)}</Push>
}
function Voice() {
  return <Push len={210}><Sky kind="dusk" /><Stage>
    <Card src="voice.png" w={1080} x={-340} y={-60} ry={16} rx={8} at={2} from="left" />
    <Card src="captions.png" w={980} x={420} y={170} ry={-18} rx={6} z={200} at={56} from="right" />
  </Stage><Pill at={36} x={150} y={70} dark>🎙 42 voices</Pill><Pill at={96} x={1310} y={930}>💬 Live captions</Pill></Push>
}
function Overlays() {
  return <Push len={210}><Sky kind="gold" sun /><Stage>
    <Card src="overlays.png" w={1000} x={-420} y={-40} ry={22} rx={8} rz={-3} at={2} from="left" />
    <Card src="alerts.png" w={1000} x={0} y={40} ry={0} rx={10} z={160} at={26} from="bottom" />
    <Card src="annotate.png" w={900} x={470} y={110} ry={-22} rx={8} rz={3} z={320} at={50} from="right" />
  </Stage><Words text="animated. everything." at={100} size={104} top="10%" color="#fff" tint="#fff3b0" weight={600} /></Push>
}
function One() {
  return <Push len={180}><Sky kind="hills" hills /><Words text="phone. webcam. mics." at={6} size={130} top="34%" gap={9} />
    <Words text="Meroro is your studio" at={62} size={96} top="54%" tint="#16a34a" /></Push>
}
function End() {
  const f = useCurrentFrame(), ring = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 60 } }), open = io(f, 44, 70)
  return <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 120%, #0d5c63 0%, #0a1a3a 45%, #05050a 80%)' }}>
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.09) 1.5px, transparent 1.5px)', backgroundSize: '22px 22px', opacity: 0.6 }} />
    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 520, height: 520, margin: -260, borderRadius: '50%', transform: `scale(${ring * (1 + open * 5)})`, opacity: 1 - open, background: 'radial-gradient(circle, #10231f 0%, #0a0f14 70%)', boxShadow: '0 0 120px #34d39988, inset 0 0 80px #34d39955', display: 'grid', placeItems: 'center', fontFamily: font, fontSize: 170, fontWeight: 600, color: '#6ee7b7', textShadow: '0 0 50px #34d399' }}>Try</div>
    <div style={{ opacity: open }}><Words text="Try Meroro free." at={52} size={150} top="44%" color="#fff" tint="#6ee7b7" weight={600} gap={7} />
      <Words text="github.com/kali23041/Meroro" at={96} size={46} top="62%" color="rgba(255,255,255,.7)" gap={1} />
      <Img src={staticFile('logo.png')} style={{ position: 'absolute', left: '50%', top: 170, width: 120, marginLeft: -60, opacity: io(f, 80, 100), transform: `translateY(${io(f, 80, 100, 30, 0)}px)` }} /></div>
    <AbsoluteFill style={{ background: '#000', opacity: io(f, 220, 240) }} />
  </AbsoluteFill>
}

const SCENES = [Ask, Meet, Studio, Games, Platforms, Voice, Overlays, One, End]
export function Promo() {
  const t = [0, ...CUTS, 60]
  return <AbsoluteFill style={{ background: '#000' }}>
    {SCENES.map((S, i) => <Sequence key={i} from={F(t[i])} durationInFrames={F(t[i + 1] - t[i])}><S /></Sequence>)}
    <PixelCut /><Audio src={staticFile('audio.wav')} />
  </AbsoluteFill>
}

// Thumbnails: bold title over the studio and games, built from the same pieces.
export function Thumb({ v }) {
  const T = { fontFamily: font, fontWeight: 800, letterSpacing: -4, lineHeight: 0.95, color: '#fff', textShadow: '0 10px 40px rgba(40,10,90,.55)' }
  const Badge = ({ c, children, style }) => <div style={{ display: 'inline-block', fontFamily: font, fontWeight: 800, color: '#fff', background: c, borderRadius: 22, padding: '14px 30px', boxShadow: '0 20px 50px rgba(0,0,0,.35)', ...style }}>{children}</div>
  return <AbsoluteFill><Sky kind="pink" sun /><Stage>
    {v ? <><Card src="studio.png" w={1500} x={60} y={250} ry={-16} rx={10} at={-200} /><Card src="games.png" w={420} x={-330} y={650} ry={20} rx={6} z={300} at={-200} /><Card src="platforms.png" w={620} x={260} y={700} ry={-20} rx={6} z={360} at={-200} /></>
      : <><Card src="studio.png" w={1250} x={470} y={60} ry={-20} rx={9} at={-200} /><Card src="games.png" w={330} x={90} y={190} ry={18} rx={5} z={320} at={-200} /></>}
  </Stage>
    <div style={{ position: 'absolute', left: v ? 70 : 90, top: v ? 150 : 140, width: v ? 940 : 900 }}>
      <img src={staticFile('logo.png')} style={{ width: v ? 150 : 120, marginBottom: 26, filter: 'drop-shadow(0 20px 40px rgba(60,20,120,.5))' }} />
      <div style={{ ...T, fontSize: v ? 150 : 132 }}>Stream your<br /><span style={{ color: '#ffe07a' }}>phone game</span><br />like a pro</div>
      <div style={{ marginTop: 34, display: 'flex', gap: 18, flexWrap: 'wrap' }}><Badge c="#ef4444" style={{ fontSize: v ? 52 : 44 }}>● LIVE on 14 platforms</Badge><Badge c="#16a34a" style={{ fontSize: v ? 52 : 44 }}>FREE</Badge></div>
    </div>
  </AbsoluteFill>
}
