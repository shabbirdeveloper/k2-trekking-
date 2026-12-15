// Offline cylindrical relief projection. No terrain requests in the browser or during normal builds.
// Mapzen Terrain Tiles, N35E076, SRTM courtesy of the U.S. Geological Survey.
// https://registry.opendata.aws/terrain-tiles/ (accessed 2026-12-15)
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'

const cache = 'node_modules/.cache/k2-terrain'
const name = 'N35E076.hgt'
await mkdir(cache, { recursive: true })
const bytes = await readFile(cache + '/' + name).catch(async () => {
  const res = await fetch('https://s3.amazonaws.com/elevation-tiles-prod/skadi/N35/' + name + '.gz')
  if (!res.ok) throw Error('Elevation tile request failed: ' + res.status)
  const data = gunzipSync(Buffer.from(await res.arrayBuffer()))
  await writeFile(cache + '/' + name, data)
  return data
})
const n = 3601
if (bytes.length !== 2 * n * n) throw Error('Unexpected SRTM tile size')
const raw = new Int16Array(bytes.swap16().buffer, bytes.byteOffset, n * n)
const dem = Float32Array.from(raw)
// Smooth void-fill steps and radar spikes over the glacier.
const smooth = new Float32Array(dem.length)
for (let pass = 0; pass < 9; pass++) {
  for (let i=n; i<dem.length-n; i++) smooth[i] = (dem[i-1]+2*dem[i]+dem[i+1])/4
  for (let i=n; i<dem.length-n; i++) dem[i] = (smooth[i-n]+2*smooth[i]+smooth[i+n])/4
}
const eyeX = .507 * 3600, eyeY = (36 - 35.740) * 3600, eyeZ = 5100
const dx = 90100 / 3600, dy = 111000 / 3600
const width = 8192, height = 1408, pixels = Buffer.alloc(width * height * 3)
const rad = Math.PI / 180, scale = width / (Math.PI * 2)
const mix = (x, y, a) => x + (y - x) * a
const unit = a => Math.max(0, Math.min(1, a))
const light = new Float32Array(dem.length)
// Project a low western light across the relief with soft-edged terrain shadows.
const sun = 269 * rad
const sx = Math.sin(sun), sy = -Math.cos(sun), sz = .185
const slope = -dx * sy / (dy * sx)
for (let x = 1; x < n; x++) {
  for (let i = x; i < n * (n - 1); i += n) {
    light[i] = Math.max(dem[i], mix(light[i - 1], light[i - 1 + n], slope) + dx * sz / sx)
  }
}
function value(field, x, y) {
  const i = (x | 0) + (y | 0) * n
  const tx = x % 1
  return mix(mix(field[i], field[i+1], tx), mix(field[i+n], field[i+n+1], tx), y % 1)
}
// Seeded procedural grain and cloud detail wrap across the north meridian.
let seed = 71
const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
const noiseTable = Float32Array.from({length: 65536}, () => random() - .5)
function noise(x,y) {
  const a = Math.floor(x), b = Math.floor(y)
  const l = a & 255, r = (a + 1) & 255, t = (b & 255) << 8, d = ((b+1) & 255) << 8
  x -= a
  y -= b
  return mix(mix(noiseTable[l+t],noiseTable[r+t],x),mix(noiseTable[l+d],noiseTable[r+d],x),y)
}
function rgb(x,y,r,g,b) {
  const i = (y*width+x)*3
  const grain = (random()-.5)*4
  pixels[i] = Math.min(255,Math.max(0,r+grain))
  pixels[i+1] = Math.min(255,Math.max(0,g+grain))
  pixels[i+2] = Math.min(255,Math.max(0,b+grain))
}
for (let col = 0; col < width; col++) {
  const angle = (col - width/2) / scale
  const u = Math.sin(angle), v = -Math.cos(angle)
  const west = unit((sx*u + sy*v + 1)*.5)
  const glow = west ** 4
  const skyLine = height/2 + 5*rad*scale
  let top = height
  for (let distance = 780; distance < 27400; distance += Math.max(2.5, distance/2300)) {
    const x = eyeX + u * distance / dx, y = eyeY + v * distance / dy
    if (x < 2 || x >= n-3 || y < 2 || y >= n-3) break
    const z = value(dem,x,y)
    const h = skyLine - scale * Math.atan2(z-eyeZ-distance*distance/12742000,distance)
    if (h >= top) continue
    const gx = (value(dem,x-.72,y)-value(dem,x+.72,y))/(dx*1.44)
    const gy = (value(dem,x,y-.72)-value(dem,x,y+.72))/(dy*1.44)
    const normal = 1/Math.hypot(1,gx,gy)
    const shade = unit(1 - (value(light,x,y)-z)/55) * unit((z-4800)/1100)
    const air = 1-Math.exp(-distance/31000)
    const exposure = sx*gx + sy*gy + sz
    const ice = unit((.18-Math.hypot(gx,gy)) * 8)
    for (; top > 0 && top > h; ) {
      const j = --top
      const p = col+noise(col/16,j/16)*5 + noise(col/32,j/44)*9
      const fine = noise(col,j)*.24 + noise(p/2,j/4)*.44 + noise(p/4,j/9)*.58
      const detail = fine + noise(p/8,j/23)*.45 + noise(p/16,j/45)*.35
      const snow = unit((normal-.78)*8 + (z-5050)/870 + detail*1.6)
      const diffuse = shade * Math.pow(unit((exposure + detail*.65)*normal),.7)
      const occlusion = unit(.12 + .7*normal + exposure*.19 + detail*.25)
      const shadeSnow = snow * occlusion * (1 - diffuse*.64)
      const sunlit = diffuse * (.56 + .6*snow) * (1+fine*.25)
      const stripe = ice * (1-unit((z-4500)/950)) * (.42 + noise(x/1.2,y/11)*.38+noise(x/4,y/26)*.35)
      const red = 3+22*occlusion + 115*shadeSnow + 248*sunlit - stripe*79
      const green = 14+36*occlusion + 133*shadeSnow + 110*sunlit - stripe*85
      const blue = 29+52*occlusion + 150*shadeSnow + 23*sunlit - stripe*88
      const fogHeight = z - 5550 + noise(col/128,j/67)*540 + noise(p/32,j/24)*180 + fine*38
      const fog = unit(1-Math.abs(fogHeight)/430) * unit(distance/9500) * unit(.38 + noise(col/128,j/85))
      rgb(col,j,mix(mix(red,158+62*west,air*.53),237,fog),
        mix(mix(green,176,air*.48),207,fog),mix(mix(blue,200,air*.5),189,fog))
    }
  }
  for(let row=0; row<top; row++) {
    const elevation = (skyLine-row)/scale
    const h = unit(1-elevation/.59)
    const warm = unit(h*h + .24*glow)
    const cloud = noise(col/128,row/48)*.55 + noise(col/64,row/14)*.34 + noise(col/16,row/6)*.22 + noise(col/8,row/3)*.14 + noise(col/4,row/2)*.065
    const mist = unit((cloud-.075)*2.6)*unit(h*1.25)
    const sunGlow = Math.exp(-7*((elevation-.28)**2) - 24*(1-west))
    const r = 20 + 244*warm**1.5 + 94*glow + 120*sunGlow
    const g = 46 + 132*h**1.2 + 43*glow + 92*sunGlow
    const b = 91 + 108*h + 6*glow + 36*sunGlow
    rgb(col,row,mix(r,255,mist),mix(g,205+12*west,mist),mix(b,172+30*(1-west),mist))
  }
}
await sharp(pixels, { raw: { width, height, channels: 3 } })
  .webp({ quality: 74, effort: 6 })
  .toFile('public/media/concordia-relief.webp')
