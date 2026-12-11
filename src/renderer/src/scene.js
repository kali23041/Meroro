// Scene model: a scene is a background plus a stack of layers (bottom → top).
// Layer boxes are stored as fractions of the canvas (x,y = centre) so they survive canvas changes.
export const uid = () => Math.random().toString(36).slice(2, 9)

export const TYPES = [['phone', 'Android phone'], ['ios', 'iPhone / iPad'], ['webcam', 'Webcam'], ['screen', 'Screen / window'], ['image', 'Image'], ['video', 'Video file'],
  ['browser', 'Web page / alerts'], ['chat', 'YouTube chat'], ['alert', 'Alert box (Super Chat)'], ['text', 'Text'], ['clock', 'Clock'], ['color', 'Color / gradient'],
  ['banner', 'Overlay banner'], ['fxbg', 'Animated background'], ['fxtext', 'Animated text'], ['lower', 'Lower third'], ['goal', 'Goal bar'], ['caption', 'Live captions'], ['sound', 'Sound effect'], ['mic', 'Microphone'], ['mask', 'Blur / mask box'], ['scene', 'Scene (nested)']]

const G0 = { b: 1, c: 1, s: 1, hue: 0, sepia: 0, blur: 0 }
export const GRADES = {
  None: {}, Vivid: { b: 1.04, c: 1.15, s: 1.35 }, Punchy: { c: 1.3, s: 1.5 }, Cinematic: { b: 0.95, c: 1.2, s: 0.85, sepia: 0.15 },
  Warm: { s: 1.25, sepia: 0.3 }, Cool: { b: 1.02, s: 1.1, hue: -15 }, 'B&W': { c: 1.15, s: 0 }, Faded: { b: 1.08, c: 0.85, s: 0.8 }
}
export const grade = name => ({ ...G0, ...GRADES[name] })

export const L = (type, o = {}) => ({
  id: uid(), type, name: TYPES.find(t => t[0] === type)[1], visible: true, x: 0.5, y: 0.5, w: 0.5, h: 0.5, fit: 'contain', rot: 0, opacity: 1,
  radius: 0, border: 0, borderColor: '#ffffff', shadow: 0, flip: false, crop: [0, 0, 0, 0], grade: { ...G0 },
  ...(type === 'text' ? { text: 'Your text', color: '#ffffff', bg: '#000000', bgOn: true, h: 0.08, radius: 0.5 } : {}),
  ...(type === 'chat' ? { x: 0.84, y: 0.6, w: 0.3, h: 0.5, radius: 0.04, fit: 'stretch' } : {}),
  ...(type === 'alert' ? { x: 0.5, y: 0.14, w: 0.5, h: 0.14, radius: 0.3, fit: 'stretch' } : {}),
  ...(type === 'color' ? { color: '#7c3aed', color2: '#ec4899', fit: 'stretch' } : {}),
  ...(type === 'lower' ? { x: 0.3, y: 0.82, w: 0.42, h: 0.12, fit: 'stretch', title: 'Your Name', sub: 'Live on YouTube', style: 'bar', color: '#f97316', hold: 6 } : {}),
  ...(type === 'goal' ? { x: 0.5, y: 0.06, w: 0.5, h: 0.06, fit: 'stretch', label: 'Super Chat goal', cur: 0, target: 1000, prefix: '₹', auto: 'superchat', color: '#f97316' } : {}),
  ...(type === 'mic' ? { micId: 'main', w: 0, h: 0 } : {}),
  ...(type === 'sound' ? { sfx: 'whoosh', vol: 1, w: 0, h: 0 } : {}),
  ...(type === 'caption' ? { x: 0.5, y: 0.87, w: 0.72, h: 0.15, fit: 'stretch', style: 'box', color: '#ffffff', bg: '#000000', lines: 2, upper: false, hold: 4, font: 'system' } : {}),
  ...(type === 'mask' ? { x: 0.85, y: 0.1, w: 0.2, h: 0.12, fit: 'stretch', mode: 'blur', amount: 0.6, color: '#000000' } : {}),
  ...(type === 'scene' ? { x: 0.8, y: 0.75, w: 0.3, h: 0.3, src: '', fit: 'contain' } : {}), ...o
})
export const newLayer = type => type === 'clock' ? L('text', { name: 'Clock', text: '{time}', x: 0.9, y: 0.08, h: 0.06 }) : L(type)

const S = (name, layers, o = {}) => ({ id: uid(), name, bg: '#0b0b0f', bg2: '', bgBlur: false, layers, ...o })
const full = (g, o) => L('phone', { w: 1, h: 1, fit: 'cover', grade: grade(g), ...o })
const cam = o => L('webcam', { src: 'default', fit: 'cover', ...o })
export const FACE_ON = { on: true, center: true, zoom: 1.25, auto: false, size: 0.42, talk: 1.2, smooth: 0.08, head: 0.12, blur: false, hide: false }
// webcam down the right side, full height, 30% wide, fading out to the left; face tracking keeps you centred in the strip
const sideCam = o => cam({ name: 'Webcam · side', x: 0.85, y: 0.5, w: 0.3, h: 1, fade: [0.5, 0, 0, 0], face: { ...FACE_ON }, ...o })
const text = (t, o) => L('text', { text: t, name: t, ...o })
const V = { canvas: '1080x1920' }
const GAME = { canvas: '1920x1080', capFps: 60, maxSize: 1920, capBitrate: 12, fps: 60, bitrate: 9000 }
const BGMI = { ...GAME, mode: 'app', appMode: 'guard', pkg: 'com.pubg.imobile' }

// Each preset returns a new scene, and optionally capture/stream settings to apply with it.
export const PRESETS = {
  'Phone · blurred backdrop': () => ({ scene: S('Phone', [L('phone', { w: 0.96, h: 0.94, radius: 0.04, shadow: 0.5 })], { bgBlur: true }) }),
  'BGMI · Fullscreen + facecam': () => ({ set: BGMI, scene: S('BGMI', [full('Vivid'), cam({ x: 0.1, y: 0.8, w: 0.17, h: 0.302, radius: 0.5, border: 5 })]) }),
  'BGMI · Clean gameplay': () => ({ set: BGMI, scene: S('BGMI clean', [full('Punchy')]) }),
  'BGMI · Facecam frame + title': () => ({ set: BGMI, scene: S('BGMI pro', [full('Vivid'),
    cam({ x: 0.13, y: 0.2, w: 0.22, h: 0.3, radius: 0.08, border: 5, borderColor: '#a78bfa', shadow: 0.5 }),
    text('BGMI LIVE · RANK PUSH', { x: 0.5, y: 0.94, h: 0.055, bg: '#7c3aed' })]) }),
  'BGMI · Shorts vertical': () => ({ set: { ...BGMI, canvas: '1080x1920' }, scene: S('BGMI shorts', [
    L('phone', { x: 0.5, y: 0.3, w: 1, h: 0.3, grade: grade('Vivid') }), cam({ x: 0.5, y: 0.72, w: 0.9, h: 0.4, radius: 0.06, border: 5 }),
    text('BGMI LIVE', { x: 0.5, y: 0.08, h: 0.04, bg: '#7c3aed' })], { bgBlur: true }) }),
  'Free Fire / COD · Fullscreen + facecam': () => ({ set: GAME, scene: S('Gameplay', [full('Punchy'), cam({ x: 0.9, y: 0.8, w: 0.17, h: 0.302, radius: 0.5, border: 5 })]) }),
  'Portrait game · centered + facecam': () => ({ set: GAME, scene: S('Portrait game', [L('phone', { w: 0.5, h: 0.96, radius: 0.04, shadow: 0.5, grade: grade('Vivid') }),
    cam({ x: 0.84, y: 0.74, w: 0.26, h: 0.4, radius: 0.08, border: 4 })], { bgBlur: true }) }),
  'Vertical · Phone fullscreen': () => ({ set: V, scene: S('Vertical phone', [L('phone', { w: 1, h: 1, fit: 'cover' })]) }),
  'Vertical · Phone framed + facecam': () => ({ set: V, scene: S('Vertical framed', [L('phone', { y: 0.45, w: 0.86, h: 0.84, radius: 0.05, shadow: 0.5 }),
    cam({ x: 0.8, y: 0.88, w: 0.3, h: 0.169, radius: 0.5, border: 5 })], { bgBlur: true }) }),
  'Vertical · BGMI zoomed + facecam': () => ({ set: { ...BGMI, ...V }, scene: S('Vertical BGMI', [full('Vivid'),
    cam({ x: 0.5, y: 0.82, w: 0.36, h: 0.2025, radius: 0.5, border: 6 }), text('BGMI LIVE', { x: 0.5, y: 0.06, h: 0.035, bg: '#dc2626' })]) }),
  'Vertical · Game top, cam bottom': () => ({ set: { ...GAME, ...V }, scene: S('Vertical split', [L('phone', { x: 0.5, y: 0.25, w: 1, h: 0.5, fit: 'cover', grade: grade('Vivid') }),
    cam({ x: 0.5, y: 0.75, w: 1, h: 0.5 })]) }),
  'Vertical · Game + chat/alerts': () => ({ set: { ...GAME, ...V }, scene: S('Vertical + chat', [L('phone', { x: 0.5, y: 0.22, w: 1, h: 0.32, grade: grade('Vivid') }),
    L('browser', { name: 'Chat / alerts', x: 0.5, y: 0.66, w: 0.92, h: 0.5, radius: 0.04 }), cam({ x: 0.84, y: 0.06, w: 0.24, h: 0.135, radius: 0.5, border: 4 })], { bgBlur: true }) }),
  'Vertical · Just chatting': () => ({ set: V, scene: S('Vertical chatting', [cam({ w: 1, h: 1 }), L('phone', { x: 0.78, y: 0.72, w: 0.36, h: 0.4, radius: 0.06, shadow: 0.6 })]) }),
  'Just chatting · cam + phone': () => ({ scene: S('Chatting', [cam({ w: 1, h: 1 }), L('phone', { x: 0.84, y: 0.5, w: 0.28, h: 0.9, radius: 0.05, shadow: 0.6 })]) }),
  'Starting soon': () => ({ scene: S('Starting soon', [text('STARTING SOON', { y: 0.46, h: 0.13, bgOn: false }), text('{time}', { name: 'Clock', y: 0.6, h: 0.06, bgOn: false })], { bg: '#7c3aed', bg2: '#ec4899' }) }),
  'Be right back': () => ({ scene: S('BRB', [text('BE RIGHT BACK', { h: 0.13, bgOn: false })], { bg: '#0f172a', bg2: '#7c3aed' }) })
}

export const patchLayer = (s, id, p) => ({
  scenes: s.scenes.map(sc => sc.id !== s.sceneId ? sc : { ...sc, layers: sc.layers.map(l => l.id === id ? { ...l, ...p } : l) })
})

// Canvas (whole scene) sizes for each platform.
export const SIZES = [
  ['1920x1080', 'YouTube / Twitch', '16:9 · 1080p'], ['1280x720', 'YouTube 720p', '16:9 · 720p'], ['2560x1440', 'YouTube 1440p', '16:9 · 2K'],
  ['1080x1920', 'Shorts · TikTok · Reels', '9:16 vertical'], ['720x1280', 'Vertical 720p', '9:16 · light'], ['1080x1350', 'Instagram portrait', '4:5 feed'],
  ['1080x1080', 'Instagram square', '1:1'], ['1080x2400', 'Phone (tall)', '9:20 portrait'], ['2400x1080', 'Phone (wide)', '20:9 landscape'], ['1440x1080', 'Classic', '4:3']
]

// ---------- game presets: pick a game, then a layout (horizontal 16:9 or vertical 9:16) ----------
export const GAMES = [
  { id: 'bgmi', wiki: 'Battlegrounds_Mobile_India', name: 'BGMI', pkg: 'com.pubg.imobile' }, { id: 'ff', wiki: 'Garena_Free_Fire', name: 'Free Fire MAX', pkg: 'com.dts.freefiremax' },
  { id: 'codm', wiki: 'Call_of_Duty:_Mobile', name: 'Call of Duty: Mobile', pkg: 'com.activision.callofduty.shooter' }, { id: 'mlbb', name: 'Mobile Legends', pkg: 'com.mobile.legends' },
  { id: 'genshin', wiki: 'Genshin_Impact', name: 'Genshin Impact', pkg: 'com.miHoYo.GenshinImpact' }, { id: 'mcpe', wiki: 'Minecraft', name: 'Minecraft', pkg: 'com.mojang.minecraftpe' },
  { id: 'asphalt', name: 'Asphalt Legends', pkg: 'com.gameloft.android.ANMP.GloftA9HM' },
  { id: 'cr', name: 'Clash Royale', pkg: 'com.supercell.clashroyale', portrait: true }, { id: 'pogo', name: 'Pokémon GO', pkg: 'com.nianticlabs.pokemongo', portrait: true },
  { id: 'gta6', wiki: 'Grand_Theft_Auto_VI', name: 'GTA VI', console: true, pc: true, tile: ['#ff5f8f', '#ffb03b', '#7b3fe4'], layouts: [
    { id: 'vice', name: 'Vice sunset · side cam', v: false, make: (b, g) => [b({ w: 1, h: 1, fit: 'cover', grade: grade('Warm') }), sideCam({ borderColor: '#ff5f8f' }),
      L('color', { name: 'Sunset glow', x: 0.5, y: 0.97, w: 1, h: 0.06, color: '#ff5f8f', color2: '#ffb03b', opacity: 0.85 }),
      text('VICE CITY · LIVE', { x: 0.2, y: 0.08, h: 0.06, bg: '#ff5f8f', color: '#ffffff' })] },
    { id: 'cine', name: 'Cinematic bars', v: false, make: b => [b({ w: 1, h: 1, fit: 'cover', grade: grade('Cinematic') }),
      L('color', { name: 'Top bar', x: 0.5, y: 0.055, w: 1, h: 0.11, color: '#000000' }), L('color', { name: 'Bottom bar', x: 0.5, y: 0.945, w: 1, h: 0.11, color: '#000000' }),
      cam({ x: 0.9, y: 0.945, w: 0.1, h: 0.178, radius: 0.5, border: 3, face: { ...FACE_ON, zoom: 1.6 } })] },
    { id: 'vvice', name: 'Vice vertical · face top', v: true, make: b => [b({ x: 0.5, y: 0.66, w: 1, h: 0.68, fit: 'cover', grade: grade('Warm') }),
      cam({ x: 0.5, y: 0.16, w: 1, h: 0.32, fade: [0, 0, 0, 0.35], face: { ...FACE_ON } }), text('GTA VI LIVE', { x: 0.5, y: 0.33, h: 0.03, bg: '#ff5f8f' })] }
  ] },
  { id: 'cs2', wiki: 'Counter-Strike_2', name: 'Counter-Strike 2', steam: 730, pc: true }, { id: 'gta', wiki: 'Grand_Theft_Auto_V', name: 'GTA V', steam: 271590, pc: true }, { id: 'pubgpc', wiki: 'PUBG:_Battlegrounds', name: 'PUBG: Battlegrounds', steam: 578080, pc: true },
  { id: 'apex', wiki: 'Apex_Legends', name: 'Apex Legends', steam: 1172470, pc: true }, { id: 'dota', wiki: 'Dota_2', name: 'Dota 2', steam: 570, pc: true }, { id: 'cyber', wiki: 'Cyberpunk_2077', name: 'Cyberpunk 2077', steam: 1091500, pc: true },
  { id: 'rust', name: 'Rust', steam: 252490, pc: true }, { id: 'elden', wiki: 'Elden_Ring', name: 'Elden Ring', steam: 1245620, pc: true }
]
export const steamArt = id => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/capsule_231x87.jpg`

const H = { canvas: '1920x1080' }
export const LAYOUTS = [
  { id: 'full', name: 'Fullscreen + facecam', v: false, make: b => [b({ w: 1, h: 1, fit: 'cover' }), cam({ x: 0.1, y: 0.8, w: 0.17, h: 0.302, radius: 0.5, border: 5 })] },
  { id: 'clean', name: 'Clean gameplay', v: false, make: b => [b({ w: 1, h: 1, fit: 'cover' })] },
  { id: 'sidefade', name: 'Side cam · fade', v: false, make: b => [b({ w: 1, h: 1, fit: 'cover' }), sideCam()] },
  { id: 'pro', name: 'Facecam frame + title', v: false, make: (b, g) => [b({ w: 1, h: 1, fit: 'cover' }),
    cam({ x: 0.13, y: 0.2, w: 0.22, h: 0.3, radius: 0.08, border: 5, borderColor: '#e4e4e7', shadow: 0.5 }), text(`${g.name.toUpperCase()} LIVE`, { x: 0.5, y: 0.94, h: 0.055, bg: '#18181b' })] },
  { id: 'side', name: 'Game + cam side panel', v: false, make: b => [b({ x: 0.36, y: 0.5, w: 0.7, h: 0.7, radius: 0.03, shadow: 0.5 }),
    cam({ x: 0.85, y: 0.32, w: 0.26, h: 0.36, radius: 0.06 }), L('chat', { x: 0.85, y: 0.74, w: 0.26, h: 0.4 })], bg: true },
  { id: 'vsplit', name: 'Game top, cam bottom', v: true, make: b => [b({ x: 0.5, y: 0.25, w: 1, h: 0.5, fit: 'cover' }), cam({ x: 0.5, y: 0.75, w: 1, h: 0.5 })] },
  { id: 'vzoom', name: 'Zoomed + facecam', v: true, make: (b, g) => [b({ w: 1, h: 1, fit: 'cover' }), cam({ x: 0.5, y: 0.82, w: 0.36, h: 0.2025, radius: 0.5, border: 6 }),
    text(`${g.name.toUpperCase()} LIVE`, { x: 0.5, y: 0.06, h: 0.035, bg: '#18181b' })] },
  { id: 'vchat', name: 'Game + chat', v: true, make: b => [b({ x: 0.5, y: 0.22, w: 1, h: 0.32 }), L('chat', { x: 0.5, y: 0.66, w: 0.92, h: 0.5, radius: 0.04 }),
    cam({ x: 0.84, y: 0.06, w: 0.24, h: 0.135, radius: 0.5, border: 4 })], bg: true }
]
export function gamePreset(g, lay) {
  const base = o => L(g.console ? 'webcam' : g.pc ? 'screen' : 'phone', { name: g.console ? g.name + ' · capture card' : g.name, ...(g.console ? { src: 'default' } : {}), grade: grade('Vivid'), ...o, ...(g.portrait && !lay.v ? { x: 0.5, y: 0.5, w: 0.5, h: 0.96, fit: 'contain', radius: 0.04 } : {}) })
  const set = { ...(lay.v ? V : H), fps: 60, bitrate: 9000, ...(g.pc ? {} : { capFps: 60, maxSize: 1920, capBitrate: 12, mode: 'app', appMode: 'guard', pkg: g.pkg }) }
  return { set, scene: S(`${g.name} · ${lay.name}`, lay.make(base, g), { bgBlur: lay.bg || (g.portrait && !lay.v) }) }
}

// ---- YouTube review templates: the video takes the place of the phone; the camera and fades work like the game presets ----
const ytv = o => L('video', { name: 'YouTube video', yt: '', ytq: 1080, sound: true, loop: false, duck: true, duckTo: 0.3, fit: 'contain', ...o })
const nowRev = o => L('lower', { name: 'Now reviewing', title: 'Now reviewing', sub: 'Video title · Channel', style: 'bar', color: '#ff0033', hold: 0, ...o })
export const REVIEWS = [
  { id: 'side', name: 'Side cam · fade', v: false, make: () => [ytv({ x: 0.35, y: 0.5, w: 0.7, h: 1, fit: 'cover' }), sideCam({ x: 0.82, w: 0.36, fade: [0.45, 0, 0, 0] }), nowRev({ x: 0.24, y: 0.88, w: 0.4 })] },
  { id: 'full', name: 'Full video · facecam', v: false, make: () => [ytv({ w: 1, h: 1, fit: 'cover' }), cam({ x: 0.88, y: 0.78, w: 0.2, h: 0.356, radius: 0.5, border: 5, borderColor: '#ffffff', shadow: 0.5, face: { ...FACE_ON, zoom: 1.5 } })] },
  { id: 'react', name: 'Reaction · cam bottom fade', v: false, make: () => [ytv({ x: 0.5, y: 0.42, w: 0.84, h: 0.75, radius: 0.025, shadow: 0.6 }),
    cam({ x: 0.5, y: 0.86, w: 1, h: 0.28, fade: [0, 0, 0.6, 0], face: { ...FACE_ON } }), text('REACTING LIVE', { x: 0.1, y: 0.06, h: 0.05, bg: '#ff0033', color: '#ffffff' })], bg: '#0b0b0f', bg2: '#1c1c22' },
  { id: 'split', name: 'Split · video + big cam', v: false, make: () => [ytv({ x: 0.36, y: 0.47, w: 0.66, h: 0.66, radius: 0.025, shadow: 0.6 }),
    cam({ x: 0.85, y: 0.47, w: 0.27, h: 0.66, radius: 0.05, shadow: 0.5, face: { ...FACE_ON } }), nowRev({ x: 0.36, y: 0.9, w: 0.5 })], bg: '#111114', bg2: '#26262b' },
  { id: 'theater', name: 'Theater · cinematic bars', v: false, make: () => [ytv({ w: 1, h: 1, fit: 'cover' }),
    L('color', { name: 'Top bar', x: 0.5, y: 0.055, w: 1, h: 0.11, color: '#000000' }), L('color', { name: 'Bottom bar', x: 0.5, y: 0.945, w: 1, h: 0.11, color: '#000000' }),
    cam({ x: 0.92, y: 0.945, w: 0.09, h: 0.16, radius: 0.5, border: 3, face: { ...FACE_ON, zoom: 1.6 } }), text('NOW REVIEWING', { x: 0.12, y: 0.055, h: 0.05, color: '#ffffff' })] },
  { id: 'podcast', name: 'Big face · video inset', v: false, make: () => [cam({ name: 'Webcam · full', w: 1, h: 1, fade: [0, 0, 0.55, 0], face: { ...FACE_ON } }),
    ytv({ x: 0.7, y: 0.4, w: 0.52, h: 0.52, radius: 0.03, border: 4, borderColor: '#ffffff', shadow: 0.6 }), nowRev({ x: 0.7, y: 0.78, w: 0.42 })] },
  { id: 'chat', name: 'Review + cam + chat', v: false, make: () => [ytv({ x: 0.36, y: 0.5, w: 0.68, h: 0.68, radius: 0.025, shadow: 0.6 }),
    cam({ x: 0.85, y: 0.3, w: 0.26, h: 0.34, radius: 0.06, face: { ...FACE_ON } }), L('chat', { x: 0.85, y: 0.73, w: 0.26, h: 0.44 })], bg: '#0b0b0f', bg2: '#202026' },
  { id: 'vtop', name: 'Video top · face fade', v: true, make: () => [ytv({ x: 0.5, y: 0.3, w: 1, h: 0.36, fit: 'cover' }),
    cam({ x: 0.5, y: 0.74, w: 1, h: 0.52, fade: [0, 0, 0.4, 0], face: { ...FACE_ON } }), text('REACTING', { x: 0.5, y: 0.08, h: 0.035, bg: '#ff0033' })] },
  { id: 'vface', name: 'Face top · video below', v: true, make: () => [cam({ x: 0.5, y: 0.2, w: 1, h: 0.4, fade: [0, 0, 0, 0.35], face: { ...FACE_ON } }),
    ytv({ x: 0.5, y: 0.62, w: 0.94, h: 0.3, radius: 0.04, shadow: 0.6 }), nowRev({ x: 0.5, y: 0.86, w: 0.8, h: 0.07 })], bg: '#0b0b0f', bg2: '#1c1c22' },
  { id: 'vfull', name: 'Fullscreen · face bubble', v: true, make: () => [ytv({ w: 1, h: 1, fit: 'cover' }), cam({ x: 0.5, y: 0.82, w: 0.4, h: 0.225, radius: 0.5, border: 6, borderColor: '#ffffff', face: { ...FACE_ON, zoom: 1.5 } })] }
]
export function reviewPreset(lay, info) {
  const layers = lay.make().map(l => l.type === 'video' && info?.url ? { ...l, yt: info.url, name: info.title || l.name }
    : l.type === 'lower' && info?.title ? { ...l, title: info.title.length > 48 ? info.title.slice(0, 46) + '…' : info.title, sub: info.channel || '' } : l)
  return { set: { ...(lay.v ? V : H), fps: 60, bitrate: 9000 }, scene: S(`YouTube review · ${lay.name}`, layers, { bg: lay.bg || '#0b0b0f', bg2: lay.bg2 || '' }) }
}
export const STUDIO = ['Phone · blurred backdrop', 'Just chatting · cam + phone', 'Starting soon', 'Be right back', 'Vertical · Phone fullscreen', 'Vertical · Phone framed + facecam', 'Vertical · Just chatting']
