// YouTube videos for review scenes: yt-dlp (free, open source) saves the video once to a cache, then it plays from disk.
// Playing a local file means no buffering or ads mid-review, exact seeking, and the sound goes through Meroro's mixer.
import { spawn } from 'node:child_process'
import { createWriteStream, existsSync, mkdirSync, readdirSync, statSync, chmodSync, renameSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { app, ipcMain } from 'electron'
import { FFMPEG } from './phone'

const win = process.platform === 'win32'
const BIN = () => join(app.getPath('userData'), 'bin', win ? 'yt-dlp.exe' : 'yt-dlp')
const CACHE = () => join(app.getPath('userData'), 'youtube')
const ASSET = win ? 'yt-dlp.exe' : process.platform === 'darwin' ? 'yt-dlp_macos' : 'yt-dlp'
export const ytId = u => String(u || '').match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/)?.[1] || (/^[\w-]{11}$/.test(String(u).trim()) ? String(u).trim() : '')

export function setupYoutube(send) {
  let installing = null
  const install = () => installing ??= (async () => {
    mkdirSync(join(app.getPath('userData'), 'bin'), { recursive: true })
    const r = await fetch(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${ASSET}`)
    if (!r.ok) throw new Error('Could not download yt-dlp (' + r.status + '). Check the internet connection.')
    const total = +r.headers.get('content-length') || 0, tmp = BIN() + '.part', out = createWriteStream(tmp)
    let got = 0
    for await (const c of r.body) { got += c.length; out.write(c); if (total) send('ytdl:progress', { id: '_install', pct: got / total * 100, stage: 'Installing YouTube support' }) }
    await new Promise((res, rej) => out.end(e => e ? rej(e) : res()))
    if (!win) chmodSync(tmp, 0o755)
    renameSync(tmp, BIN())
  })().finally(() => { installing = null })

  // yt-dlp needs a JavaScript runtime for YouTube; Meroro's own runtime is used (ELECTRON_RUN_AS_NODE). Older builds lack these options.
  const run = (args, onLine) => new Promise((res, rej) => {
    const go = extra => {
      const p = spawn(BIN(), [...extra, ...args], { windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })
      let out = '', err = ''
      p.stdout.on('data', d => { out += d; if (onLine) for (const l of String(d).split(/\r|\n/)) l.trim() && onLine(l.trim()) })
      p.stderr.on('data', d => { err += d })
      p.on('error', rej)
      p.on('close', code => {
        if (code === 0) return res(out)
        if (extra.length && /no such option|unrecognized arguments/i.test(err)) return go([])
        rej(new Error((err.match(/ERROR: (.*)/)?.[1] || err.trim().split('\n').pop() || 'yt-dlp failed').replace(/^\[youtube\] [\w-]+: /, '')))
      })
    }
    go(['--js-runtimes', 'node:' + process.execPath, '--remote-components', 'ejs:github'])
  })

  ipcMain.handle('ytdl:status', () => ({ installed: existsSync(BIN()) }))
  ipcMain.handle('ytdl:install', () => install().then(() => true))
  ipcMain.handle('ytdl:update', async () => { if (!existsSync(BIN())) await install(); return (await run(['-U']).catch(e => e.message)).trim().split('\n').pop() })

  // Title, channel, length and thumbnail, without downloading the video.
  const infos = new Map()
  ipcMain.handle('ytdl:info', async (_, url) => {
    const id = ytId(url)
    if (!id) throw new Error('That doesn’t look like a YouTube link.')
    if (infos.has(id)) return infos.get(id)
    if (!existsSync(BIN())) await install()
    const j = JSON.parse(await run(['-J', '--no-playlist', '--no-warnings', 'https://www.youtube.com/watch?v=' + id]))
    const i = { id, title: j.title, channel: j.channel || j.uploader, duration: j.duration, thumb: j.thumbnail, live: !!j.is_live }
    infos.set(id, i); return i
  })

  // Saves the video (best MP4 up to the chosen height, video + sound merged with Meroro's ffmpeg) and returns the file.
  const jobs = new Map()
  ipcMain.handle('ytdl:get', (_, url, q = 1080) => {
    const id = ytId(url)
    if (!id) throw new Error('That doesn’t look like a YouTube link.')
    q = [480, 720, 1080, 1440, 2160].includes(+q) ? +q : 1080
    mkdirSync(CACHE(), { recursive: true })
    const file = join(CACHE(), `${id}-${q}.mp4`)
    if (existsSync(file) && statSync(file).size > 0) return file
    const key = id + q
    if (jobs.has(key)) return jobs.get(key)
    const job = (async () => {
      if (!existsSync(BIN())) await install()
      send('ytdl:progress', { id, pct: 0, stage: 'Starting' })
      await run(['--no-playlist', '--no-warnings', '--newline', '--no-part', '--force-overwrites',
        '-f', `bv*[height<=${q}][vcodec^=avc1]+ba[ext=m4a]/bv*[height<=${q}]+ba/b[height<=${q}]/b`, '-S', 'vcodec:h264,res,acodec:m4a',
        '--merge-output-format', 'mp4', '--remux-video', 'mp4', '--ffmpeg-location', FFMPEG, '-o', join(CACHE(), `${id}-${q}.tmp.%(ext)s`),
        '--progress-template', 'download:P|%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s|%(info.format_id)s',
        'https://www.youtube.com/watch?v=' + id], line => {
        if (line.startsWith('P|')) { const [, p, sp, eta] = line.split('|'); send('ytdl:progress', { id, pct: parseFloat(p) || 0, speed: sp?.trim(), eta: eta?.trim(), stage: 'Downloading' }) }
        else if (/Merger|Remux|Fixup/.test(line)) send('ytdl:progress', { id, pct: 100, stage: 'Finishing' })
      })
      const got = readdirSync(CACHE()).find(f => f.startsWith(`${id}-${q}.tmp.`) && f.endsWith('.mp4'))
      if (!got) throw new Error('The download finished but no video file was made.')
      renameSync(join(CACHE(), got), file)
      for (const f of readdirSync(CACHE())) if (f.startsWith(`${id}-${q}.tmp.`)) try { unlinkSync(join(CACHE(), f)) } catch {}
      send('ytdl:progress', { id, pct: 100, stage: 'Ready' })
      return file
    })().finally(() => jobs.delete(key))
    jobs.set(key, job)
    return job
  })
  ipcMain.handle('ytdl:cache', () => { try { return readdirSync(CACHE()).filter(f => f.endsWith('.mp4') && !f.includes('.tmp.')).reduce((n, f) => n + statSync(join(CACHE(), f)).size, 0) } catch { return 0 } })
  ipcMain.handle('ytdl:clear', () => { try { for (const f of readdirSync(CACHE())) unlinkSync(join(CACHE(), f)) } catch {} return true })
}
