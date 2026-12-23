import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const budget = 99_500

// Keep the original for wide displays and generate smaller candidates for cards and mobile.
export async function responsiveImages(project, sizes, peaks) {
  const root = path.join(project, 'public')
  const output = path.join(root, 'responsive')
  await mkdir(output, {recursive:true})
  const jobs = Object.entries(sizes).map(([src,[width]]) => ({src,width,mountain:false}))
  for (const p of peaks.filter(p => p.status === 'published')) {
    for (const photo of [p.photo, ...p.extra]) {
      const width = photo.widths.at(-1)
      jobs.push({src:'/mountains/'+photo.asset+'-'+width+'.webp',width,mountain:true})
    }
  }
  const variants = {}
  async function worker() {
    while (jobs.length) {
      const {src,width,mountain} = jobs.pop()
      const original = path.join(root,src)
      if ((await stat(original)).size < budget || width < 500) continue
      const input = await readFile(original)
      const widths = mountain ? [Math.min(680,width-1)] :
        width > 4000 ? [2048,4096] : [480,Math.min(860,Math.floor(width*.89))]
      const list = []
      for (let pixels of widths) {
        if (pixels < 480 || (list.length && pixels-list.at(-1)<120)) continue
        let bytes
        for (const [attempt,quality] of [80,72,68,68].entries()) {
          if (attempt >= 2 && pixels > 600) pixels = Math.max(600,Math.floor(pixels*.84))
          bytes = await sharp(input).resize({width:pixels,withoutEnlargement:true}).webp({quality,effort:4}).toBuffer()
          if (bytes.length < budget || pixels>1000) break
        }
        if (bytes.length >= input.length || (list.length && pixels<=list.at(-1))) continue
        const filename = path.basename(src,'.webp')+'-w'+pixels+'.webp'
        const dest = path.join(output,filename)
        await writeFile(dest,bytes)
        list.push(pixels)
      }
      if (list.length) variants[src]=list
    }
  }
  await Promise.all(Array.from({length:4},worker))
  await writeFile(path.join(project,'content','generated-responsive.json'),JSON.stringify(variants)+'\n')
}

export async function socialCard(image, dest) {
  const resized = image.resize(1200,630,{fit:'contain',background:'#0b1c27'})
  let jpeg
  for(const quality of [83,74,65,58]){
    jpeg = await resized.jpeg({quality,mozjpeg:true}).toBuffer()
    if(jpeg.length < budget) break
  }
  await writeFile(dest,jpeg)
}
